import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import { theaterService } from '../../services/theaterService.js';
import { getErrorMessage } from '../../services/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import AlertMessage from '../../components/AlertMessage.jsx';

const emptyScreen = { name: 'Screen 1', rows: 8, seatsPerRow: 12, soundSystem: 'Dolby Atmos', screenType: '2D Laser' };

const AdminTheatersPage = () => {
  const [theaters, setTheaters] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [facilities, setFacilities] = useState('M-Ticket, Dolby Atmos, Parking');
  const [screens, setScreens] = useState([{ ...emptyScreen }]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchTheaters = async () => {
    try {
      const res = await theaterService.getAll();
      setTheaters(res.theaters || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTheaters();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setCity('');
    setAddress('');
    setFacilities('M-Ticket, Dolby Atmos, Parking');
    setScreens([{ ...emptyScreen }]);
    setShowForm(true);
  };

  const openEdit = (t) => {
    setEditingId(t._id);
    setName(t.name);
    setCity(t.city);
    setAddress(t.address);
    setFacilities((t.facilities || []).join(', '));
    setScreens(
      t.screens?.length
        ? t.screens.map((s) => ({
            name: s.name,
            rows: s.rows,
            seatsPerRow: s.seatsPerRow,
            soundSystem: s.soundSystem || 'Dolby Atmos',
            screenType: s.screenType || '2D Laser',
          }))
        : [{ ...emptyScreen }]
    );
    setShowForm(true);
  };

  const updateScreenField = (idx, field, val) => {
    setScreens((prev) =>
      prev.map((scr, i) => (i === idx ? { ...scr, [field]: val } : scr))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      name,
      city,
      address,
      facilities,
      screens: screens.map((s) => ({
        ...s,
        rows: Number(s.rows),
        seatsPerRow: Number(s.seatsPerRow),
      })),
    };

    try {
      if (editingId) {
        const res = await theaterService.update(editingId, payload);
        setSuccess(res.message);
      } else {
        const res = await theaterService.create(payload);
        setSuccess(res.message);
      }
      setShowForm(false);
      await fetchTheaters();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, theaterName) => {
    if (!window.confirm(`Delete "${theaterName}" and all its shows?`)) return;
    setError('');
    setSuccess('');
    try {
      const res = await theaterService.remove(id);
      setSuccess(res.message);
      await fetchTheaters();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold text-white mb-1">Theater &amp; Screen Management</h1>
          <p className="text-secondary small mb-0">Manage cinema locations, facilities, and auditorium screens</p>
        </div>
        <button type="button" className="btn btn-imovies btn-sm px-3" onClick={openAdd}>
          <FiPlus className="me-1" /> Add Theater
        </button>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />}

      {showForm && (
        <div className="im-surface p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-white fw-bold mb-0">
              {editingId ? 'Edit Theater' : 'Add New Theater'}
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
            <div className="row g-3 mb-4">
              <div className="col-md-5">
                <label className="form-label small text-secondary">Theater Name</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small text-secondary">City</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small text-secondary">Facilities (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  value={facilities}
                  onChange={(e) => setFacilities(e.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label small text-secondary">Full Address</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="text-white fw-semibold mb-0">Auditorium Screens</h6>
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={() =>
                  setScreens((prev) => [
                    ...prev,
                    { ...emptyScreen, name: `Screen ${prev.length + 1}` },
                  ])
                }
              >
                + Add Screen
              </button>
            </div>

            {screens.map((scr, idx) => (
              <div key={idx} className="im-elevated p-3 mb-2">
                <div className="row g-2 align-items-end">
                  <div className="col-md-3">
                    <label className="form-label small text-secondary">Screen Name</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      required
                      value={scr.name}
                      onChange={(e) => updateScreenField(idx, 'name', e.target.value)}
                    />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label small text-secondary">Rows</label>
                    <input
                      type="number"
                      min={3}
                      max={16}
                      className="form-control form-control-sm"
                      value={scr.rows}
                      onChange={(e) => updateScreenField(idx, 'rows', e.target.value)}
                    />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label small text-secondary">Seats/Row</label>
                    <input
                      type="number"
                      min={4}
                      max={20}
                      className="form-control form-control-sm"
                      value={scr.seatsPerRow}
                      onChange={(e) => updateScreenField(idx, 'seatsPerRow', e.target.value)}
                    />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label small text-secondary">Type</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={scr.screenType}
                      onChange={(e) => updateScreenField(idx, 'screenType', e.target.value)}
                    />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label small text-secondary">Audio</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={scr.soundSystem}
                      onChange={(e) => updateScreenField(idx, 'soundSystem', e.target.value)}
                    />
                  </div>
                  <div className="col-md-1 text-end">
                    {screens.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => setScreens((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <FiTrash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <div className="mt-4 d-flex gap-2">
              <button type="submit" className="btn btn-imovies px-4" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Theater' : 'Create Theater'}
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
        <LoadingSpinner message="Loading theaters..." />
      ) : (
        <div className="row g-3">
          {theaters.map((t) => (
            <div className="col-md-6" key={t._id}>
              <div className="im-surface p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h5 className="text-white fw-bold mb-1">{t.name}</h5>
                    <div className="small text-secondary">
                      {t.address}, <strong className="text-light">{t.city}</strong>
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-light btn-sm"
                      onClick={() => openEdit(t)}
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDelete(t._id, t.name)}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-1 mb-3">
                  {t.facilities?.map((f) => (
                    <span key={f} className="badge bg-dark border border-secondary text-secondary fw-normal">
                      {f}
                    </span>
                  ))}
                </div>

                <div className="mt-auto">
                  <div className="small text-secondary mb-1">Screens ({t.screens?.length})</div>
                  <div className="d-flex flex-wrap gap-2">
                    {t.screens?.map((scr) => (
                      <span key={scr._id || scr.name} className="badge bg-dark border border-secondary">
                        {scr.name} &bull; {scr.totalSeats} seats
                      </span>
                    ))}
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

export default AdminTheatersPage;
