import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi';
import { showService } from '../services/showService.js';
import { bookingService } from '../services/bookingService.js';
import { getErrorMessage } from '../services/api.js';
import { createShowSocket } from '../services/socket.js';
import { useAuth } from '../hooks/useAuth.js';
import SeatGrid from '../components/SeatGrid.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import { formatUtcDate } from '../utils/formatters.js';

const SeatSelectionPage = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchShowSeats = useCallback(async () => {
    try {
      const data = await showService.getById(showId);
      setShow(data.show);
      const latestSeats = data.seats || [];
      setSeats(latestSeats);

      setSelectedIds((prev) =>
        prev.filter((id) => {
          const seat = latestSeats.find((s) => s._id === id);
          if (!seat) return false;
          if (seat.status === 'booked') return false;
          if (
            seat.status === 'locked' &&
            (!user?._id || String(seat.lockedBy || '') !== String(user._id))
          ) {
            return false;
          }
          return true;
        })
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [showId, user?._id]);

  useEffect(() => {
    fetchShowSeats();
  }, [fetchShowSeats]);

  useEffect(() => {
    const socket = createShowSocket();
    socket.emit('joinShow', showId);

    socket.on('seatsUpdated', (payload) => {
      if (!payload || payload.showId === showId) {
        fetchShowSeats();
      }
    });

    return () => {
      socket.emit('leaveShow', showId);
      socket.disconnect();
    };
  }, [showId, fetchShowSeats]);

  const handleToggleSeat = (seat) => {
    if (show?.status !== 'scheduled') {
      setError('This show is not open for booking.');
      return;
    }
    setError('');
    setSelectedIds((prev) => {
      if (prev.includes(seat._id)) {
        return prev.filter((id) => id !== seat._id);
      }
      if (prev.length >= 10) {
        setError('You can select a maximum of 10 seats per booking.');
        return prev;
      }
      return [...prev, seat._id];
    });
  };

  const selectedSeats = useMemo(
    () =>
      seats
        .filter((s) => selectedIds.includes(s._id))
        .sort((a, b) =>
          a.seatNumber.localeCompare(b.seatNumber, undefined, { numeric: true })
        ),
    [seats, selectedIds]
  );

  const subtotal = useMemo(
    () => selectedSeats.reduce((sum, s) => sum + s.price, 0),
    [selectedSeats]
  );
  const convenienceFee = Math.round(subtotal * 0.05);
  const totalAmount = subtotal + convenienceFee;

  const handleProceedToCheckout = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/shows/${showId}/seats` } } });
      return;
    }

    if (selectedIds.length === 0) {
      setError('Please select at least one seat to continue.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const data = await bookingService.create({
        showId,
        seatIds: selectedIds,
      });
      navigate(`/checkout/${data.booking._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      fetchShowSeats();
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading cinema seat map..." />;
  }

  if (!show) {
    return (
      <div className="container py-5">
        <AlertMessage type="danger" message={error || 'Show not found.'} />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
          onClick={() => navigate(`/movies/${show.movie?._id}`)}
        >
          <FiArrowLeft /> Back to Movie
        </button>

        <div className="text-md-end">
          <h1 className="h5 fw-bold text-white mb-1">
            {show.movie?.title} ({show.format})
          </h1>
          <div className="small text-secondary d-flex flex-wrap gap-3 justify-content-md-end">
            <span className="d-inline-flex align-items-center gap-1">
              <FiMapPin /> {show.theater?.name} &bull; {show.screenName}
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <FiCalendar /> {formatUtcDate(show.showDate)} at {show.showTime}
            </span>
          </div>
        </div>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}

      <div className="row g-4">
        <div className="col-lg-8">
          <SeatGrid
            seats={seats}
            selectedSeatIds={selectedIds}
            currentUserId={user?._id}
            onToggleSeat={handleToggleSeat}
          />
        </div>

        <div className="col-lg-4">
          <div className="im-surface p-4 sticky-top" style={{ top: '84px' }}>
            <h5 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
              <FiUsers className="text-danger" /> Booking Summary
            </h5>

            {selectedSeats.length === 0 ? (
              <p className="text-secondary small mb-0">
                Tap available seats from the layout to calculate your ticket total.
              </p>
            ) : (
              <>
                <div className="mb-3">
                  <div className="small text-secondary mb-2">
                    Selected Seats ({selectedSeats.length})
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {selectedSeats.map((s) => (
                      <span
                        key={s._id}
                        className="badge bg-danger bg-opacity-25 border border-danger text-white px-2 py-1"
                      >
                        {s.seatNumber} ({s.category})
                      </span>
                    ))}
                  </div>
                </div>

                <hr className="border-secondary opacity-25" />

                <div className="d-flex justify-content-between small mb-2">
                  <span className="text-secondary">Tickets Subtotal</span>
                  <span className="text-white">&#8377;{subtotal}</span>
                </div>
                <div className="d-flex justify-content-between small mb-2">
                  <span className="text-secondary">Convenience Fee (5%)</span>
                  <span className="text-white">&#8377;{convenienceFee}</span>
                </div>
                <div className="d-flex justify-content-between fw-bold fs-5 text-white pt-2 border-top border-secondary border-opacity-25 mb-4">
                  <span>Total Payable</span>
                  <span className="text-danger">&#8377;{totalAmount}</span>
                </div>

                <button
                  type="button"
                  className="btn btn-imovies w-100 py-2"
                  disabled={submitting}
                  onClick={handleProceedToCheckout}
                >
                  {submitting
                    ? 'Reserving Seats...'
                    : isAuthenticated
                    ? `Proceed to Payment (₹${totalAmount})`
                    : 'Sign In to Book Seats'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelectionPage;
