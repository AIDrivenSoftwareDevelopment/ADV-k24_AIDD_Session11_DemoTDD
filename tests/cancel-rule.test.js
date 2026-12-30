import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

// Ánh xạ 1-1 từ docs/specs/cancel-rule.md với đồng hồ cố định 2030-01-15T10:00

test('C1: hủy lịch ở tương lai thành công và đổi trạng thái thành Đã hủy', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-16', '09:00', '10:00');
  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');
  assert.equal((await app.list())[0].status, 'Đã hủy');
});

test('C2: hủy lịch đã bắt đầu bị từ chối 409 và giữ nguyên trạng thái Đã đặt', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '09:00', '10:00');
  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 409);
  assert.ok(res.body.error);
  assert.equal((await app.list())[0].status, 'Đã đặt');
});

test('C3: hủy lịch bắt đầu đúng thời điểm hiện tại bị từ chối 409', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '10:00', '11:00');
  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 409);
  assert.ok(res.body.error);
  assert.equal((await app.list())[0].status, 'Đã đặt');
});

test('C4: hủy lịch bắt đầu sau thời điểm hiện tại 1 phút được chấp nhận', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '10:01', '11:00');
  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');
});

test('C5: lịch đã hủy mở lại khung giờ để đặt mới', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-16', '09:00', '10:00');
  assert.equal((await app.cancel(created.body.id)).status, 200);
  const rebook = await app.book('2030-01-16', '09:00', '10:00');
  assert.equal(rebook.status, 201);
});
