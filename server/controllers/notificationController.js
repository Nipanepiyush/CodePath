import Notification from '../models/Notification.js';
import { createAndDeliverNotification, isVapidConfigured } from '../services/notificationService.js';

export async function getNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function getUnreadCount(req, res, next) {
  try {
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
    res.json({ unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function markAsRead(req, res, next) {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found.' });
    }
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
    res.json({ notification, unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function markAllAsRead(req, res, next) {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read.', unreadCount: 0 });
  } catch (err) {
    next(err);
  }
}

export async function deleteNotification(req, res, next) {
  try {
    const deleted = await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Notification not found.' });
    }
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
    res.json({ message: 'Notification deleted.', unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function getVapidPublicKey(_req, res) {
  res.json({
    configured: isVapidConfigured(),
    publicKey: isVapidConfigured() ? process.env.VAPID_PUBLIC_KEY : null,
  });
}

export async function subscribePush(req, res, next) {
  try {
    const sub = req.body?.subscription;
    if (!sub || !sub.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) {
      return res.status(400).json({ message: 'Invalid push subscription object.' });
    }

    const exists = (req.user.pushSubscriptions || []).some((s) => s.endpoint === sub.endpoint);
    if (!exists) {
      req.user.pushSubscriptions.push({
        endpoint: sub.endpoint,
        keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
      });
    }
    req.user.notificationPreferences = {
      ...(req.user.notificationPreferences || {}),
      browserPushEnabled: true,
    };
    await req.user.save();

    res.status(201).json({ message: 'Browser push notifications enabled.', user: req.user.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function unsubscribePush(req, res, next) {
  try {
    const endpoint = req.body?.endpoint;
    if (endpoint) {
      req.user.pushSubscriptions = (req.user.pushSubscriptions || []).filter((s) => s.endpoint !== endpoint);
    } else {
      req.user.pushSubscriptions = [];
    }
    req.user.notificationPreferences = {
      ...(req.user.notificationPreferences || {}),
      browserPushEnabled: false,
    };
    await req.user.save();
    res.json({ message: 'Browser push notifications disabled.', user: req.user.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function sendTestReminder(req, res, next) {
  try {
    const firstName = (req.user.name || 'Student').trim().split(' ')[0];
    const notification = await createAndDeliverNotification({
      userId: req.user._id,
      title: 'Learning Reminder',
      message: `Hey ${firstName}! Your learning journey is waiting for you today.`,
      type: 'daily_reminder',
      actionUrl: '/dashboard',
    });
    res.status(201).json({ notification });
  } catch (err) {
    next(err);
  }
}
