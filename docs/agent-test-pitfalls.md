# Phương diện 3: Các lỗi test thường gặp của Agent và cách khắc phục

Khi giao Agent viết test, test xanh chưa chắc quy tắc đã đúng. Dưới đây là 3 lỗi test kinh điển của Agent và cách repo này chứng minh + khắc phục trực tiếp trên `demo-dat-phong`.

## 1. Test quá yếu (False Green — chỉ kiểm `status !== 201`, không kiểm dữ liệu)

- **Biểu hiện:** Agent viết `assert.notEqual(res.status, 201)` mà không kiểm mã chính xác (`400`), không kiểm có thông báo lỗi (`body.error`) và không kiểm `list().length === 0`. Nếu máy chủ văng lỗi `500` hoặc trả nhầm `404`, test vẫn báo xanh.
- **Cách khắc phục:** Luôn kiểm đồng thời 3 lớp: đúng HTTP status (`400`), có thông báo lỗi (`assert.ok(res.body.error)`), và trạng thái dữ liệu sau khi bị từ chối không bị ghi rác (`assert.equal((await app.list()).length, 0)`).

## 2. Bỏ sót ranh giới (hoặc sửa test cho khớp code sai)

- **Chứng minh thực tế trong repo (`evidence/06-pillar3-pitfalls-proof.txt`):**
  - Giả sử code cài sai điều kiện kiểm giờ là `if (start > end)` thay vì `end <= start` (lọt lưới ca `10:00–10:00`).
  - Với test yếu của Agent chỉ thử `11:00–10:00`: `npm test` vẫn báo **Xanh (8/8 pass, 0 fail)** — hoàn toàn không phát hiện lỗi!
  - Khi thay bằng bộ test chặt chẽ `tests/validation.test.js` (phủ ranh giới `10:00–10:00`, thiếu `room`, sai định dạng `YYYY-MM-DD`, sai `HH:MM`): cùng đoạn code sai lập tức chuyển **Đỏ** (`actual: 201, expected: 400` ở ca `10:00–10:00`).
- **Quy tắc phòng tránh:** Luôn commit riêng tệp test ở bước Đỏ và dùng `git diff -- tests` ở bước Xanh để đảm bảo Agent không tự sửa yếu test nhằm làm xanh.

## 3. Test phụ thuộc đồng hồ thật (`new Date()`) hoặc dùng chung dữ liệu

- **Biểu hiện:** Test tạo lịch ngày cố định trong tương lai gần rồi so với `new Date()` thật, hoặc dùng chung mảng `bookings` giữa nhiều test khiến test hôm nay xanh nhưng mai đỏ hoặc phụ thuộc thứ tự chạy.
- **Cách khắc phục trong repo:** `tests/helper.js` khởi tạo một máy chủ và mảng `bookings` riêng cho từng test, đồng thời tiêm đồng hồ tĩnh `now = '2030-01-15T10:00'` vào `createApp({ now })`. Mọi ca test đều chạy lặp lại ổn định 100% ở bất kỳ thời điểm nào.
