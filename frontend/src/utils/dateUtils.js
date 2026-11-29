/**
 * Parses a "YYYY-MM-DD" string in local browser time.
 * Avoids JS Date(string) UTC-midnight parsing bugs in IST/non-UTC timezones.
 */
export function parseLocalDeadline(deadlineStr) {
  if (!deadlineStr || typeof deadlineStr !== "string") return null;

  const [datePart, timePart] = deadlineStr.split("T");
  const dateSegments = datePart.split("-").map(Number);
  if (dateSegments.length !== 3 || dateSegments.some(Number.isNaN)) {
    const fallback = new Date(deadlineStr);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }

  const [year, month, day] = dateSegments;

  if (timePart) {
    const [hours = 23, minutes = 59, seconds = 0] = timePart
      .split(":")
      .map((n) => Number(n));
    return new Date(year, month - 1, day, hours, minutes, seconds, 0);
  }

  // Date-only values remain active until the very end of that local calendar day
  return new Date(year, month - 1, day, 23, 59, 59, 999);
}

/**
 * Returns true only when the local deadline has passed and the item is not yet acknowledged.
 */
export function isDeadlineOverdue(deadlineStr, isAcknowledged = false) {
  if (isAcknowledged) return false;
  const parsed = parseLocalDeadline(deadlineStr);
  if (!parsed) return false;
  return parsed.getTime() < Date.now();
}

/**
 * Formats a deadline string as readable local date and time (e.g., "5 Dec 2026, 11:59 pm").
 */
export function formatDeadline(deadlineStr) {
  const parsed = parseLocalDeadline(deadlineStr);
  if (!parsed) return "No deadline";

  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Formats an ISO acknowledgement timestamp in local date and time.
 */
export function formatTimestamp(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Returns a local "YYYY-MM-DDTHH:mm" value N days from today at 23:59
 * for pre-filling <input type="datetime-local" />.
 */
export function getDefaultDeadlineInput(daysAhead = 5) {
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);

  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, "0");
  const day = String(target.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}T23:59`;
}