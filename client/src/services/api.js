import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Shared Axios instance configured to send HTTP-only cookies automatically
 * with a 60s timeout to accommodate free-tier cold starts.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error?.response) {
    return `Cannot reach API server (${API_BASE_URL}). Ensure the backend server is running.`;
  }
  if (
    [500, 502, 503, 504].includes(error.response.status) &&
    (typeof error.response.data !== 'object' || error.response.data === null)
  ) {
    return 'Cannot reach backend API server on port 8000. Ensure MongoDB and the backend server are running.';
  }
  return error.response.data?.message || error.message || fallback;
};

export default api;
