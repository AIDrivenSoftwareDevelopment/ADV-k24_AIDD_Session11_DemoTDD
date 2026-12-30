const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const isValidDate = (date) => typeof date === 'string' && DATE_PATTERN.test(date);

export const isValidTimeRange = (start, end) =>
  typeof start === 'string' &&
  typeof end === 'string' &&
  TIME_PATTERN.test(start) &&
  TIME_PATTERN.test(end) &&
  end > start;

export const isNotStarted = (booking, currentDateTime) =>
  `${booking.date}T${booking.start}` > currentDateTime;
