import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3004';
export const socket = io(SOCKET_URL, { autoConnect: true, reconnection: true, reconnectionDelay: 800 });
