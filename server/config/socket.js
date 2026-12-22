import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

let ioInstance = null;

function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const [rawKey, ...rest] = part.split('=');
    if (!rawKey) continue;
    cookies[rawKey.trim()] = decodeURIComponent(rest.join('=').trim());
  }
  return cookies;
}

export function initSocket(httpServer) {
  const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
  ioInstance = new Server(httpServer, {
    cors: {
      origin: CLIENT_URL,
      credentials: true,
    },
  });

  ioInstance.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie || '');
      const token = cookies.codepath_token;
      if (!token) {
        return next(new Error('Unauthorized: missing session cookie'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('+passwordChangedAt');
      if (!user) {
        return next(new Error('Unauthorized: user not found'));
      }
      if (user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime()) {
        return next(new Error('Unauthorized: session invalidated by password change'));
      }
      socket.userId = String(user._id);
      next();
    } catch {
      next(new Error('Unauthorized: invalid session'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}
