import React, { useEffect, useState } from 'react';
import { FiUserCheck, FiUserX, FiBookmark } from 'react-icons/fi';
import { adminService } from '../../services/adminService.js';
import { getErrorMessage } from '../../services/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import AlertMessage from '../../components/AlertMessage.jsx';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserBookings, setSelectedUserBookings] = useState(null);
  const [selectedUserName, setSelectedUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await adminService.getUsers();
      setUsers(res.users || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (userId) => {
    setError('');
    setSuccess('');
    try {
      const res = await adminService.toggleUserStatus(userId);
      setSuccess(res.message);
      await fetchUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleViewHistory = async (user) => {
    setError('');
    try {
      const res = await adminService.getUserBookings(user._id);
      setSelectedUserName(user.fullName);
      setSelectedUserBookings(res.bookings || []);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold text-white mb-1">User Management</h1>
        <p className="text-secondary small mb-0">
          View registered customers, inspect booking activity, and manage account access
        </p>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />}

      {selectedUserBookings && (
        <div className="im-surface p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-white fw-bold mb-0">
              Booking History: {selectedUserName} ({selectedUserBookings.length})
            </h5>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setSelectedUserBookings(null)}
            >
              Close
            </button>
          </div>
          {selectedUserBookings.length === 0 ? (
            <p className="text-secondary small mb-0">This user has not placed any bookings yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table im-table small mb-0">
                <thead>
                  <tr className="text-secondary">
                    <th>Ref ID</th>
                    <th>Movie</th>
                    <th>Theater</th>
                    <th>Seats</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUserBookings.map((b) => (
                    <tr key={b._id}>
                      <td className="text-white">{b.bookingId}</td>
                      <td>{b.movie?.title}</td>
                      <td>{b.theater?.name}</td>
                      <td>{b.seatDetails?.map((s) => s.seatNumber).join(', ')}</td>
                      <td>&#8377;{b.totalAmount}</td>
                      <td className="text-uppercase">{b.bookingStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <LoadingSpinner message="Loading users..." />
      ) : (
        <div className="im-surface p-3">
          <div className="table-responsive">
            <table className="table im-table align-middle mb-0 small">
              <thead>
                <tr className="text-secondary">
                  <th>Name</th>
                  <th>Email &amp; Phone</th>
                  <th>Role</th>
                  <th>Bookings</th>
                  <th>Total Spent</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="fw-semibold text-white">{u.fullName}</td>
                    <td>
                      <div>{u.email}</div>
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                        {u.phone}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge text-uppercase ${
                          u.role === 'admin' ? 'bg-warning text-dark' : 'bg-dark border border-secondary'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>{u.bookingCount}</td>
                    <td>&#8377;{u.totalSpent}</td>
                    <td>
                      <span className={`badge ${u.isActive ? 'bg-success' : 'bg-danger'}`}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-outline-light btn-sm me-2"
                        onClick={() => handleViewHistory(u)}
                        title="View user bookings"
                      >
                        <FiBookmark size={14} />
                      </button>
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            u.isActive ? 'btn-outline-danger' : 'btn-outline-success'
                          }`}
                          onClick={() => handleToggleStatus(u._id)}
                          title={u.isActive ? 'Suspend account' : 'Activate account'}
                        >
                          {u.isActive ? <FiUserX size={14} /> : <FiUserCheck size={14} />}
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

export default AdminUsersPage;
