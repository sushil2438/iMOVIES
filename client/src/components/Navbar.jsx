import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiFilm, FiSearch, FiUser, FiLogOut, FiShield, FiBookmark } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth.js';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/movies?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/movies');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch {
      navigate('/');
    }
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top im-navbar py-2">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold fs-4 text-white" to="/">
          <span className="im-brand-mark">
            <FiFilm size={18} />
          </span>
          <span>
            i<span style={{ color: 'var(--im-accent)' }}>Movies</span>
          </span>
        </Link>

        <button
          className="navbar-toggler border-secondary"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#imoviesNavbar"
          aria-controls="imoviesNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="imoviesNavbar">
          <form className="d-flex mx-lg-4 my-2 my-lg-0 flex-grow-1" style={{ maxWidth: '420px' }} onSubmit={handleSearch}>
            <div className="input-group">
              <span className="input-group-text bg-dark border-secondary text-secondary">
                <FiSearch size={16} />
              </span>
              <input
                type="search"
                className="form-control border-secondary"
                placeholder="Search movies, genres, or directors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search movies"
              />
            </div>
          </form>

          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-2">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/movies">
                Movies
              </NavLink>
            </li>
            {isAuthenticated && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/my-bookings">
                  My Bookings
                </NavLink>
              </li>
            )}
            {isAdmin && (
              <li className="nav-item">
                <NavLink className="nav-link text-danger fw-semibold" to="/admin">
                  Admin Panel
                </NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="btn btn-outline-light btn-sm px-3">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-imovies btn-sm px-3">
                  Register
                </Link>
              </>
            ) : (
              <div className="dropdown">
                <button
                  className="btn btn-dark border-secondary dropdown-toggle d-flex align-items-center gap-2 btn-sm px-3 py-2"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <FiUser size={15} />
                  <span>{user?.fullName?.split(' ')[0]}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end bg-dark border-secondary shadow">
                  <li className="px-3 py-2 border-bottom border-secondary">
                    <div className="fw-semibold text-white small">{user?.fullName}</div>
                    <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                      {user?.email}
                    </div>
                  </li>
                  <li>
                    <Link className="dropdown-item d-flex align-items-center gap-2 py-2" to="/profile">
                      <FiUser size={14} /> Profile &amp; Favorites
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item d-flex align-items-center gap-2 py-2" to="/my-bookings">
                      <FiBookmark size={14} /> My Bookings
                    </Link>
                  </li>
                  {isAdmin && (
                    <li>
                      <Link className="dropdown-item d-flex align-items-center gap-2 py-2 text-warning" to="/admin">
                        <FiShield size={14} /> Admin Dashboard
                      </Link>
                    </li>
                  )}
                  <li>
                    <hr className="dropdown-divider border-secondary" />
                  </li>
                  <li>
                    <button
                      type="button"
                      className="dropdown-item d-flex align-items-center gap-2 py-2 text-danger"
                      onClick={handleLogout}
                    >
                      <FiLogOut size={14} /> Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
