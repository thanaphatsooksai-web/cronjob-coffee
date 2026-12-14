/** Approved schedule library (CI §07). Always a valid cron + a plain reading. */
export type Schedule = {
  cron: string;
  reading: string;
  note: string;
  thai: string;
};

export const schedules: Schedule[] = [
  { cron: "0 9 * * 6", reading: "Every Saturday, 09:00", note: "origin / batch day", thai: "ทุกวันเสาร์ 9 โมง" },
  { cron: "0 7 * * *", reading: "Every day, 07:00", note: "morning cup", thai: "ทุกเช้า 7 โมง" },
  { cron: "30 14 * * 1-5", reading: "Weekdays, 14:30", note: "afternoon slump", thai: "บ่ายสองครึ่ง วันทำงาน" },
  { cron: "0 8 * * 1", reading: "Mondays, 08:00", note: "monday rescue", thai: "เช้าวันจันทร์" },
  { cron: "0 10 1 * *", reading: "1st of every month, 10:00", note: "new bean drop", thai: "เมล็ดใหม่ ทุกต้นเดือน" },
  { cron: "0 9-11 * * 6,0", reading: "Weekends, hourly 9–11", note: "delivery window", thai: "ส่งเสาร์–อาทิตย์ 9–11 โมง" },
];

export const FIELD_NAMES = ["min", "hour", "day", "month", "weekday"] as const;
