const formatDate = (date: string) => date.replaceAll('-', '.');

// '2026-12-05', '2027-03-14' -> '2026.12.05 ~ 2027.03.14'. 하루짜리 공연은 날짜 하나만
export const formatPeriod = (startDate: string, endDate: string) =>
  startDate === endDate
    ? formatDate(startDate)
    : `${formatDate(startDate)} ~ ${formatDate(endDate)}`;
