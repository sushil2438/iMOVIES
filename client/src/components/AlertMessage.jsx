import React from 'react';
import { FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';

const AlertMessage = ({ type = 'danger', message, onClose }) => {
  if (!message) return null;

  const icon =
    type === 'success' ? (
      <FiCheckCircle className="flex-shrink-0" />
    ) : type === 'info' || type === 'warning' ? (
      <FiInfo className="flex-shrink-0" />
    ) : (
      <FiAlertCircle className="flex-shrink-0" />
    );

  return (
    <div
      className={`alert alert-${type} d-flex align-items-center justify-content-between gap-2`}
      role="alert"
    >
      <div className="d-flex align-items-center gap-2">
        {icon}
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          className="btn-close"
          aria-label="Close alert"
          onClick={onClose}
        />
      )}
    </div>
  );
};

export default AlertMessage;
