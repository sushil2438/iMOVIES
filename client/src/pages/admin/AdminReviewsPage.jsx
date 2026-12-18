import React, { useEffect, useState } from 'react';
import { FaStar } from 'react-icons/fa';
import { FiEye, FiEyeOff, FiTrash2 } from 'react-icons/fi';
import { adminService } from '../../services/adminService.js';
import { reviewService } from '../../services/reviewService.js';
import { getErrorMessage } from '../../services/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import AlertMessage from '../../components/AlertMessage.jsx';

const AdminReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchReviews = async () => {
    try {
      const res = await adminService.getReviews();
      setReviews(res.reviews || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleToggleApproval = async (id) => {
    setError('');
    setSuccess('');
    try {
      const res = await adminService.moderateReview(id);
      setSuccess(res.message);
      await fetchReviews();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this review?')) return;
    setError('');
    setSuccess('');
    try {
      const res = await reviewService.remove(id);
      setSuccess(res.message);
      await fetchReviews();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold text-white mb-1">Reviews Moderation</h1>
        <p className="text-secondary small mb-0">
          Inspect audience reviews and hide or remove inappropriate submissions
        </p>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />}

      {loading ? (
        <LoadingSpinner message="Loading reviews..." />
      ) : reviews.length === 0 ? (
        <div className="im-surface p-4 text-center text-secondary">No customer reviews submitted yet.</div>
      ) : (
        <div className="im-surface p-3">
          <div className="table-responsive">
            <table className="table im-table align-middle mb-0 small">
              <thead>
                <tr className="text-secondary">
                  <th>Movie</th>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Visibility</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r._id}>
                    <td className="fw-semibold text-white">{r.movie?.title || '-'}</td>
                    <td>{r.user?.fullName || '-'}</td>
                    <td>
                      <span className="d-inline-flex align-items-center gap-1">
                        <FaStar color="#f5c518" size={12} /> {r.rating}/5
                      </span>
                    </td>
                    <td style={{ maxWidth: '340px' }}>{r.comment}</td>
                    <td>
                      <span className={`badge ${r.isApproved ? 'bg-success' : 'bg-secondary'}`}>
                        {r.isApproved ? 'Visible' : 'Hidden'}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-outline-light btn-sm me-2"
                        onClick={() => handleToggleApproval(r._id)}
                        title={r.isApproved ? 'Hide review' : 'Approve review'}
                      >
                        {r.isApproved ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDelete(r._id)}
                        title="Delete review"
                      >
                        <FiTrash2 size={14} />
                      </button>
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

export default AdminReviewsPage;
