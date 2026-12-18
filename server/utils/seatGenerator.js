/**
 * Generates seat documents for a Show based on the screen's row/column layout.
 * - First ~40% of rows (rows A, B, C...) = Regular
 * - Middle ~40% of rows = Premium
 * - Last ~20% (at least 1 back row) = Recliner
 */
export const buildSeatsForShow = ({ showId, rows = 8, seatsPerRow = 12, pricing }) => {
  const seats = [];
  const reclinerRowsCount = Math.max(1, Math.floor(rows * 0.2));
  const regularRowsCount = Math.max(1, Math.floor(rows * 0.4));

  for (let r = 0; r < rows; r++) {
    const rowLabel = String.fromCharCode(65 + r);
    let category = 'Premium';
    let price = Number(pricing.premium);

    if (r < regularRowsCount) {
      category = 'Regular';
      price = Number(pricing.regular);
    } else if (r >= rows - reclinerRowsCount) {
      category = 'Recliner';
      price = Number(pricing.recliner);
    }

    for (let c = 1; c <= seatsPerRow; c++) {
      seats.push({
        show: showId,
        seatNumber: `${rowLabel}${c}`,
        row: rowLabel,
        column: c,
        category,
        price,
        status: 'available',
      });
    }
  }

  return seats;
};
