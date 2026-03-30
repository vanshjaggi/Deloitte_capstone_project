export function formatEventDate(value) {
  if (!value) {
    return "Date to be announced";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function getVacancyStats(event) {
  const capacity = Math.max(Number(event?.capacity || 0), 0);
  const attendeeCount = Math.max(Number(event?.attendeeCount || 0), 0);
  const remaining = Math.max(capacity - attendeeCount, 0);
  const filledPercent = capacity > 0 ? Math.min((attendeeCount / capacity) * 100, 100) : 0;

  return {
    capacity,
    attendeeCount,
    remaining,
    filledPercent,
  };
}

export function formatVacancyText(event) {
  const { remaining, capacity } = getVacancyStats(event);
  if (capacity === 0) {
    return "Capacity not set";
  }

  if (remaining === 0) {
    return `Event full (${capacity}/${capacity})`;
  }

  return `${remaining} spot${remaining === 1 ? "" : "s"} left (${capacity - remaining}/${capacity})`;
}