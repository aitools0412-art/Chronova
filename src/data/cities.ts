export interface City {
  name: string;
  country: string;
  timezone: string;
  baseOffsetHours: number; // For manual list fallback or info helper
}

export const GLOBAL_CITIES: City[] = [
  { name: "Cupertino", country: "United States", timezone: "America/Los_Angeles", baseOffsetHours: -7 },
  { name: "New York", country: "United States", timezone: "America/New_York", baseOffsetHours: -4 },
  { name: "London", country: "United Kingdom", timezone: "Europe/London", baseOffsetHours: 1 },
  { name: "Paris", country: "France", timezone: "Europe/Paris", baseOffsetHours: 2 },
  { name: "Cairo", country: "Egypt", timezone: "Africa/Cairo", baseOffsetHours: 3 },
  { name: "Dubai", country: "United Arab Emirates", timezone: "Asia/Dubai", baseOffsetHours: 4 },
  { name: "Mumbai", country: "India", timezone: "Asia/Kolkata", baseOffsetHours: 5.5 },
  { name: "Shanghai", country: "China", timezone: "Asia/Shanghai", baseOffsetHours: 8 },
  { name: "Tokyo", country: "Japan", timezone: "Asia/Tokyo", baseOffsetHours: 9 },
  { name: "Sydney", country: "Australia", timezone: "Australia/Sydney", baseOffsetHours: 10 },
  { name: "Auckland", country: "New Zealand", timezone: "Pacific/Auckland", baseOffsetHours: 12 },
  { name: "São Paulo", country: "Brazil", timezone: "America/Sao_Paulo", baseOffsetHours: -3 },
  { name: "Reykjavík", country: "Iceland", timezone: "Atlantic/Reykjavik", baseOffsetHours: 0 },
  { name: "Cape Town", country: "South Africa", timezone: "Africa/Johannesburg", baseOffsetHours: 2 },
];

/**
 * Calculates timezone offset difference in hours between a target city's timezone and a base city's timezone.
 * Resolves DST automatically by analyzing the current date.
 */
export function getTimezoneOffsetDiff(targetTimezone: string, baseTimezone: string): { diffHours: number; sameDay: "Today" | "Tomorrow" | "Yesterday"; formattedTargetTime: string; isAM: boolean; displayTime: string } {
  const now = new Date();

  // Format date in target and base zones
  const formatterOpts = (tz: string): Intl.DateTimeFormatOptions => ({
    timeZone: tz,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false
  });

  const targetParts = new Intl.DateTimeFormat('en-US', formatterOpts(targetTimezone)).formatToParts(now);
  const baseParts = new Intl.DateTimeFormat('en-US', formatterOpts(baseTimezone)).formatToParts(now);

  const getVal = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) => 
    parseInt(parts.find(p => p.type === type)?.value || '0', 10);

  // Construct actual dates to calculate precise offset
  const targetDate = new Date(
    getVal(targetParts, 'year'),
    getVal(targetParts, 'month') - 1,
    getVal(targetParts, 'day'),
    getVal(targetParts, 'hour'),
    getVal(targetParts, 'minute'),
    getVal(targetParts, 'second')
  );

  const baseDate = new Date(
    getVal(baseParts, 'year'),
    getVal(baseParts, 'month') - 1,
    getVal(baseParts, 'day'),
    getVal(baseParts, 'hour'),
    getVal(baseParts, 'minute'),
    getVal(baseParts, 'second')
  );

  const diffMs = targetDate.getTime() - baseDate.getTime();
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  // Determine "Today", "Tomorrow", "Yesterday" relative to base date
  const targetDayString = `${getVal(targetParts, 'year')}-${String(getVal(targetParts, 'month')).padStart(2, '0')}-${String(getVal(targetParts, 'day')).padStart(2, '0')}`;
  const baseDayString = `${getVal(baseParts, 'year')}-${String(getVal(baseParts, 'month')).padStart(2, '0')}-${String(getVal(baseParts, 'day')).padStart(2, '0')}`;

  let sameDay: "Today" | "Tomorrow" | "Yesterday" = "Today";
  if (targetDayString > baseDayString) {
    sameDay = "Tomorrow";
  } else if (targetDayString < baseDayString) {
    sameDay = "Yesterday";
  }

  // Format display time
  const targetHour = getVal(targetParts, 'hour');
  const targetMinute = getVal(targetParts, 'minute');
  const isAM = targetHour < 12;
  const displayHourValue = targetHour % 12 === 0 ? 12 : targetHour % 12;
  const displayTime = `${displayHourValue}:${String(targetMinute).padStart(2, '0')}`;
  const displayTime24 = `${String(targetHour).padStart(2, '0')}:${String(targetMinute).padStart(2, '0')}`;

  return {
    diffHours,
    sameDay,
    formattedTargetTime: displayTime24,
    isAM,
    displayTime
  };
}
