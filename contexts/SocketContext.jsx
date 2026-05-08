'use client';
import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

// Strip /api suffix to get the base server URL for socket connection
const SOCKET_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const SocketContext = createContext({ socket: null, connected: false, reconnect: () => {} });

// Module-level ref so AuthContext can trigger reconnect without circular imports
let _reconnectFn = null;

/** Call this after login/logout to reconnect socket with the new (or empty) token */
export function reconnectSocket(token) {
  if (_reconnectFn) _reconnectFn(token);
}

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  const createSocket = useCallback((token) => {
    // Tear down previous connection cleanly
    if (socketRef.current) {
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
    }

    const s = io(SOCKET_URL, {
      auth: { token: token || '' },
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));

    socketRef.current = s;
    setSocket(s);
  }, []);

  // Initial connection on mount
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    createSocket(token);
    _reconnectFn = createSocket;

    return () => {
      _reconnectFn = null;
      socketRef.current?.disconnect();
    };
  }, [createSocket]);

  const reconnect = useCallback(
    (token) => createSocket(token !== undefined ? token : localStorage.getItem('token')),
    [createSocket]
  );

  return (
    <SocketContext.Provider value={{ socket, connected, reconnect }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);

/**
 * Convenience hook: attach a socket event listener and clean up automatically.
 * Usage: useSocketEvent('new_order', (data) => { ... });
 */
export function useSocketEvent(event, handler) {
  const { socket } = useSocket();
  useEffect(() => {
    if (!socket) return;
    socket.on(event, handler);
    return () => socket.off(event, handler);
  }, [socket, event, handler]);
}
