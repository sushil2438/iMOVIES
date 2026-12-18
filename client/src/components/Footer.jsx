import React from 'react';
import { Link } from 'react-router-dom';
import { FiFilm } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="im-footer py-5 mt-auto">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-5">
            <div className="d-flex align-items-center gap-2 fw-bold fs-4 text-white mb-2">
              <span className="im-brand-mark">
                <FiFilm size={18} />
              </span>
              <span>
                i<span style={{ color: 'var(--im-accent)' }}>Movies</span>
              </span>
            </div>
            <p className="text-secondary small mb-0" style={{ maxWidth: '360px' }}>
              Movie Ticket Booking Made Simple. Discover blockbusters, browse real-time cinema
              seats, and reserve your tickets effortlessly.
            </p>
          </div>

          <div className="col-6 col-md-3">
            <h6 className="text-white fw-semibold mb-3">Explore</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li>
                <Link to="/" className="text-secondary">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/movies" className="text-secondary">
                  All Movies
                </Link>
              </li>
              <li>
                <Link to="/movies?status=now_showing" className="text-secondary">
                  Now Showing
                </Link>
              </li>
              <li>
                <Link to="/movies?status=upcoming" className="text-secondary">
                  Upcoming Releases
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-md-4">
            <h6 className="text-white fw-semibold mb-3">Account</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li>
                <Link to="/my-bookings" className="text-secondary">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-secondary">
                  Profile &amp; Favorites
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-secondary">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-secondary">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-secondary my-4 opacity-25" />

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-secondary">
          <span>&copy; {new Date().getFullYear()} iMovies. All rights reserved.</span>
          <span>Built with MERN Stack &amp; Real-Time Seat Locking</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
