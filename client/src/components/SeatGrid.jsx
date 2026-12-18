import React, { useMemo } from 'react';

const SeatGrid = ({ seats = [], selectedSeatIds = [], currentUserId, onToggleSeat }) => {
  const groupedByCategory = useMemo(() => {
    const categories = ['Regular', 'Premium', 'Recliner'];
    return categories
      .map((category) => {
        const categorySeats = seats.filter((s) => s.category === category);
        if (categorySeats.length === 0) return null;

        const rowMap = new Map();
        categorySeats.forEach((seat) => {
          if (!rowMap.has(seat.row)) {
            rowMap.set(seat.row, []);
          }
          rowMap.get(seat.row).push(seat);
        });

        const rows = Array.from(rowMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([rowLabel, rowSeats]) => ({
            rowLabel,
            seats: rowSeats.sort((a, b) => a.column - b.column),
          }));

        return {
          category,
          price: categorySeats[0].price,
          rows,
        };
      })
      .filter(Boolean);
  }, [seats]);

  return (
    <div className="im-surface p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-center gap-3 gap-md-4 pb-4 mb-4 border-bottom border-secondary border-opacity-25 small">
        <div className="d-flex align-items-center gap-2">
          <span className="im-seat" style={{ pointerEvents: 'none', width: 22, height: 22 }} />
          <span className="text-secondary">Available</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="im-seat selected" style={{ pointerEvents: 'none', width: 22, height: 22 }} />
          <span className="text-secondary">Selected</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="im-seat locked" style={{ pointerEvents: 'none', width: 22, height: 22 }} />
          <span className="text-secondary">Reserved</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="im-seat booked" style={{ pointerEvents: 'none', width: 22, height: 22 }} />
          <span className="text-secondary">Booked</span>
        </div>
      </div>

      <div className="im-cinema-screen">Screen This Way</div>

      <div className="overflow-auto pb-2">
        <div style={{ minWidth: '460px' }}>
          {groupedByCategory.map((group) => (
            <div key={group.category} className="mb-4">
              <div className="d-flex justify-content-between align-items-center px-2 mb-2 border-bottom border-secondary border-opacity-25 pb-1">
                <span className="small fw-semibold text-uppercase text-secondary">
                  {group.category}
                </span>
                <span className="small fw-semibold text-white">&#8377;{group.price}</span>
              </div>

              {group.rows.map((row) => (
                <div key={row.rowLabel} className="im-seat-row">
                  <span className="im-seat-row-label">{row.rowLabel}</span>
                  <div className="d-flex flex-nowrap gap-1 gap-sm-2">
                    {row.seats.map((seat, idx) => {
                      const isSelected = selectedSeatIds.includes(seat._id);
                      const isBooked = seat.status === 'booked';
                      const isLockedByOther =
                        seat.status === 'locked' &&
                        (!currentUserId ||
                          String(seat.lockedBy || '') !== String(currentUserId));

                      const disabled = isBooked || isLockedByOther;
                      const categoryClass = seat.category.toLowerCase();
                      const stateClass = isBooked
                        ? 'booked'
                        : isLockedByOther
                        ? 'locked'
                        : isSelected
                        ? 'selected'
                        : '';

                      const aisleMargin =
                        idx === Math.floor(row.seats.length / 2) ? 'ms-3' : '';

                      return (
                        <button
                          key={seat._id}
                          type="button"
                          disabled={disabled}
                          className={`im-seat ${categoryClass} ${stateClass} ${aisleMargin}`}
                          onClick={() => onToggleSeat(seat)}
                          title={`${seat.seatNumber} • ${seat.category} • ₹${seat.price} (${
                            isBooked
                              ? 'Booked'
                              : isLockedByOther
                              ? 'Temporarily Reserved'
                              : 'Available'
                          })`}
                        >
                          {seat.column}
                        </button>
                      );
                    })}
                  </div>
                  <span className="im-seat-row-label">{row.rowLabel}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SeatGrid;
