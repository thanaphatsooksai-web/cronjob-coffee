/**
 * Tiny five-field cron helper (minute hour day month weekday).
 * Supports: *, n, a-b, lists (a,b), steps (*\/n, a-b/n).
 * Schedules are evaluated in the shop's time zone (Asia/Bangkok, UTC+7, no DST).
 */

const TZ_OFFSET_MIN = 7 * 60;

type Field = Set<number>;

function parseField(src: string, min: number, max: number): Field {
  const out = new Set<number>();
  for (const part of src.split(",")) {
    const [range, stepStr] = part.split("/");
    const step = stepStr ? Number(stepStr) : 1;
    let lo = min;
    let hi = max;
    if (range !== "*") {
      const [a, b] = range.split("-").map(Number);
      lo = a;
      hi = b ?? (stepStr ? max : a);
    }
    for (let v = lo; v <= hi; v += step) out.add(v === 7 && max === 6 ? 0 : v);
  }
  return out;
}

export type ParsedCron = {
  minute: Field;
  hour: Field;
  day: Field;
  month: Field;
  weekday: Field;
  dayStar: boolean;
  weekdayStar: boolean;
};

export function parseCron(expr: string): ParsedCron {
  const f = expr.trim().split(/\s+/);
  if (f.length !== 5) throw new Error(`cron needs five fields: "${expr}"`);
  return {
    minute: parseField(f[0], 0, 59),
    hour: parseField(f[1], 0, 23),
    day: parseField(f[2], 1, 31),
    month: parseField(f[3], 1, 12),
    weekday: parseField(f[4], 0, 6),
    dayStar: f[2] === "*",
    weekdayStar: f[4] === "*",
  };
}

/** Next run strictly after `from`, as a real Date. */
export function nextRun(expr: string, from: Date = new Date()): Date {
  const c = parseCron(expr);
  // Work in "shop-local" time by shifting the epoch and using UTC getters.
  const shift = TZ_OFFSET_MIN * 60_000;
  const t = new Date(Math.floor((from.getTime() + shift) / 60_000) * 60_000 + 60_000);

  for (let guard = 0; guard < 600_000; guard++) {
    const month = t.getUTCMonth() + 1;
    if (!c.month.has(month)) {
      t.setUTCMonth(t.getUTCMonth() + 1, 1);
      t.setUTCHours(0, 0, 0, 0);
      continue;
    }
    const domOk = c.day.has(t.getUTCDate());
    const dowOk = c.weekday.has(t.getUTCDay());
    // Classic cron: if both day fields are restricted, either may match.
    const dayOk =
      c.dayStar && c.weekdayStar ? true : c.dayStar ? dowOk : c.weekdayStar ? domOk : domOk || dowOk;
    if (!dayOk) {
      t.setUTCDate(t.getUTCDate() + 1);
      t.setUTCHours(0, 0, 0, 0);
      continue;
    }
    if (!c.hour.has(t.getUTCHours())) {
      t.setUTCHours(t.getUTCHours() + 1, 0, 0, 0);
      continue;
    }
    if (!c.minute.has(t.getUTCMinutes())) {
      t.setUTCMinutes(t.getUTCMinutes() + 1, 0, 0);
      continue;
    }
    return new Date(t.getTime() - shift);
  }
  throw new Error(`no run found for "${expr}"`);
}

/** Is `at` inside a minute this schedule fires on? */
export function matchesNow(expr: string, at: Date = new Date()): boolean {
  const probe = new Date(at.getTime() - 60_000);
  const n = nextRun(expr, probe);
  return Math.floor(n.getTime() / 60_000) === Math.floor(at.getTime() / 60_000);
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Sat 20 Dec, 09:00" in shop time. */
export function formatShopTime(d: Date): string {
  const s = new Date(d.getTime() + TZ_OFFSET_MIN * 60_000);
  const hh = String(s.getUTCHours()).padStart(2, "0");
  const mm = String(s.getUTCMinutes()).padStart(2, "0");
  return `${WEEKDAYS[s.getUTCDay()]} ${s.getUTCDate()} ${MONTHS[s.getUTCMonth()]}, ${hh}:${mm}`;
}

/** "HH:MM" in shop time. */
export function shopClock(d: Date): string {
  const s = new Date(d.getTime() + TZ_OFFSET_MIN * 60_000);
  return `${String(s.getUTCHours()).padStart(2, "0")}:${String(s.getUTCMinutes()).padStart(2, "0")}`;
}

/** Countdown parts until `target`. */
export function countdown(target: Date, now: Date) {
  let ms = Math.max(0, target.getTime() - now.getTime());
  const d = Math.floor(ms / 86_400_000);
  ms -= d * 86_400_000;
  const h = Math.floor(ms / 3_600_000);
  ms -= h * 3_600_000;
  const m = Math.floor(ms / 60_000);
  ms -= m * 60_000;
  const s = Math.floor(ms / 1000);
  return { d, h, m, s };
}
