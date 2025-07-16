import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Public } from 'src/auths/decorator/customize';
import { UpdateOrderDto } from './dto/update-order.dto';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Public()
  @Post()
  async create(@Body() createOrderDto: CreateOrderDto) {
    const data = await this.orderService.create(createOrderDto);
    return {
      statusCode: 200,
      message: 'Tạo đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get('user/:userId')
  async findAll(@Param('userId') userId: string) {
    const data = await this.orderService.findByUser(userId);
    return {
      statusCode: 200,
      message: 'Lấy đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get()
  async findAllOrder() {
    const data = await this.orderService.findAll();
    return {
      statusCode: 200,
      message: 'Lấy tất cả đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Patch()
  async update(@Body() updateOrderDto: UpdateOrderDto) {
    const data = await this.orderService.update(updateOrderDto);
    return {
      statusCode: 200,
      message: 'Xác nhận đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }

  @Public()
  @Get('search')
  async searchOrder(
    @Query('q') search: string,
    @Query('limit') limit: string = '10',
  ) {
    const data = await this.orderService.searchOrder(search, parseInt(limit));
    return {
      statusCode: 200,
      message: 'Tìm kiếm đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get('pending')
  async getPendingOrders(@Query('limit') limit: string = '10') {
    const data = await this.orderService.filterPendingOrders(parseInt(limit));
    return {
      statusCode: 200,
      message: 'Lấy đơn hàng chờ xác nhận thành công',
      data: data,
    };
  }
}
