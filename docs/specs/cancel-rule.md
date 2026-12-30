# Đặc tả (Spec-2-Test): Chỉ hủy được lịch chưa bắt đầu

## Quy tắc nghiệp vụ

- Mỗi lịch có ngày `date` (`YYYY-MM-DD`) và giờ bắt đầu `start` (`HH:MM`).
- Thời điểm hiện tại do hàm `now()` của ứng dụng cung cấp dạng `YYYY-MM-DDTHH:MM` (trong test mặc định cố định ở `2030-01-15T10:00` để không phụ thuộc đồng hồ thật).
- Lịch được coi là **chưa bắt đầu** khi `date + 'T' + start > now()`.

## Tiêu chí chấp nhận (ánh xạ 1-1 sang test cảm biến)

| Mã | Loại | Đầu vào (mốc `now = 2030-01-15T10:00`) | Kết quả mong đợi |
|---|---|---|---|
| C1 | Đường đúng | Đặt `2030-01-16 09:00–10:00` rồi gọi `POST /bookings/:id/cancel` | `200`, `body.status === 'Đã hủy'`, danh sách lưu `Đã hủy` |
| C2 | Từ chối (đã qua) | Đặt `2030-01-15 09:00–10:00` rồi hủy | `409`, có `body.error`, lịch vẫn giữ `Đã đặt` |
| C3 | Ranh giới (đúng phút bắt đầu) | Đặt `2030-01-15 10:00–11:00` rồi hủy | `409`, có `body.error`, lịch vẫn giữ `Đã đặt` |
| C4 | Ranh giới (sau hiện tại 1 phút) | Đặt `2030-01-15 10:01–11:00` rồi hủy | `200`, `body.status === 'Đã hủy'` |
| C5 | Hiệu ứng sau hủy | Hủy thành công lịch tương lai `2030-01-16 09:00–10:00`, rồi đặt lại đúng khung giờ và phòng đó | Lần đặt lại trả `201` (khung giờ được mở lại) |
