export interface CalendarEventItem {
  id: string;
  title: string;
  type?: "practice" | "tournament" | "match";
  dateString: string; // e.g. "DECEMBER 16, 2026"
  ymd: string; // e.g. "2026-12-16"
  year: number;
  month: number; // 0-indexed: 0 = Jan, 11 = Dec
  day: number;
  weekday: string; // e.g. "WEDNESDAY"
  location: string;
  time: string;
}

export const allCalendarEvents: CalendarEventItem[] = [];

export function getEventsForDate(
  events: CalendarEventItem[],
  year: number,
  month: number,
  day: number
): CalendarEventItem[] {
  return events.filter(
    (event) => event.year === year && event.month === month && event.day === day
  );
}

/** Extracts YYYY-MM-DD in UTC so @db.Date values never shift by local timezone. */
export function getEventUtcYmd(dateVal: string | Date): string | null {
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return null;
    return d.toISOString().slice(0, 10);
  } catch {
    return null;
  }
}

/** Returns today's date as YYYY-MM-DD in local browser time. */
export function getTodayLocalYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatSingleTime(val?: string | Date): string {
  if (!val) return "";
  try {
    if (typeof val === "string" && /^([01]\d|2[0-3]):([0-5]\d)/.test(val)) {
      const [hStr, mStr] = val.split(":");
      const h = parseInt(hStr, 10);
      const m = parseInt(mStr, 10);
      const period = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
    }
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      });
    }
    return String(val);
  } catch {
    return String(val);
  }
}

export function formatEventTimeRange(startVal?: string | Date, endVal?: string | Date): string {
  if (!startVal && !endVal) return "05:00 PM to 07:00 PM";
  const start = formatSingleTime(startVal);
  const end = formatSingleTime(endVal);
  if (start && end) return `${start} to ${end}`;
  return start || end || "05:00 PM to 07:00 PM";
}

export function formatEventDateUpper(dateVal: string | Date): string {
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d
      .toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })
      .toUpperCase();
  } catch {
    return String(dateVal);
  }
}

export function formatEventWeekdayUpper(dateVal: string | Date): string {
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    return d
      .toLocaleDateString("en-US", {
        weekday: "long",
        timeZone: "UTC",
      })
      .toUpperCase();
  } catch {
    return "";
  }
}
