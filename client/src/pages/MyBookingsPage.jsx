import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiBookmark, FiCalendar, FiMapPin, FiXCircle } from 'react-icons/fi';
import { bookingService } from '../services/bookingService.js';
import { getErrorMessage } from '../services/api.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import { formatUtcDate, getLocalTodayKey, handlePosterError, toDateKey } from '../utils/formatters.js';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBookings = async () => {
    try {
      const data = await bookingService.getMyBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const upcomingBookings = useMemo(() => {
    const todayKey = getLocalTodayKey();
    return bookings.filter(
      (b) =>
        (b.bookingStatus === 'confirmed' || b.bookingStatus === 'pending') &&
        (!b.show?.showDate || toDateKey(b.show.showDate) >= todayKey)
    );
  }, [bookings]);

  const historyBookings = useMemo(() => {
    const upcomingIds = new Set(upcomingBookings.map((b) => b._id));
    return bookings.filter((b) => !upcomingIds.has(b._id));
  }, [bookings, upcomingBookings]);

  const displayed = activeTab === 'upcoming' ? upcomingBookings : historyBookings;

  const handleCancel = async (id) => {
    setError('');
    setSuccess('');
    setActionId(id);
    try {
      const res = await bookingService.cancel(id, 'Cancelled by customer');
      setSuccess(res.message);
      await loadBookings();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId('');
    }
  };

  const statusBadgeClass = (status) => {
    if (status === 'confirmed') return 'bg-success';
    if (status === 'pending') return 'bg-warning text-dark';
    if (status === 'cancelled') return 'bg-danger';
    return 'bg-secondary';
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading your bookings..." />;
  }

  return (
    <div className="container py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold text-white mb-1 d-flex align-items-center gap-2">
            <FiBookmark className="text-danger" /> My Bookings
          </h1>
          <p className="text-secondary small mb-0">
            Track upcoming show tickets, view booking references, or cancel eligible bookings
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className={`im-pill-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Upcoming ({upcomingBookings.length})
          </button>
          <button
            type="button"
            className={`im-pill-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            History ({historyBookings.length})
          </button>
        </div>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />}

      {displayed.length === 0 ? (
        <div className="im-surface p-5 text-center">
          <p className="text-secondary mb-3">
            {activeTab === 'upcoming'
              ? 'You have no upcoming movie tickets right now.'
              : 'Your past or cancelled booking history is empty.'}
          </p>
          <Link to="/movies" className="btn btn-imovies btn-sm px-4">
            Explore Movies
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {displayed.map((booking) => (
            <div key={booking._id} className="im-surface p-4">
              <div className="row g-3 align-items-center">
                <div className="col-md-2 col-4">
                  <img
                    src={booking.movie?.posterUrl}
                    alt={booking.movie?.title}
                    className="img-fluid rounded"
                    style={{ maxHeight: '140px', width: '100%', objectFit: 'cover' }}
                    onError={handlePosterError}
                  />
                </div>

                <div className="col-md-7 col-8">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <span className="badge bg-dark border border-secondary text-white">
                      {booking.bookingId}
                    </span>
                    <span className={`badge text-uppercase ${statusBadgeClass(booking.bookingStatus)}`}>
                      {booking.bookingStatus}
                    </span>
                    <span className="badge bg-dark border border-secondary text-secondary text-capitalize">
                      Payment: {booking.paymentStatus}
                    </span>
                  </div>

                  <h5 className="text-white fw-bold mb-1">{booking.movie?.title}</h5>
                  <div className="small text-secondary mb-1 d-flex align-items-center gap-1">
                    <FiMapPin size={13} /> {booking.theater?.name}, {booking.theater?.city} &bull;{' '}
                    {booking.show?.screenName}
                  </div>
                  <div className="small text-secondary mb-2 d-flex align-items-center gap-1">
                    <FiCalendar size={13} />{' '}
                    {booking.show?.showDate ? formatUtcDate(booking.show.showDate) : '-'} at{' '}
                    {booking.show?.showTime}
                  </div>

                  <div className="d-flex flex-wrap gap-1">
                    {booking.seatDetails?.map((s) => (
                      <span key={s.seatNumber} className="badge bg-dark border border-secondary fw-normal">
                        {s.seatNumber}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="col-md-3 text-md-end">
                  <div className="small text-secondary">Total Amount</div>
                  <div className="fs-4 fw-bold text-white mb-3">&#8377;{booking.totalAmount}</div>

                  <div className="d-flex flex-md-column gap-2">
                    {booking.bookingStatus === 'pending' && (
                      <Link
                        to={`/checkout/${booking._id}`}
                        className="btn btn-imovies btn-sm"
                      >
                        Complete Payment
                      </Link>
                    )}

                    {booking.bookingStatus === 'confirmed' && (
                      <Link
                        to={`/booking-confirmation/${booking._id}`}
                        className="btn btn-outline-light btn-sm"
                      >
                        View E-Ticket
                      </Link>
                    )}

                    {(booking.bookingStatus === 'confirmed' ||
                      booking.bookingStatus === 'pending') && (
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm d-inline-flex align-items-center justify-content-center gap-1"
                        disabled={actionId === booking._id}
                        onClick={() => handleCancel(booking._id)}
                      >
                        <FiXCircle size={14} />
                        {actionId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
