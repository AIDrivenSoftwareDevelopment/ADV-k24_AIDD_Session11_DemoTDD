import http from 'node:http';
import { isNotStarted, isValidDate, isValidTimeRange } from './validators.js';

const isTimeOverlapping = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;

const hasRoomClash = (bookings, { room, date, start, end }) =>
  bookings.some((b) =>
    b.status === 'Đã đặt' &&
    b.room === room &&
    b.date === date &&
    isTimeOverlapping(start, end, b.start, b.end));

const readJsonBody = async (req) => {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw.trim() ? JSON.parse(raw) : {};
};

// now: hàm trả về thời điểm hiện tại, dạng 'YYYY-MM-DDTHH:MM'
export function createApp({ now }) {
  const bookings = [];

  return http.createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    if (req.method === 'GET' && req.url === '/bookings') {
      return send(200, bookings);
    }

    if (req.method === 'POST' && req.url === '/bookings') {
      const payload = await readJsonBody(req);
      const { room, date, start, end } = payload;
      const validRoom = typeof room === 'string' && room.trim().length > 0;
      if (!validRoom || !isValidDate(date) || !isValidTimeRange(start, end)) {
        return send(400, { error: 'Thông tin đặt phòng chưa hợp lệ' });
      }
      if (hasRoomClash(bookings, payload)) {
        return send(409, { error: 'Phòng đã có lịch trong giờ này' });
      }
      const booking = { id: bookings.length + 1, room, date, start, end, status: 'Đã đặt' };
      bookings.push(booking);
      return send(201, booking);
    }

    const cancel = req.url.match(/^\/bookings\/(\d+)\/cancel$/);
    if (req.method === 'POST' && cancel) {
      const booking = bookings.find((b) => b.id === Number(cancel[1]));
      if (!booking) return send(404, { error: 'Không tìm thấy lịch' });
      if (!isNotStarted(booking, now())) {
        return send(409, { error: 'Không thể hủy lịch đã bắt đầu hoặc đã qua' });
      }
      booking.status = 'Đã hủy';
      return send(200, booking);
    }


    const reschedule = req.url.match(/^\/bookings\/(\d+)\/reschedule$/);
    if (req.method === 'PATCH' && reschedule) {
      const booking = bookings.find((b) => b.id === Number(reschedule[1]));
      if (!booking) return send(404, { error: 'Không tìm thấy lịch' });
      const { start, end } = await readJsonBody(req);
      if (!isValidTimeRange(start, end)) {
        return send(400, { error: 'Khung giờ mới không hợp lệ' });
      }
      if (booking.status !== 'Đã đặt' || !isNotStarted(booking, now())) {
        return send(409, { error: 'Chỉ đổi được lịch đang đặt và chưa bắt đầu' });
      }
      return send(501, { error: 'Chưa cài đặt kiểm trùng và lưu giờ mới (thuộc Task 3)' });
    }

    send(404, { error: 'Không có đường dẫn này' });
  });
}
