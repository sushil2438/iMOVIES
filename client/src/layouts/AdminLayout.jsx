import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  FiGrid,
  FiFilm,
  FiMapPin,
  FiCalendar,
  FiBookmark,
  FiUsers,
  FiMessageSquare,
  FiArrowLeft,
} from 'react-icons/fi';
import Navbar from '../components/Navbar.jsx';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: <FiGrid size={17} />, end: true },
  { to: '/admin/movies', label: 'Movies', icon: <FiFilm size={17} /> },
  { to: '/admin/theaters', label: 'Theaters', icon: <FiMapPin size={17} /> },
  { to: '/admin/shows', label: 'Shows', icon: <FiCalendar size={17} /> },
  { to: '/admin/bookings', label: 'Bookings', icon: <FiBookmark size={17} /> },
  { to: '/admin/users', label: 'Users', icon: <FiUsers size={17} /> },
  { to: '/admin/reviews', label: 'Reviews', icon: <FiMessageSquare size={17} /> },
];

const AdminLayout = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="container-fluid flex-grow-1">
        <div className="row">
          <aside className="col-lg-2 col-md-3 p-3 im-admin-sidebar">
            <div className="d-flex align-items-center justify-content-between mb-3 px-2">
              <span className="small text-uppercase fw-bold text-secondary">Admin Console</span>
            </div>

            <nav className="d-flex flex-column gap-1">
              {adminLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `im-admin-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  {link.icon}
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </nav>

            <hr className="border-secondary opacity-25 my-4" />

            <Link to="/" className="im-admin-nav-link small">
              <FiArrowLeft size={15} /> Back to Storefront
            </Link>
          </aside>

          <main className="col-lg-10 col-md-9 p-4">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
