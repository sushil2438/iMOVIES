/**
 * Escapes special RegExp characters in user-supplied search/filter strings.
 */
const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default escapeRegex;
