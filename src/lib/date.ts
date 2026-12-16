const DEFAULT_TIMEZONE = "UTC";

export function startOfDayUtcMillis(timeZone: string, now = new Date()): number {
  const parts = getZonedParts(now, timeZone);
  return zonedPartsToUtcMillis(parts.year, parts.month, parts.day, 0, 0, 0, timeZone);
}

export function endOfDayUtcMillis(timeZone: string, now = new Date()): number {
  const parts = getZonedParts(now, timeZone);
  return zonedPartsToUtcMillis(parts.year, parts.month, parts.day, 23, 59, 59, timeZone) + 999;
}

export function formatDateTime(
  utcMillis: number | null | undefined,
  timeZone = DEFAULT_TIMEZONE,
): string {
  if (utcMillis == null) {
    return "—";
  }
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(utcMillis));
  } catch {
    return new Date(utcMillis).toISOString();
  }
}

export function formatChartTick(
  utcMillis: number,
  timeZone = DEFAULT_TIMEZONE,
): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(utcMillis));
  } catch {
    return new Date(utcMillis).toISOString().slice(11, 16);
  }
}

export function formatRelativeTime(utcMillis: number, now = Date.now()): string {
  const delta = Math.max(0, now - utcMillis);
  const seconds = Math.floor(delta / 1000);
  if (seconds < 10) return "Just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return formatDateTime(utcMillis);
}

interface ZonedParts {
  year: number;
  month: number;
  day: number;
}

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    year: Number(lookup.year),
    month: Number(lookup.month),
    day: Number(lookup.day),
  };
}

function zonedPartsToUtcMillis(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string,
): number {
  const guess = Date.UTC(year, month - 1, day, hour, minute, second);
  const offset = getTimeZoneOffsetMillis(guess, timeZone);
  return guess - offset;
}

function getTimeZoneOffsetMillis(utcMillis: number, timeZone: string): number {
  const date = new Date(utcMillis);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(date);
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(
    Number(lookup.year),
    Number(lookup.month) - 1,
    Number(lookup.day),
    Number(lookup.hour),
    Number(lookup.minute),
    Number(lookup.second),
  );
  return asUtc - utcMillis;
}
