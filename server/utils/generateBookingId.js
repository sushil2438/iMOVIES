import crypto from 'crypto';

/**
 * Generates a human-friendly unique booking reference ID, e.g. IMV-20261218-4F9A2C.
 */
const generateBookingId = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `IMV-${datePart}-${randomPart}`;
};

export default generateBookingId;
