/**
 * Turn Calendly's `event_start_time` into readable copy.
 *
 * Calendly sends an ISO-8601 timestamp already expressed in the *invitee's*
 * timezone, so the wall-clock parts are exactly what they picked. We rebuild
 * those parts as a UTC instant and format in UTC, which prints the invitee's
 * time correctly regardless of where the server happens to be.
 */
export function formatBookedTime(raw?: string): string | null {
  if (!raw) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(raw.trim());
  if (!match) return null;

  const [, year, month, day, hour, minute] = match;
  const date = new Date(Date.UTC(+year, +month - 1, +day, +hour, +minute));
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(date);
}

/** First name from Calendly's params, defensively trimmed - it lands in the H1. */
export function firstNameFrom(first?: string, full?: string): string | null {
  const candidate = (first ?? full ?? "").split(/\s+/)[0] ?? "";
  const clean = candidate.replace(/[^\p{L}\p{M}'-]/gu, "").slice(0, 24);
  return clean.length > 1 ? clean : null;
}

/**
 * Business name for the calendar event title.
 *
 * Calendly only forwards this if the booking form captures it, so treat it as
 * optional and reject anything that looks like a pasted sentence or URL rather
 * than putting it in front of the invitee.
 */
export function businessNameFrom(...candidates: (string | undefined)[]): string | null {
  for (const raw of candidates) {
    const clean = (raw ?? "").replace(/\s+/g, " ").trim();
    if (clean.length < 2 || clean.length > 40) continue;
    if (/https?:|@|[<>{}]/.test(clean)) continue;
    return clean;
  }
  return null;
}

/** Calendly may send a param once or repeated - we only ever want one value. */
export function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
