import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiUser, FiLock, FiHeart, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth.js';
import { userService } from '../services/userService.js';
import { getErrorMessage } from '../services/api.js';
import AlertMessage from '../components/AlertMessage.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { handlePosterError } from '../utils/formatters.js';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Mumbai');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [favorites, setFavorites] = useState([]);
  const [loadingFavs, setLoadingFavs] = useState(true);

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const res = await userService.getFavorites();
        setFavorites(res.favorites || []);
      } catch {
        setFavorites([]);
      } finally {
        setLoadingFavs(false);
      }
    };
    loadFavorites();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setSavingProfile(true);
    try {
      const res = await userService.updateProfile({ fullName, phone, city });
      updateUser(res.user);
      setProfileMsg(res.message);
    } catch (err) {
      setProfileErr(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    if (newPassword !== confirmNewPassword) {
      setPwErr('New password and confirmation do not match.');
      return;
    }
    setSavingPw(true);
    try {
      const res = await userService.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setPwMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPwErr(getErrorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  const handleRemoveFavorite = async (movieId) => {
    try {
      await userService.toggleFavorite(movieId);
      setFavorites((prev) => prev.filter((m) => m._id !== movieId));
    } catch {
      // Ignore transient errors
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold text-white mb-1">My Profile</h1>
          <p className="text-secondary small mb-0">
            Manage personal details, password security, and favorite movies
          </p>
        </div>
        <Link to="/my-bookings" className="btn btn-outline-light btn-sm">
          Booking History
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="im-surface p-4 h-100">
            <h5 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
              <FiUser className="text-danger" /> Personal Information
            </h5>

            {profileMsg && <AlertMessage type="success" message={profileMsg} />}
            {profileErr && <AlertMessage type="danger" message={profileErr} />}

            <form onSubmit={handleProfileSave}>
              <div className="mb-3">
                <label className="form-label small text-secondary">Email Address</label>
                <input type="email" className="form-control" value={user?.email || ''} disabled />
              </div>

              <div className="mb-3">
                <label className="form-label small text-secondary">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="row g-3 mb-4">
                <div className="col-sm-6">
                  <label className="form-label small text-secondary">Phone Number</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small text-secondary">Preferred City</label>
                  <input
                    type="text"
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-imovies px-4" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="im-surface p-4 h-100">
            <h5 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
              <FiLock className="text-danger" /> Change Password
            </h5>

            {pwMsg && <AlertMessage type="success" message={pwMsg} />}
            {pwErr && <AlertMessage type="danger" message={pwErr} />}

            <form onSubmit={handlePasswordChange}>
              <div className="mb-3">
                <label className="form-label small text-secondary">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small text-secondary">New Password</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div className="mb-4">
                <label className="form-label small text-secondary">Confirm New Password</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-outline-light px-4" disabled={savingPw}>
                {savingPw ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12">
          <div className="im-surface p-4">
            <h5 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
              <FiHeart className="text-danger" /> Favorite Movies
            </h5>

            {loadingFavs ? (
              <LoadingSpinner message="Loading favorites..." />
            ) : favorites.length === 0 ? (
              <p className="text-secondary small mb-0">
                You haven&apos;t added any favorite movies yet. Browse{' '}
                <Link to="/movies" className="text-danger">
                  movies
                </Link>{' '}
                and tap the heart icon to save them here.
              </p>
            ) : (
              <div className="row row-cols-1 row-cols-md-3 g-3">
                {favorites.map((movie) => (
                  <div className="col" key={movie._id}>
                    <div className="im-elevated p-3 d-flex align-items-center gap-3">
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="rounded"
                        style={{ width: '56px', height: '82px', objectFit: 'cover' }}
                        onError={handlePosterError}
                      />
                      <div className="flex-grow-1 min-w-0">
                        <Link
                          to={`/movies/${movie._id}`}
                          className="text-white fw-semibold d-block text-truncate"
                        >
                          {movie.title}
                        </Link>
                        <div className="text-secondary small">{movie.language}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        title="Remove from favorites"
                        onClick={() => handleRemoveFavorite(movie._id)}
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
