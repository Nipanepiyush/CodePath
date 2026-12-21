import * as webpush from 'web-push';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { getIO } from '../config/socket.js';

export function isVapidConfigured() {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;
  return Boolean(
    VAPID_PUBLIC_KEY &&
      VAPID_PUBLIC_KEY !== 'your_vapid_public_key' &&
      VAPID_PRIVATE_KEY &&
      VAPID_PRIVATE_KEY !== 'your_vapid_private_key'
  );
}

function ensureVapidDetails() {
  if (!isVapidConfigured()) return false;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:support@codepath.dev',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  return true;
}

export async function createAndDeliverNotification({
  userId,
  title,
  message,
  type = 'daily_reminder',
  actionUrl = '/dashboard',
}) {
  const notification = await Notification.create({
    userId,
    title,
    message,
    type,
    actionUrl,
  });

  // Deliver live via Socket.IO strictly to the target user's private room
  const io = getIO();
  if (io) {
    io.to(`user:${String(userId)}`).emit('notification:new', { notification });
  }

  // Deliver Web Push if user opted in and VAPID is configured
  if (ensureVapidDetails()) {
    const user = await User.findById(userId);
    if (
      user &&
      user.notificationPreferences?.browserPushEnabled &&
      Array.isArray(user.pushSubscriptions) &&
      user.pushSubscriptions.length > 0
    ) {
      const payload = JSON.stringify({
        title,
        body: message,
        url: actionUrl,
        notificationId: String(notification._id),
      });

      const validSubscriptions = [];
      for (const sub of user.pushSubscriptions) {
        try {
          await webpush.sendNotification(sub, payload);
          validSubscriptions.push(sub);
        } catch (err) {
          // Drop expired/unsubscribed endpoints (404 or 410)
          if (err.statusCode !== 404 && err.statusCode !== 410) {
            validSubscriptions.push(sub);
          }
        }
      }

      if (validSubscriptions.length !== user.pushSubscriptions.length) {
        user.pushSubscriptions = validSubscriptions;
        await user.save();
      }
    }
  }

  return notification;
}
