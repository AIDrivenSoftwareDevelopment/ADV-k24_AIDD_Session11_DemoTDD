# Demo 4 phương diện TDD với Agent (`demo-dat-phong`)

Repo này minh họa đầy đủ 4 phương diện cốt lõi của quy trình **TDD với Agent** trên dự án Node thuần `demo-dat-phong` (không cần `npm install`, chỉ cần Node 18+):

1. **Test là cảm biến & Spec-2-Test**
2. **Vòng lặp Red → Green → Refactor**
3. **Lỗi test thường gặp của Agent (và cách phát hiện, khắc phục)**
4. **Thực thi theo lô có điểm dừng (Batch Execution + Breakpoint)**

## Cách chạy nhanh

```bash
npm test                                 # chạy toàn bộ 20 ca test
node --test tests/cancel-rule.test.js    # chỉ chạy Phương diện 1 & 2
node --test tests/validation.test.js     # chỉ chạy Phương diện 3
node --test tests/validators.test.js tests/reschedule.test.js  # chỉ chạy Phương diện 4
```

## Bản đồ 4 phương diện theo lịch sử Git

Mỗi phương diện được tách thành các commit rõ ràng để có thể soi trực tiếp bằng `git show <hash>` hoặc `git diff`:

| Phương diện | Commit | Tài liệu & Mã nguồn chính | Bằng chứng (`evidence/`) |
| :--- | :--- | :--- | :--- |
| Điểm xuất phát | `ceecc50` | `src/app.js`, `tests/booking.test.js`, `tests/helper.js` (2/2 test nền) | `evidence/01-baseline.txt` |
| **1. Test là cảm biến, Spec-2-Test** | `0da1b14` | `docs/specs/cancel-rule.md` (5 tiêu chí C1–C5 ánh xạ 1-1 sang test với đồng hồ tiêm `now`) | `evidence/01-baseline.txt` |
| **2. Red → Green → Refactor** | `69672a2` → `18c6e56` → `0c91af7` | `tests/cancel-rule.test.js` (Red: 5 pass / 2 fail) → `src/app.js` (Green: 7/7, `git diff -- tests` trống) → thử làm hỏng `<=` thành `<` (C3 đỏ) → Refactor tách `isTimeOverlapping`, `hasRoomClash`, `isNotStarted` | `evidence/02-pillar2-red.txt`, `03-pillar2-green.txt`, `04-pillar2-sensor-mutation.txt`, `05-pillar2-refactor.txt` |
| **3. Lỗi test của Agent** | `23c6b9b` → `98dc413` | `docs/agent-test-pitfalls.md`, `tests/validation.test.js` (chứng minh False Green từ test yếu + sửa thành 5 ca test chặt chẽ phủ biên `10:00–10:00`, thiếu phòng, sai định dạng) → `src/app.js` (12/12 pass) | `evidence/06-pillar3-pitfalls-proof.txt`, `07-pillar3-green.txt` |
| **4. Thực thi theo lô (dừng sau Task 2)** | `7f73e0f` → `fdafa80` | `docs/plans/reschedule-batch.md` (kế hoạch 3 task), `docs/breakpoint-report.md`, `src/validators.js`, `tests/validators.test.js`, `tests/reschedule.test.js` (dừng đúng sau Task 2 với `501`, chưa làm Task 3; 20/20 pass) | `evidence/08-pillar4-batch-tdd.txt`, `09-pillar4-breakpoint-check.txt` |

## Lệnh soi nhanh quy trình trong Git

```bash
git log --oneline                          # xem toàn bộ chuỗi commit theo đúng 4 phương diện
git diff 69672a2 18c6e56 -- tests          # xác nhận bước Green không sửa tệp test
git diff 18c6e56 0c91af7 -- tests          # xác nhận bước Refactor không sửa tệp test
git show fdafa80 --stat                    # xem đúng các tệp thay đổi tại điểm dừng sau Task 2
```
