import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheckCircle, FiPrinter, FiCalendar, FiMapPin } from 'react-icons/fi';
import { bookingService } from '../services/bookingService.js';
import { getErrorMessage } from '../services/api.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import { formatUtcDate } from '../utils/formatters.js';

const BookingConfirmationPage = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBooking = async () => {
      try {
        const data = await bookingService.getById(bookingId);
        setBooking(data.booking);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadBooking();
  }, [bookingId]);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading your e-ticket..." />;
  }

  if (error || !booking) {
    return (
      <div className="container py-5">
        <AlertMessage type="danger" message={error || 'Ticket not found.'} />
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="im-surface p-4 p-md-5 text-center border-success border-opacity-50">
            <FiCheckCircle size={48} className="text-success mb-3" />
            <h1 className="h3 fw-bold text-white mb-1">Booking Confirmed!</h1>
            <p className="text-secondary small mb-4">
              Your seats are reserved. Show your Booking ID at the cinema entrance.
            </p>

            <div className="im-elevated p-4 text-start mb-4">
              <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom border-secondary border-opacity-25">
                <div>
                  <div className="small text-secondary">Booking ID</div>
                  <div className="fw-bold text-danger fs-5">{booking.bookingId}</div>
                </div>
                <span className="badge bg-success text-uppercase px-3 py-2">
                  {booking.bookingStatus}
                </span>
              </div>

              <div className="row g-3 small">
                <div className="col-sm-8">
                  <div className="text-secondary">Movie</div>
                  <div className="fw-bold text-white fs-6">{booking.movie?.title}</div>
                  <div className="text-secondary mt-1 d-flex align-items-center gap-1">
                    <FiMapPin size={12} /> {booking.theater?.name}, {booking.theater?.city} (
                    {booking.show?.screenName})
                  </div>
                </div>
                <div className="col-sm-4">
                  <div className="text-secondary">Showtime</div>
                  <div className="fw-semibold text-white d-flex align-items-center gap-1">
                    <FiCalendar size={12} /> {formatUtcDate(booking.show?.showDate)}
                  </div>
                  <div className="fw-bold text-white">{booking.show?.showTime}</div>
                </div>

                <div className="col-12">
                  <div className="text-secondary mb-1">Seats</div>
                  <div className="d-flex flex-wrap gap-2">
                    {booking.seatDetails?.map((s) => (
                      <span key={s.seatNumber} className="badge bg-dark border border-secondary px-3 py-2">
                        {s.seatNumber} ({s.category})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="col-6">
                  <div className="text-secondary">Total Paid</div>
                  <div className="fw-bold text-white fs-5">&#8377;{booking.totalAmount}</div>
                </div>
                <div className="col-6">
                  <div className="text-secondary">Payment Mode</div>
                  <div className="text-white text-capitalize">
                    {booking.payment?.provider || 'Verified'} ({booking.paymentStatus})
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap justify-content-center gap-3">
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => window.print()}
              >
                <FiPrinter className="me-2" /> Print Ticket
              </button>
              <Link to="/my-bookings" className="btn btn-imovies">
                View All My Bookings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;
