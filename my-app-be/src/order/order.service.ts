import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { StatisticsDto, OrderStatisticsDto } from './dto/statistics.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Order } from './schema/order.schema';
import { Model, Types } from 'mongoose';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name)
    private orderModel: Model<Order>,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const { user, method, items } = createOrderDto;

    const order = await this.orderModel.create({
      user,
      method,
      items: items.map((item) => ({
        product: new Types.ObjectId(item.product),
        quantity: item.quantity,
        status: 'Đang chờ xét duyệt',
      })),
    });
    return this.orderModel
      .findById(order._id)
      .populate('items.product')
      .populate('user', 'name')
      .populate('method');
  }

  async findByUser(user: string) {
    const orders = await this.orderModel
      .find({ user })
      .populate('items.product')
      .populate('user', 'name')
      .populate('method');

    if (!orders || orders.length === 0) {
      throw new BadRequestException('Không tìm thấy đơn hàng');
    }

    return orders.map((order) => ({
      _id: order._id,
      user: {
        _id: (order as any).user._id,
        name: (order as any).user.name,
      },
      pay: {
        _id: (order as any).method._id,
        method: (order as any).method.method,
      },
      items: (order as any).items.map((item: any) => ({
        product: {
          _id: item.product._id,
          image: item.product.image,
          name: item.product.name,
          price: item.product.price,
        },
        quantity: item.quantity,
        status: item.status,
      })),
    }));
  }

  async findAll() {
    const data = await this.orderModel
      .find()
      .populate('items.product')
      .populate('user')
      .populate('method');
    return data;
  }

  async update(updateOrderDto: UpdateOrderDto) {
    const { _id } = updateOrderDto;
    const order = await this.orderModel.findById(_id);

    if (!order) {
      throw new BadRequestException('Không tìm thấy đơn hàng');
    }

    const hasPendingItems = order.items.some(
      (item) => item.status === 'Đang chờ xét duyệt',
    );
    if (!hasPendingItems) {
      throw new BadRequestException(
        'Đơn hàng này đã được xác nhận hoặc không có sản phẩm nào cần xác nhận',
      );
    }

    const updatedOrder = await this.orderModel
      .findByIdAndUpdate(
        _id,
        {
          $set: {
            'items.$[elem].status': 'Đã xác nhận',
          },
        },
        {
          new: true,
          arrayFilters: [{ 'elem.status': 'Đang chờ xét duyệt' }],
        },
      )
      .populate('user')
      .populate('items.product')
      .populate('method');

    return { message: 'Cập nhập thành công', data: updatedOrder };
  }

  async remove(id: string) {
    const order = await this.orderModel.findById(id);

    if (!order) {
      throw new BadRequestException('Không tìm thấy đơn hàng');
    }

    await this.orderModel.findByIdAndDelete(id);
    return { message: 'Xóa đơn hàng thành công' };
  }

  async searchOrder(search: string, limit: number = 10) {
    if (!search || search.trim() === '') {
      throw new BadRequestException('Vui lòng nhập đúng định dạng');
    }
    const trimmed = search.trim();
    const isObjectId =
      trimmed.length === 24 && /^[0-9a-fA-F]{24}$/.test(trimmed);
    const searchRegex = new RegExp(trimmed, 'i');
    const match = isObjectId
      ? { _id: new Types.ObjectId(trimmed) }
      : {
          $or: [
            { 'user.name': searchRegex },
            { 'products.name': searchRegex },
            { idString: searchRegex },
          ],
        };
    const orders = await this.orderModel.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'products',
        },
      },
      {
        $lookup: {
          from: 'pays', // hoặc 'methods' nếu bảng của bạn tên khác
          localField: 'method',
          foreignField: '_id',
          as: 'method',
        },
      },
      { $unwind: { path: '$method', preserveNullAndEmptyArrays: true } },
      {
        $set: {
          idString: { $toString: '$_id' },
        },
      },
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          user: { _id: '$user._id', name: '$user.name', email: '$user.email' },
          method: { _id: '$method._id', method: '$method.method' },
          items: 1,
          products: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    ]);
    return orders;
  }

  async filterPendingOrders(limit: number = 10) {
    const orders = await this.orderModel.aggregate([
      {
        $match: {
          'items.status': 'Đang chờ xét duyệt',
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'products',
        },
      },
      {
        $lookup: {
          from: 'pays',
          localField: 'method',
          foreignField: '_id',
          as: 'method',
        },
      },
      { $unwind: { path: '$method', preserveNullAndEmptyArrays: true } },
      {
        $set: {
          idString: { $toString: '$_id' },
        },
      },
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          user: { _id: '$user._id', name: '$user.name', email: '$user.email' },
          method: { _id: '$method._id', method: '$method.method' },
          items: 1,
          products: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    ]);
    return orders;
  }
}
