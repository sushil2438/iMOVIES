export const FALLBACK_POSTER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='600' viewBox='0 0 400 600'%3E%3Crect width='400' height='600' fill='%2316181f'/%3E%3Ctext x='50%25' y='50%25' fill='%239ca3af' font-family='sans-serif' font-size='22' text-anchor='middle'%3EiMovies Poster%3C/text%3E%3C/svg%3E";

/**
 * Replaces broken external poster images with a clean inline SVG placeholder.
 */
export const handlePosterError = (e) => {
  if (e.currentTarget.src !== FALLBACK_POSTER) {
    e.currentTarget.src = FALLBACK_POSTER;
  }
};

/**
 * Formats an ISO date string using UTC so YYYY-MM-DD dates never shift across timezones.
 */
export const formatUtcDate = (isoDate, options) => {
  if (!isoDate) return '-';
  const dateObj = new Date(isoDate);
  if (Number.isNaN(dateObj.getTime())) return '-';
  return dateObj.toLocaleDateString(undefined, {
    timeZone: 'UTC',
    ...options,
  });
};

/**
 * Extracts YYYY-MM-DD key from an ISO date string.
 */
export const toDateKey = (isoDate) => {
  if (!isoDate) return '';
  return new Date(isoDate).toISOString().split('T')[0];
};

/**
 * Returns today's local calendar date as YYYY-MM-DD.
 */
export const getLocalTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};
