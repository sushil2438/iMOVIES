import { io } from 'socket.io-client';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (API_BASE_URL.startsWith('http') ? API_BASE_URL.replace(/\/api\/?$/, '') : undefined);

/**
 * Creates a Socket.io client connected to the backend (or Vite proxy in local dev).
 */
export const createShowSocket = () =>
  io(SOCKET_URL, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
  });
