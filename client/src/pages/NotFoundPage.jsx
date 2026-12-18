import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="container py-5 text-center">
      <h1 className="display-3 fw-bold text-danger">404</h1>
      <h2 className="h4 text-white mb-3">Page Not Found</h2>
      <p className="text-secondary small mb-4">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="btn btn-imovies px-4">
        Return Home
      </Link>
    </div>
  );
};

export default NotFoundPage;
