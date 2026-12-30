import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

// Bộ test chặt chẽ khắc phục 3 lỗi test thường gặp của agent:
// 1) Khẳng định đúng mã 400 + có body.error + dữ liệu trong app không thay đổi (list().length === 0)
// 2) Phủ đúng ranh giới start === end (10:00-10:00), thiếu room, sai định dạng ngày/giờ
// 3) Dùng đồng hồ cố định (startApp mặc định 2030-01-15T10:00) và máy chủ cô lập cho từng test

test('từ chối 400 khi giờ kết thúc bằng giờ bắt đầu (ranh giới 10:00-10:00) và không lưu', async (t) => {
  const app = await startApp(t);
  const res = await app.book('2030-01-16', '10:00', '10:00');
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
  assert.equal((await app.list()).length, 0);
});

test('từ chối 400 khi giờ kết thúc trước giờ bắt đầu và không lưu', async (t) => {
  const app = await startApp(t);
  const res = await app.book('2030-01-16', '11:00', '10:00');
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
  assert.equal((await app.list()).length, 0);
});

test('từ chối 400 khi thiếu tên phòng hoặc chỉ toàn khoảng trắng', async (t) => {
  const app = await startApp(t);
  const res = await app.book('2030-01-16', '09:00', '10:00', '   ');
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
  assert.equal((await app.list()).length, 0);
});

test('từ chối 400 khi sai định dạng ngày YYYY-MM-DD', async (t) => {
  const app = await startApp(t);
  const res = await app.book('16/01/2030', '09:00', '10:00');
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
  assert.equal((await app.list()).length, 0);
});

test('từ chối 400 khi sai định dạng giờ HH:MM (9:00 hoặc 25:00)', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '9:00', '10:00')).status, 400);
  assert.equal((await app.book('2030-01-16', '09:00', '25:00')).status, 400);
  assert.equal((await app.list()).length, 0);
});
