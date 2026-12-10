/** Small presentation helpers shared across cards and modals. */

export function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * "9 Dec 2026" from an ISO timestamp.
 *
 * Fixed to UTC on purpose: a build stamped 23:40 UTC would otherwise read as
 * the next day for anyone east of Greenwich, and the same deploy would show
 * two different dates depending on who is looking at it.
 */
export function formatBuildStamp(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function calculateAverageRating(ratings) {
  if (!Array.isArray(ratings) || ratings.length === 0) return 0;

  const values = ratings.map((entry) => Number(entry?.value)).filter(Number.isFinite);
  if (!values.length) return 0;

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Initials-based avatar, rendered locally as an SVG data URI.
 * The old build called out to ui-avatars.com, which meant a third-party
 * request (and a third-party failure mode) for every review without a photo.
 */
export function avatarFallback(name) {
  const label = String(name || 'User').trim();
  const initials =
    label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" fill="#e5dfd0"/>
<text x="32" y="40" font-family="Instrument Sans,Segoe UI,sans-serif" font-size="23"
 font-weight="600" letter-spacing="0.5" fill="#55504a" text-anchor="middle">${initials}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Move an item inside an array; returns a new array, or the original if it cannot move. */
export function moveItem(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
