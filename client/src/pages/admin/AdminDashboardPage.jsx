import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiFilm, FiBookmark, FiDollarSign } from 'react-icons/fi';
import { adminService } from '../../services/adminService.js';
import { getErrorMessage } from '../../services/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import AlertMessage from '../../components/AlertMessage.jsx';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await adminService.getDashboard();
        setStats(res.stats);
        setRecentBookings(res.recentBookings || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading dashboard metrics..." />;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold text-white mb-1">Dashboard Overview</h1>
          <p className="text-secondary small mb-0">Real-time platform metrics and recent activity</p>
        </div>
        <Link to="/admin/shows" className="btn btn-imovies btn-sm px-3">
          + Schedule Show
        </Link>
      </div>

      {error && <AlertMessage type="danger" message={error} />}

      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-xl-3">
            <div className="im-surface p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-secondary small">Total Users</span>
                <FiUsers className="text-info" size={20} />
              </div>
              <div className="h3 fw-bold text-white mb-0">{stats.totalUsers}</div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="im-surface p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-secondary small">Total Movies</span>
                <FiFilm className="text-warning" size={20} />
              </div>
              <div className="h3 fw-bold text-white mb-0">{stats.totalMovies}</div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="im-surface p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-secondary small">Total Bookings</span>
                <FiBookmark className="text-danger" size={20} />
              </div>
              <div className="h3 fw-bold text-white mb-0">{stats.totalBookings}</div>
              <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                {stats.confirmedBookings} confirmed
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="im-surface p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-secondary small">Total Revenue</span>
                <FiDollarSign className="text-success" size={20} />
              </div>
              <div className="h3 fw-bold text-white mb-0">
                &#8377;{stats.totalRevenue?.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="im-surface p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="text-white fw-bold mb-0">Recent Bookings</h5>
          <Link to="/admin/bookings" className="text-danger small">
            View All Bookings
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="text-secondary small mb-0">No bookings recorded yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table im-table align-middle mb-0 small">
              <thead>
                <tr className="text-secondary">
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Movie</th>
                  <th>Theater</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="fw-semibold text-white">{b.bookingId}</td>
                    <td>{b.user?.fullName || '-'}</td>
                    <td>{b.movie?.title || '-'}</td>
                    <td>{b.theater?.name || '-'}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
