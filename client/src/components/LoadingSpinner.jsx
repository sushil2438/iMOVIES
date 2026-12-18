import React from 'react';

const LoadingSpinner = ({ message = 'Loading...', fullScreen = false }) => {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center ${
        fullScreen ? 'min-vh-100' : 'py-5'
      }`}
    >
      <div className="spinner-border text-danger mb-3" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="text-secondary small mb-0">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
