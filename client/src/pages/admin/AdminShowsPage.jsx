import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import { showService } from '../../services/showService.js';
import { movieService } from '../../services/movieService.js';
import { theaterService } from '../../services/theaterService.js';
import { getErrorMessage } from '../../services/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import AlertMessage from '../../components/AlertMessage.jsx';
import { formatUtcDate, getLocalTodayKey, toDateKey } from '../../utils/formatters.js';

const AdminShowsPage = () => {
  const [shows, setShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [movieId, setMovieId] = useState('');
  const [theaterId, setTheaterId] = useState('');
  const [screenName, setScreenName] = useState('');
  const [showDate, setShowDate] = useState(getLocalTodayKey());
  const [showTime, setShowTime] = useState('06:30 PM');
  const [format, setFormat] = useState('2D');
  const [status, setStatus] = useState('scheduled');
  const [regularPrice, setRegularPrice] = useState(220);
  const [premiumPrice, setPremiumPrice] = useState(340);
  const [reclinerPrice, setReclinerPrice] = useState(560);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [showsRes, moviesRes, theatersRes] = await Promise.all([
        showService.getAll({ status: 'all' }),
        movieService.getAll({ status: 'all' }),
        theaterService.getAll(),
      ]);
      setShows(showsRes.shows || []);
      const mvList = moviesRes.movies || [];
      const thList = theatersRes.theaters || [];
      setMovies(mvList);
      setTheaters(thList);

      setMovieId((prev) => prev || mvList[0]?._id || '');
      setTheaterId((prev) => {
        const chosen = prev || thList[0]?._id || '';
        const th = thList.find((t) => t._id === chosen);
        setScreenName((prevScreen) => prevScreen || th?.screens?.[0]?.name || '');
        return chosen;
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const selectedTheater = useMemo(
    () => theaters.find((t) => t._id === theaterId),
    [theaters, theaterId]
  );

  const handleTheaterChange = (newId) => {
    setTheaterId(newId);
    const th = theaters.find((t) => t._id === newId);
    setScreenName(th?.screens?.[0]?.name || '');
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setShowDate(getLocalTodayKey());
    setShowTime('06:30 PM');
    setFormat('2D');
    setStatus('scheduled');
    setRegularPrice(220);
    setPremiumPrice(340);
    setReclinerPrice(560);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleOpenEdit = (show) => {
    setEditingId(show._id);
    setMovieId(show.movie?._id || '');
    setTheaterId(show.theater?._id || '');
    setScreenName(show.screenName || '');
    setShowDate(toDateKey(show.showDate) || getLocalTodayKey());
    setShowTime(show.showTime || '06:30 PM');
    setFormat(show.format || '2D');
    setStatus(show.status || 'scheduled');
    setRegularPrice(show.pricing?.regular ?? 220);
    setPremiumPrice(show.pricing?.premium ?? 340);
    setReclinerPrice(show.pricing?.recliner ?? 560);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleSubmitShow = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const pricingPayload = {
        regular: Number(regularPrice),
        premium: Number(premiumPrice),
        recliner: Number(reclinerPrice),
      };

      if (editingId) {
        const res = await showService.update(editingId, {
          showDate,
          showTime,
          format,
          status,
          pricing: pricingPayload,
        });
        setSuccess(res.message);
      } else {
        const res = await showService.create({
          movie: movieId,
          theater: theaterId,
          screenName,
          showDate,
          showTime,
          format,
          pricing: pricingPayload,
        });
        setSuccess(res.message);
      }
      setShowForm(false);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteShow = async (id) => {
    if (!window.confirm('Delete this show and its seat inventory?')) return;
    setError('');
    setSuccess('');
    try {
      const res = await showService.remove(id);
      setSuccess(res.message);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold text-white mb-1">Show Management</h1>
          <p className="text-secondary small mb-0">
            Schedule movie showtimes, assign screens, and manage seat category pricing
          </p>
        </div>
        <button type="button" className="btn btn-imovies btn-sm px-3" onClick={handleOpenAdd}>
          <FiPlus className="me-1" /> Create Show
        </button>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />}

      {showForm && (
        <div className="im-surface p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-white fw-bold mb-0">
              {editingId ? 'Edit Scheduled Show' : 'Schedule New Show'}
            </h5>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setShowForm(false)}
            >
              <FiX />
            </button>
          </div>

          <form onSubmit={handleSubmitShow}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small text-secondary">Movie</label>
                <select
                  className="form-select"
                  required
                  disabled={Boolean(editingId)}
                  value={movieId}
                  onChange={(e) => setMovieId(e.target.value)}
                >
                  {movies.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.title} ({m.language})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label small text-secondary">Theater</label>
                <select
                  className="form-select"
                  required
                  disabled={Boolean(editingId)}
                  value={theaterId}
                  onChange={(e) => handleTheaterChange(e.target.value)}
                >
                  {theaters.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label small text-secondary">Screen</label>
                <select
                  className="form-select"
                  required
                  disabled={Boolean(editingId)}
                  value={screenName}
                  onChange={(e) => setScreenName(e.target.value)}
                >
                  {selectedTheater?.screens?.map((scr) => (
                    <option key={scr._id || scr.name} value={scr.name}>
                      {scr.name} ({scr.totalSeats} seats)
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label small text-secondary">Show Date</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={showDate}
                  onChange={(e) => setShowDate(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label small text-secondary">Show Time</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="06:30 PM"
                  value={showTime}
                  onChange={(e) => setShowTime(e.target.value)}
                />
              </div>

              <div className="col-md-2">
                <label className="form-label small text-secondary">Format</label>
                <select
                  className="form-select"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                >
                  <option value="2D">2D</option>
                  <option value="3D">3D</option>
                  <option value="IMAX 2D">IMAX 2D</option>
                  <option value="IMAX 3D">IMAX 3D</option>
                  <option value="4DX">4DX</option>
                </select>
              </div>

              {editingId && (
                <div className="col-md-4">
                  <label className="form-label small text-secondary">Show Status</label>
                  <select
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              )}

              <div className="col-md-4">
                <div className="row g-2">
                  <div className="col-4">
                    <label className="form-label small text-secondary">Regular ₹</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      required
                      value={regularPrice}
                      onChange={(e) => setRegularPrice(e.target.value)}
                    />
                  </div>
                  <div className="col-4">
                    <label className="form-label small text-secondary">Premium ₹</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      required
                      value={premiumPrice}
                      onChange={(e) => setPremiumPrice(e.target.value)}
                    />
                  </div>
                  <div className="col-4">
                    <label className="form-label small text-secondary">Recliner ₹</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      required
                      value={reclinerPrice}
                      onChange={(e) => setReclinerPrice(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 d-flex gap-2">
              <button type="submit" className="btn btn-imovies px-4" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                  ? 'Update Show'
                  : 'Create Show & Generate Seats'}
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
        <LoadingSpinner message="Loading scheduled shows..." />
      ) : (
        <div className="im-surface p-3">
          <div className="table-responsive">
            <table className="table im-table align-middle mb-0 small">
              <thead>
                <tr className="text-secondary">
                  <th>Movie</th>
                  <th>Theater &amp; Screen</th>
                  <th>Date &amp; Time</th>
                  <th>Pricing (R / P / Rec)</th>
                  <th>Availability</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shows.map((s) => (
                  <tr key={s._id}>
                    <td className="fw-semibold text-white">
                      {s.movie?.title}
                      <span className="badge bg-dark border border-secondary ms-2">{s.format}</span>
                    </td>
                    <td>
                      <div>{s.theater?.name}</div>
                      <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                        {s.screenName} &bull; {s.theater?.city}
                      </div>
                    </td>
                    <td>
                      <div>{formatUtcDate(s.showDate)}</div>
                      <div className="text-secondary">{s.showTime}</div>
                    </td>
                    <td>
                      &#8377;{s.pricing?.regular} / &#8377;{s.pricing?.premium} / &#8377;
                      {s.pricing?.recliner}
                    </td>
                    <td>
                      <span className="badge bg-dark border border-secondary">
                        {s.availableSeats ?? s.totalSeats} / {s.totalSeats} seats
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge text-uppercase ${
                          s.status === 'scheduled'
                            ? 'bg-success'
                            : s.status === 'cancelled'
                            ? 'bg-danger'
                            : 'bg-secondary'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-outline-light btn-sm me-2"
                        onClick={() => handleOpenEdit(s)}
                        title="Edit show"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDeleteShow(s._id)}
                        title="Delete show"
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

export default AdminShowsPage;
