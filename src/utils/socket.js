import { io } from 'socket.io-client';
import { getSession } from './api';

let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io('/', {
      transports: ['websocket', 'polling'],
      autoConnect: true
    });

    const session = getSession();
    if (session) {
      socket.emit('join', {
        role: session.role,
        officeCode: session.officeCode,
        userId: session.id || session._id
      });
    }
  }
  return socket;
};

export const joinSocketRoom = () => {
  const s = getSocket();
  const session = getSession();
  if (session && s) {
    s.emit('join', {
      role: session.role,
      officeCode: session.officeCode,
      userId: session.id || session._id
    });
  }
};
