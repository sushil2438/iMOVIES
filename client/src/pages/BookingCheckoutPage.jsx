import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiClock, FiFilm, FiMapPin } from 'react-icons/fi';
import { bookingService } from '../services/bookingService.js';
import { getErrorMessage } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import PaymentModal from '../components/PaymentModal.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import { formatUtcDate } from '../utils/formatters.js';

const BookingCheckoutPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const data = await bookingService.getById(bookingId);
        const b = data.booking;

        if (b.bookingStatus === 'confirmed') {
          navigate(`/booking-confirmation/${b._id}`, { replace: true });
          return;
        }

        setBooking(b);
        if (b.lockExpiresAt) {
          const diff = Math.max(
            0,
            Math.floor((new Date(b.lockExpiresAt).getTime() - Date.now()) / 1000)
          );
          setSecondsLeft(diff);
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId, navigate]);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleCancelReservation = async () => {
    try {
      await bookingService.cancel(booking._id, 'Cancelled during checkout');
      navigate(`/shows/${booking.show?._id}/seats`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Preparing your checkout..." />;
  }

  if (!booking) {
    return (
      <div className="container py-5">
        <AlertMessage type="danger" message={error || 'Booking not found.'} />
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isCancelled = booking.bookingStatus === 'cancelled' || paymentFailed;
  const isExpired =
    booking.bookingStatus === 'expired' || (!isCancelled && secondsLeft === 0);

  return (
    <div className="container py-5">
      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}

      <div className="row g-4 justify-content-center">
        <div className="col-lg-7">
          <div className="im-surface p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="badge bg-dark border border-secondary">
                Ref: {booking.bookingId}
              </span>
              {isCancelled ? (
                <span className="badge bg-danger">Reservation Cancelled</span>
              ) : !isExpired ? (
                <span className="badge bg-warning text-dark d-inline-flex align-items-center gap-1">
                  <FiClock /> Reservation expires in {mins}:{secs}
                </span>
              ) : (
                <span className="badge bg-danger">Reservation Expired</span>
              )}
            </div>

            <h3 className="text-white fw-bold mb-2 d-flex align-items-center gap-2">
              <FiFilm className="text-danger" /> {booking.movie?.title}
            </h3>
            <p className="text-secondary small mb-3 d-flex align-items-center gap-1">
              <FiMapPin /> {booking.theater?.name}, {booking.theater?.city} &bull;{' '}
              {booking.show?.screenName}
            </p>

            <div className="im-elevated p-3 mb-3 small">
              <div className="row g-2">
                <div className="col-6">
                  <div className="text-secondary">Show Date &amp; Time</div>
                  <div className="text-white fw-semibold">
                    {formatUtcDate(booking.show?.showDate)} &bull; {booking.show?.showTime}
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-secondary">Format</div>
                  <div className="text-white fw-semibold">{booking.show?.format}</div>
                </div>
              </div>
            </div>

            <div className="mb-3">
              <div className="small text-secondary mb-2">Selected Seats</div>
              <div className="d-flex flex-wrap gap-2">
                {booking.seatDetails?.map((s) => (
                  <span key={s.seatNumber} className="badge bg-dark border border-secondary px-3 py-2">
                    {s.seatNumber} &bull; {s.category} (&#8377;{s.price})
                  </span>
                ))}
              </div>
            </div>

            <hr className="border-secondary opacity-25" />

            <div className="d-flex justify-content-between small mb-1">
              <span className="text-secondary">Subtotal</span>
              <span className="text-white">&#8377;{booking.subtotalAmount}</span>
            </div>
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-secondary">Convenience Fee</span>
              <span className="text-white">&#8377;{booking.convenienceFee}</span>
            </div>
            <div className="d-flex justify-content-between fw-bold fs-5 text-white">
              <span>Total Amount</span>
              <span className="text-danger">&#8377;{booking.totalAmount}</span>
            </div>
          </div>

          {!isCancelled && !isExpired && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={handleCancelReservation}
            >
              Release Seats &amp; Go Back
            </button>
          )}
        </div>

        <div className="col-lg-5">
          {isCancelled ? (
            <div className="im-surface p-4 text-center">
              <h5 className="text-danger fw-bold">Reservation Cancelled</h5>
              <p className="text-secondary small">
                Payment was not completed and your locked seats have been released.
              </p>
              <button
                type="button"
                className="btn btn-imovies btn-sm"
                onClick={() => navigate(`/shows/${booking.show?._id}/seats`)}
              >
                Select Seats Again
              </button>
            </div>
          ) : isExpired ? (
            <div className="im-surface p-4 text-center">
              <h5 className="text-danger fw-bold">Reservation Timed Out</h5>
              <p className="text-secondary small">
                Your 10-minute seat lock expired and the seats have been released.
              </p>
              <button
                type="button"
                className="btn btn-imovies btn-sm"
                onClick={() => navigate(`/shows/${booking.show?._id}/seats`)}
              >
                Select Seats Again
              </button>
            </div>
          ) : (
            <PaymentModal
              booking={booking}
              user={user}
              onSuccess={(confirmed) =>
                navigate(`/booking-confirmation/${confirmed._id}`, { replace: true })
              }
              onFailure={(msg) => {
                setError(msg);
                setPaymentFailed(true);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingCheckoutPage;
