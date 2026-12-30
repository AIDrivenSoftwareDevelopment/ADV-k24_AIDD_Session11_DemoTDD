import http from 'node:http';

const isTimeOverlapping = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;

const hasRoomClash = (bookings, { room, date, start, end }) =>
  bookings.some((b) =>
    b.status === 'Đã đặt' &&
    b.room === room &&
    b.date === date &&
    isTimeOverlapping(start, end, b.start, b.end));

const isNotStarted = (booking, currentDateTime) =>
  `${booking.date}T${booking.start}` > currentDateTime;

const readJsonBody = async (req) => {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw);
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
      const validDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
      const timeRe = /^([01]\d|2[0-3]):([0-5]\d)$/;
      const validTime = typeof start === 'string' && typeof end === 'string' && timeRe.test(start) && timeRe.test(end) && end > start;
      if (!validRoom || !validDate || !validTime) {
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

    send(404, { error: 'Không có đường dẫn này' });
  });
}
