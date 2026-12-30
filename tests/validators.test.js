import test from 'node:test';
import assert from 'node:assert/strict';
import { isNotStarted, isValidDate, isValidTimeRange } from '../src/validators.js';

test('isValidDate kiểm tra đúng định dạng YYYY-MM-DD', () => {
  assert.equal(isValidDate('2030-01-16'), true);
  assert.equal(isValidDate('16/01/2030'), false);
  assert.equal(isValidDate(''), false);
});

test('isValidTimeRange nhận khung HH:MM hợp lệ và từ chối start >= end hoặc sai định dạng', () => {
  assert.equal(isValidTimeRange('09:00', '10:30'), true);
  assert.equal(isValidTimeRange('10:00', '10:00'), false);
  assert.equal(isValidTimeRange('11:00', '10:00'), false);
  assert.equal(isValidTimeRange('9:00', '10:00'), false);
  assert.equal(isValidTimeRange('09:00', '24:00'), false);
});

test('isNotStarted so đúng mốc thời điểm hiện tại kể cả đúng phút bắt đầu', () => {
  assert.equal(isNotStarted({ date: '2030-01-15', start: '10:01' }, '2030-01-15T10:00'), true);
  assert.equal(isNotStarted({ date: '2030-01-15', start: '10:00' }, '2030-01-15T10:00'), false);
  assert.equal(isNotStarted({ date: '2030-01-15', start: '09:59' }, '2030-01-15T10:00'), false);
});
