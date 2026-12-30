import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

test('đổi giờ lịch không tồn tại trả 404', async (t) => {
  const app = await startApp(t);
  const res = await app.reschedule(999, '11:00', '12:00');
  assert.equal(res.status, 404);
});

test('đổi giờ với khung giờ sai trả 400 và giữ nguyên giờ cũ', async (t) => {
  const app = await startApp(t);
  const created = await app.book('2030-01-16', '09:00', '10:00');
  const res = await app.reschedule(created.body.id, '11:00', '11:00');
  assert.equal(res.status, 400);
  const saved = (await app.list())[0];
  assert.equal(saved.start, '09:00');
  assert.equal(saved.end, '10:00');
});

test('đổi giờ lịch đã hủy trả 409 và giữ nguyên dữ liệu', async (t) => {
  const app = await startApp(t);
  const created = await app.book('2030-01-16', '09:00', '10:00');
  await app.cancel(created.body.id);
  const res = await app.reschedule(created.body.id, '11:00', '12:00');
  assert.equal(res.status, 409);
  const saved = (await app.list())[0];
  assert.equal(saved.status, 'Đã hủy');
  assert.equal(saved.start, '09:00');
});

test('đổi giờ lịch đã bắt đầu trả 409 và giữ nguyên dữ liệu', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '10:00', '11:00');
  const res = await app.reschedule(created.body.id, '11:00', '12:00');
  assert.equal(res.status, 409);
  assert.equal((await app.list())[0].start, '10:00');
});

test('đổi giờ với dữ liệu hợp lệ tại điểm dừng Task 2 tạm trả 501 và chưa lưu', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-16', '09:00', '10:00');
  const res = await app.reschedule(created.body.id, '11:00', '12:00');
  assert.equal(res.status, 501);
  const saved = (await app.list())[0];
  assert.equal(saved.start, '09:00');
  assert.equal(saved.end, '10:00');
});
