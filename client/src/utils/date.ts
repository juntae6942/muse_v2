const formatDate = (date: string) => date.replaceAll('-', '.');

// '2026-12-05', '2027-03-14' -> '2026.12.05 ~ 2027.03.14'. 하루짜리 공연은 날짜 하나만
export const formatPeriod = (startDate: string, endDate: string) =>
  startDate === endDate
    ? formatDate(startDate)
    : `${formatDate(startDate)} ~ ${formatDate(endDate)}`;

// 백엔드가 주는 '2026-12-22 PM 07:30' -> Date. 서버의 로캘 설정에 따라 '오후'로 올 수도 있다
export const parseViewDate = (viewDate: string) => {
  const [date, meridiem, time] = viewDate.split(' ');
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return new Date(year, month - 1, day, (hour % 12) + (/PM|오후/i.test(meridiem) ? 12 : 0), minute);
};

const pad = (value: number) => String(value).padStart(2, '0');

export const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// 백엔드 LocalDateTime 형식. 시간대 변환 없이 화면에 보이는 시각 그대로 보낸다
export const toLocalDateTime = (date: Date) =>
  `${toDateKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;

export const formatDateTime = (date: Date) =>
  `${formatDate(toDateKey(date))} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
