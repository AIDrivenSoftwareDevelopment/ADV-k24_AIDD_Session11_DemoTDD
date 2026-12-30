# Phương diện 4: Biên bản điểm dừng sau Task 2 (Thực thi theo lô)

Kế hoạch gốc nằm tại `docs/plans/reschedule-batch.md` gồm 3 task. Lô thực thi này chỉ làm **Task 1 và Task 2** (mỗi task đi đủ Đỏ → Xanh) và **dừng ngay sau Task 2**.

## 1. Kết quả 4 kiểm tra bắt buộc tại điểm dừng (`fdafa80`)

1. **Chạy `npm test`:** Đạt **20/20 pass, 0 fail** (2 ca `booking.test.js` + 5 ca `cancel-rule.test.js` + 5 ca `validation.test.js` + 3 ca `validators.test.js` + 5 ca `reschedule.test.js`). Lưu tại `evidence/09-pillar4-breakpoint-check.txt`.
2. **Kiểm tra `git status` và `git diff --stat` so với mục "File sẽ sửa" của Task 1–2:**
   - Tệp mới: `src/validators.js`, `tests/validators.test.js`, `tests/reschedule.test.js`.
   - Tệp sửa: `src/app.js` (+18/-8), `tests/helper.js` (+1).
   - Khớp 100% phạm vi Task 1–2, không rò rỉ code sang Task 3.
3. **Đọc diff đối chiếu quy tắc:** `src/app.js` tái sử dụng `isValidDate`, `isValidTimeRange`, `isNotStarted` từ `src/validators.js`; `PATCH /bookings/:id/reschedule` kiểm đủ `404` → `400` → `409` → tạm trả `501` khi hợp lệ.
4. **Commit điểm dừng:** `fdafa80` (`Batch-Pillar4: hoàn thành lô Task 1 và Task 2 theo TDD, dừng tại điểm dừng`).

## 2. Đã có vs Chưa có

### Đã có (sau Task 1 và Task 2)
- Mô-đun `src/validators.js` với 3 hàm thuần (`isValidDate`, `isValidTimeRange`, `isNotStarted`) cùng 3 unit test trong `tests/validators.test.js`.
- Đường API `PATCH /bookings/:id/reschedule` kiểm đủ đầu vào (`404` không thấy lịch, `400` khung giờ sai, `409` lịch đã hủy hoặc đã bắt đầu và giữ nguyên dữ liệu, tạm trả `501` khi hợp lệ) kèm 5 test trong `tests/reschedule.test.js`.

### Chưa có (để lại cho Task 3 sau điểm dừng)
- Chưa kiểm tra chồng giờ với lịch `Đã đặt` khác trong cùng phòng/cùng ngày (bỏ qua chính nó, bỏ qua lịch đã hủy và phòng khác).
- Chưa cập nhật `booking.start` / `booking.end` mới và chưa trả `200` (yêu cầu hợp lệ hiện trả `501` và giữ nguyên giờ cũ `09:00–10:00`).
