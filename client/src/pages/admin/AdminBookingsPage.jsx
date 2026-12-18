import React, { useEffect, useState } from 'react';
import { FiSearch, FiXCircle } from 'react-icons/fi';
import { adminService } from '../../services/adminService.js';
import { bookingService } from '../../services/bookingService.js';
import { getErrorMessage } from '../../services/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import AlertMessage from '../../components/AlertMessage.jsx';
import { formatUtcDate } from '../../utils/formatters.js';

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await adminService.getBookings({ status, search: search || undefined });
      setBookings(res.bookings || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBookings();
  };

  const handleCancelBooking = async (id, bookingRef) => {
    if (!window.confirm(`Cancel booking ${bookingRef} and release its seats?`)) return;
    setError('');
    setSuccess('');
    try {
      const res = await bookingService.cancel(id, 'Cancelled by administrator');
      setSuccess(res.message);
      await fetchBookings();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold text-white mb-1">Booking Management</h1>
        <p className="text-secondary small mb-0">
          Monitor ticket bookings, payment statuses, and process administrative cancellations
        </p>
      </div>

      <div className="im-surface p-3 mb-4">
        <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
          <div className="col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-dark border-secondary text-secondary">
                <FiSearch />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search Booking ID, user, email, or movie..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-imovies btn-sm w-100">
              Filter
            </button>
          </div>
        </form>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />}

      {loading ? (
        <LoadingSpinner message="Loading bookings..." />
      ) : (
        <div className="im-surface p-3">
          <div className="table-responsive">
            <table className="table im-table align-middle mb-0 small">
              <thead>
                <tr className="text-secondary">
                  <th>Ref ID</th>
                  <th>Customer</th>
                  <th>Movie &amp; Show</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Booking</th>
                  <th>Payment</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="fw-semibold text-white">{b.bookingId}</td>
                    <td>
                      <div>{b.user?.fullName}</div>
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                        {b.user?.email}
                      </div>
                    </td>
                    <td>
                      <div className="text-white">{b.movie?.title}</div>
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                        {b.theater?.name} &bull;{' '}
                        {b.show?.showDate ? formatUtcDate(b.show.showDate) : '-'} {b.show?.showTime}
                      </div>
                    </td>
                    <td>{b.seatDetails?.map((s) => s.seatNumber).join(', ')}</td>
                    <td className="fw-semibold">&#8377;{b.totalAmount}</td>
                    <td>
                      <span
                        className={`badge text-uppercase ${
                          b.bookingStatus === 'confirmed'
                            ? 'bg-success'
                            : b.bookingStatus === 'pending'
                            ? 'bg-warning text-dark'
                            : 'bg-danger'
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="text-capitalize">{b.paymentStatus}</td>
                    <td className="text-end">
                      {(b.bookingStatus === 'confirmed' || b.bookingStatus === 'pending') && (
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleCancelBooking(b._id, b.bookingId)}
                          title="Cancel booking"
                        >
                          <FiXCircle size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookingsPage;
