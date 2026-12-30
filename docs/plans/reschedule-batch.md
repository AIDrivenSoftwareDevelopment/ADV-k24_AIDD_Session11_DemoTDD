# Kế hoạch theo TDD (Demo Thực thi theo lô): Đổi giờ lịch đã đặt

## Quy tắc nghiệp vụ

1. Chỉ đổi được lịch đang ở trạng thái `Đã đặt` và chưa bắt đầu (`date + 'T' + start > now()`).
2. Giờ mới phải đúng định dạng `HH:MM` (`00:00`–`23:59`) và `end > start`.
3. Giờ mới không được chồng lịch `Đã đặt` khác cùng phòng, cùng ngày (không tính trùng với chính lịch đang đổi).

## Phạm vi lô này

- **Làm:** Task 1 và Task 2, mỗi task đi đủ Đỏ → Xanh.
- **Điểm dừng:** Dừng ngay sau Task 2 để kiểm `npm test`, `git status`, `git diff --stat`, đọc diff và lập biên bản điểm dừng.
- **Chưa làm:** Task 3 (để lại sau điểm dừng).

## Task 1: Tách các hàm kiểm tra hợp lệ sang `src/validators.js`

- File sẽ sửa: `tests/validators.test.js` (viết trước), `src/validators.js`, `src/app.js` (dùng chung).
- Hàm: `isValidDate(date)`, `isValidTimeRange(start, end)`, `isNotStarted(booking, currentDateTime)`.
- Lệnh kiểm: `node --test tests/validators.test.js`

## Task 2: API `PATCH /bookings/:id/reschedule` (phần kiểm đầu vào, tạm trả `501`)

- File sẽ sửa: `tests/helper.js`, `tests/reschedule.test.js` (viết trước), `src/app.js`.
- Không tìm thấy lịch: `404`.
- Khung giờ mới không hợp lệ: `400`, giữ nguyên dữ liệu.
- Lịch đã hủy hoặc đã bắt đầu: `409`, giữ nguyên dữ liệu.
- Dữ liệu hợp lệ: tạm trả `501` (chưa lưu giờ mới, dành cho Task 3).
- Lệnh kiểm: `node --test tests/reschedule.test.js` và `npm test`

## Task 3 (Chưa làm trong lô này): Kiểm trùng phòng và lưu giờ mới

- File sẽ sửa: `tests/reschedule.test.js`, `src/app.js`.
- Chồng lịch khác cùng phòng/ngày: `409`. Không chồng (kể cả trùng chính giờ cũ hoặc lịch đã hủy): cập nhật và trả `200`.
- Lệnh kiểm: `npm test`
