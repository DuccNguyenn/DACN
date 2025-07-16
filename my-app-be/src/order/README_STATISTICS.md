# API Thống Kê Đơn Hàng và Doanh Thu

## Tổng Quan

Module thống kê cung cấp các API để phân tích dữ liệu đơn hàng và doanh thu với khả năng lọc theo thời gian.

## Các API Endpoints

### 1. Thống Kê Tổng Doanh Thu

**Endpoint:** `GET /order/statistics/revenue`

**Query Parameters:**

- `startDate` (optional): Ngày bắt đầu (format: YYYY-MM-DD)
- `endDate` (optional): Ngày kết thúc (format: YYYY-MM-DD)
- `year` (optional): Năm (format: YYYY)
- `month` (optional): Tháng (format: MM)
- `day` (optional): Ngày (format: DD)

**Ví dụ:**

```
GET /order/statistics/revenue?startDate=2024-01-01&endDate=2024-12-31
GET /order/statistics/revenue?year=2024
GET /order/statistics/revenue?year=2024&month=12
GET /order/statistics/revenue?year=2024&month=12&day=25
```

**Response:**

```json
{
  "statusCode": 200,
  "message": "Lấy thống kê doanh thu thành công",
  "data": {
    "totalRevenue": 15000000,
    "totalOrders": 150,
    "totalItems": 300,
    "averageOrderValue": 100000,
    "period": {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-12-31T23:59:59.999Z"
    }
  }
}
```

### 2. Thống Kê Đơn Hàng Theo Trạng Thái

**Endpoint:** `GET /order/statistics/orders`

**Query Parameters:**

- `startDate` (optional): Ngày bắt đầu (format: YYYY-MM-DD)
- `endDate` (optional): Ngày kết thúc (format: YYYY-MM-DD)
- `status` (optional): Trạng thái đơn hàng ("Đang chờ xét duyệt", "Đã xác nhận", "Đã hủy")

**Ví dụ:**

```
GET /order/statistics/orders?startDate=2024-01-01&endDate=2024-12-31
GET /order/statistics/orders?status=Đã xác nhận
```

**Response:**

```json
{
  "statusCode": 200,
  "message": "Lấy thống kê đơn hàng thành công",
  "data": {
    "totalOrders": 200,
    "totalItems": 450,
    "statusStatistics": {
      "Đang chờ xét duyệt": 50,
      "Đã xác nhận": 120,
      "Đã hủy": 30
    },
    "orders": [...]
  }
}
```

### 3. Thống Kê Doanh Thu Theo Tháng

**Endpoint:** `GET /order/statistics/monthly-revenue/:year`

**Path Parameters:**

- `year`: Năm cần thống kê (format: YYYY)

**Ví dụ:**

```
GET /order/statistics/monthly-revenue/2024
```

**Response:**

```json
{
  "statusCode": 200,
  "message": "Lấy thống kê doanh thu theo tháng thành công",
  "data": [
    {
      "month": "Tháng 1",
      "revenue": 1200000,
      "orders": 15
    },
    {
      "month": "Tháng 2",
      "revenue": 1500000,
      "orders": 18
    }
    // ... các tháng khác
  ]
}
```

### 4. Thống Kê Sản Phẩm Bán Chạy

**Endpoint:** `GET /order/statistics/top-products`

**Query Parameters:**

- `limit` (optional): Số lượng sản phẩm trả về (mặc định: 10)

**Ví dụ:**

```
GET /order/statistics/top-products?limit=5
```

**Response:**

```json
{
  "statusCode": 200,
  "message": "Lấy thống kê sản phẩm bán chạy thành công",
  "data": [
    {
      "productId": "507f1f77bcf86cd799439011",
      "productName": "Sản phẩm A",
      "productPrice": 100000,
      "productImage": "image_url",
      "totalQuantity": 150,
      "totalRevenue": 15000000
    }
    // ... các sản phẩm khác
  ]
}
```

## Lưu Ý Sử Dụng

1. **Lọc theo thời gian:** Có thể sử dụng kết hợp các tham số thời gian:

   - Chỉ `startDate` và `endDate`: Lọc theo khoảng thời gian cụ thể
   - Chỉ `year`: Lọc theo năm
   - `year` + `month`: Lọc theo tháng trong năm
   - `year` + `month` + `day`: Lọc theo ngày cụ thể

2. **Trạng thái đơn hàng:** Chỉ tính doanh thu từ các đơn hàng có trạng thái "Đã xác nhận"

3. **Performance:** Các API thống kê sử dụng aggregation để tối ưu hiệu suất

4. **Validation:** Tất cả các tham số đều được validate theo format chuẩn
