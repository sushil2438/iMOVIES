import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import { movieService } from '../../services/movieService.js';
import { getErrorMessage } from '../../services/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import AlertMessage from '../../components/AlertMessage.jsx';
import { handlePosterError } from '../../utils/formatters.js';

const emptyMovie = {
  title: '',
  description: '',
  genre: 'Action, Drama',
  language: 'English',
  duration: 130,
  cast: '',
  director: '',
  releaseDate: '',
  posterUrl: '',
  bannerUrl: '',
  trailerUrl: '',
  rating: 8.0,
  certificate: 'UA',
  status: 'now_showing',
  isFeatured: false,
  isTrending: false,
};

const AdminMoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [formData, setFormData] = useState(emptyMovie);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchMovies = async () => {
    try {
      const data = await movieService.getAll({ status: 'all' });
      setMovies(data.movies || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData(emptyMovie);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleOpenEdit = (movie) => {
    setEditingId(movie._id);
    setFormData({
      title: movie.title || '',
      description: movie.description || '',
      genre: Array.isArray(movie.genre) ? movie.genre.join(', ') : '',
      language: movie.language || 'English',
      duration: movie.duration || 120,
      cast: Array.isArray(movie.cast) ? movie.cast.join(', ') : '',
      director: movie.director || '',
      releaseDate: movie.releaseDate ? movie.releaseDate.split('T')[0] : '',
      posterUrl: movie.posterUrl || '',
      bannerUrl: movie.bannerUrl || '',
      trailerUrl: movie.trailerUrl || '',
      rating: movie.rating ?? 8.0,
      certificate: movie.certificate || 'UA',
      status: movie.status || 'now_showing',
      isFeatured: Boolean(movie.isFeatured),
      isTrending: Boolean(movie.isTrending),
    });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...formData,
        duration: Number(formData.duration),
        rating: Number(formData.rating),
      };

      if (editingId) {
        const res = await movieService.update(editingId, payload);
        setSuccess(res.message);
      } else {
        const res = await movieService.create(payload);
        setSuccess(res.message);
      }
      setShowForm(false);
      await fetchMovies();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}" and its associated shows?`)) return;
    setError('');
    setSuccess('');
    try {
      const res = await movieService.remove(id);
      setSuccess(res.message);
      await fetchMovies();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold text-white mb-1">Movie Management</h1>
          <p className="text-secondary small mb-0">Add, edit, and manage catalog movies</p>
        </div>
        <button type="button" className="btn btn-imovies btn-sm px-3" onClick={handleOpenAdd}>
          <FiPlus className="me-1" /> Add Movie
        </button>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />}

      {showForm && (
        <div className="im-surface p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-white fw-bold mb-0">
              {editingId ? 'Edit Movie' : 'Add New Movie'}
            </h5>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setShowForm(false)}
            >
              <FiX />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small text-secondary">Title</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label small text-secondary">Language</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label small text-secondary">Duration (mins)</label>
                <input
                  type="number"
                  className="form-control"
                  required
                  min={15}
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-secondary">Genre (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="Action, Sci-Fi, Thriller"
                  value={formData.genre}
                  onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-secondary">Cast (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Actor 1, Actor 2"
                  value={formData.cast}
                  onChange={(e) => setFormData({ ...formData, cast: e.target.value })}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small text-secondary">Director</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formData.director}
                  onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small text-secondary">Release Date</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={formData.releaseDate}
                  onChange={(e) => setFormData({ ...formData, releaseDate: e.target.value })}
                />
              </div>

              <div className="col-md-2">
                <label className="form-label small text-secondary">Rating (0-10)</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={10}
                  className="form-control"
                  value={formData.rating}
                  onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                />
              </div>

              <div className="col-md-2">
                <label className="form-label small text-secondary">Status</label>
                <select
                  className="form-select"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="now_showing">Now Showing</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label small text-secondary">Poster URL</label>
                <input
                  type="url"
                  className="form-control"
                  required
                  value={formData.posterUrl}
                  onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small text-secondary">Banner URL (optional)</label>
                <input
                  type="url"
                  className="form-control"
                  value={formData.bannerUrl}
                  onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small text-secondary">Trailer URL (optional)</label>
                <input
                  type="url"
                  className="form-control"
                  value={formData.trailerUrl}
                  onChange={(e) => setFormData({ ...formData, trailerUrl: e.target.value })}
                />
              </div>

              <div className="col-12">
                <label className="form-label small text-secondary">Description</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="col-12 d-flex gap-4">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="isFeatured"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  />
                  <label className="form-check-label small" htmlFor="isFeatured">
                    Featured in Hero Banner
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="isTrending"
                    checked={formData.isTrending}
                    onChange={(e) => setFormData({ ...formData, isTrending: e.target.checked })}
                  />
                  <label className="form-check-label small" htmlFor="isTrending">
                    Trending Movie
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4 d-flex gap-2">
              <button type="submit" className="btn btn-imovies px-4" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Movie' : 'Save Movie'}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <LoadingSpinner message="Loading movies..." />
      ) : (
        <div className="im-surface p-3">
          <div className="table-responsive">
            <table className="table im-table align-middle mb-0 small">
              <thead>
                <tr className="text-secondary">
                  <th>Movie</th>
                  <th>Language</th>
                  <th>Genre</th>
                  <th>Duration</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((m) => (
                  <tr key={m._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={m.posterUrl}
                          alt={m.title}
                          className="rounded"
                          style={{ width: '36px', height: '52px', objectFit: 'cover' }}
                          onError={handlePosterError}
                        />
                        <div>
                          <div className="fw-semibold text-white">{m.title}</div>
                          <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                            {m.director}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{m.language}</td>
                    <td>{m.genre?.join(', ')}</td>
                    <td>{m.duration} min</td>
                    <td>{Number(m.rating || 0).toFixed(1)}</td>
                    <td>
                      <span
                        className={`badge text-uppercase ${
                          m.status === 'now_showing'
                            ? 'bg-success'
                            : m.status === 'upcoming'
                            ? 'bg-warning text-dark'
                            : 'bg-secondary'
                        }`}
                      >
                        {m.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-outline-light btn-sm me-2"
                        onClick={() => handleOpenEdit(m)}
                        title="Edit"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDelete(m._id, m.title)}
                        title="Delete"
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

export default AdminMoviesPage;
