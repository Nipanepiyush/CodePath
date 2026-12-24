import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { createCorsOptions } from './corsConfig.js';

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
  ioInstance = new Server(httpServer, {
    cors: createCorsOptions(),
  });

  ioInstance.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie || '');
      let token = cookies.codepath_token || socket.handshake.auth?.token;
      if (!token && socket.handshake.headers?.authorization?.startsWith('Bearer ')) {
        token = socket.handshake.headers.authorization.split(' ')[1];
      }
      if (!token) {
        return next(new Error('Unauthorized: missing session token'));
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
