import { Router } from 'express';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import * as webPush from 'web-push';
import { adminApp, AuthenticatedRequest, requireAdmin, verifyToken } from '../middleware/auth.ts';
import firebaseConfig from '../../firebase-applet-config.json';

const router = Router();
const firestore = getFirestore(
  adminApp,
  process.env.FIRESTORE_DATABASE_ID || firebaseConfig.firestoreDatabaseId || '(default)'
);
const users = firestore.collection('users');
const logs = firestore.collection('notificationLogs');
const dispatches = firestore.collection('notificationDispatches');
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY || '';
const requestedRadius = Number(process.env.NOTIFICATION_RADIUS_KM || 10);
const notificationRadiusKm = Number.isFinite(requestedRadius)
  ? Math.min(10, Math.max(5, requestedRadius))
  : 10;

if (vapidPublicKey && process.env.VAPID_PRIVATE_KEY) {
  webPush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@reunite.org', vapidPublicKey, process.env.VAPID_PRIVATE_KEY);
}

function uid(req: AuthenticatedRequest): string {
  return req.firebaseUser!.uid;
}

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const radians = (value: number) => (value * Math.PI) / 180;
  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

router.get('/vapid-public-key', (_req, res) => {
  res.json({ success: true, publicKey: vapidPublicKey || null });
});

// Approved report photos are already public case details. Serve data-URL photos from
// the API so the push payload stays small enough for browser push services.
router.get('/photo/:reportId', async (req, res) => {
  try {
    const report = await firestore.collection('reports').doc(req.params.reportId).get();
    if (!report.exists || report.data()?.reportType !== 'missing' || report.data()?.status !== 'Missing') {
      res.status(404).end();
      return;
    }

    const photoUrl = String(report.data()?.photoUrl || '');
    const inlineImage = photoUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([a-zA-Z0-9+/=\s]+)$/);
    if (inlineImage) {
      const bytes = Buffer.from(inlineImage[2].replace(/\s/g, ''), 'base64');
      res.setHeader('Content-Type', inlineImage[1]);
      res.setHeader('Content-Length', bytes.length);
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(bytes);
      return;
    }

    const externalPhoto = new URL(photoUrl);
    if (externalPhoto.protocol !== 'https:') {
      res.status(404).end();
      return;
    }
    res.redirect(302, externalPhoto.href);
  } catch {
    res.status(404).end();
  }
});

router.use(verifyToken);

router.get('/status', async (req: AuthenticatedRequest, res) => {
  try {
    const [profile, subscriptions, unread] = await Promise.all([
      users.doc(uid(req)).get(),
      users.doc(uid(req)).collection('pushSubscriptions').get(),
      logs.where('userId', '==', uid(req)).get(),
    ]);
    const data = profile.data() || {};
    const latitude = typeof data.latitude === 'number' ? data.latitude : null;
    const longitude = typeof data.longitude === 'number' ? data.longitude : null;
    res.json({
      success: true,
      status: {
        latitude,
        longitude,
        locationLabel: data.locationLabel ?? null,
        hasLocation: latitude !== null && longitude !== null,
        notificationsEnabled: data.notificationsEnabled !== false,
        radiusKm: notificationRadiusKm,
        subscriptionCount: subscriptions.size,
        unreadCount: unread.docs.filter((item) => item.data().isRead !== true).length,
      },
    });
  } catch (error) {
    console.error('Notification status lookup failed:', error);
    res.status(500).json({ success: false, message: 'Could not load notification settings.' });
  }
});

router.get('/history', async (req: AuthenticatedRequest, res) => {
  try {
    const snap = await logs.where('userId', '==', uid(req)).limit(100).get();
    const notifications = snap.docs.map((item) => ({ id: item.id, ...item.data() }))
      .sort((a: any, b: any) => {
        const getTime = (value: any) => value?.toMillis?.() ?? new Date(value || 0).getTime();
        return getTime(b.createdAt) - getTime(a.createdAt);
      });
    res.json({
      success: true,
      notifications: notifications.map((item: any) => ({
        id: item.id,
        report_id: item.reportId,
        report_name: item.reportName || 'Missing person report',
        report_photo_url: `/api/notifications/photo/${encodeURIComponent(item.reportId)}`,
        report_location: item.reportLocation || '',
        report_age: item.reportAge ?? null,
        report_gender: item.reportGender ?? null,
        report_date: item.reportDate || '',
        report_time: item.reportTime || '',
        clothing_description: item.clothingDescription || '',
        additional_info: item.additionalInfo || '',
        distance_km: Number(item.distanceKm || 0),
        message: item.message || '',
        is_read: Boolean(item.isRead),
        sent_at: item.createdAt?.toDate?.()?.toISOString?.() || item.createdAt || null,
      })),
      unreadCount: notifications.filter((item: any) => !item.isRead).length,
    });
  } catch (error) {
    console.error('Notification history lookup failed:', error);
    res.status(500).json({ success: false, message: 'Could not load notification history.' });
  }
});

router.post('/location-preferences', async (req: AuthenticatedRequest, res) => {
  const { latitude, longitude, location_label, notifications_enabled } = req.body || {};
  if ((latitude !== undefined && !Number.isFinite(Number(latitude))) || (longitude !== undefined && !Number.isFinite(Number(longitude)))) {
    res.status(400).json({ success: false, message: 'Latitude and longitude must be valid numbers.' });
    return;
  }
  try {
    const updates: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
    if (latitude !== undefined) updates.latitude = Number(latitude);
    if (longitude !== undefined) updates.longitude = Number(longitude);
    if (location_label !== undefined) updates.locationLabel = location_label ? String(location_label).slice(0, 255) : null;
    if (notifications_enabled !== undefined) updates.notificationsEnabled = Boolean(notifications_enabled);
    await users.doc(uid(req)).set(updates, { merge: true });
    res.json({ success: true, message: 'Notification preferences saved.' });
  } catch (error) {
    console.error('Saving notification preferences failed:', error);
    res.status(500).json({ success: false, message: 'Could not save notification preferences.' });
  }
});

router.post('/subscribe', async (req: AuthenticatedRequest, res) => {
  const subscription = req.body;
  if (!subscription?.endpoint || !subscription?.keys?.auth || !subscription?.keys?.p256dh) {
    res.status(400).json({ success: false, message: 'A valid browser push subscription is required.' });
    return;
  }
  try {
    await users.doc(uid(req)).collection('pushSubscriptions').doc(encodeURIComponent(subscription.endpoint)).set({ ...subscription, createdAt: FieldValue.serverTimestamp() });
    res.json({ success: true, message: 'Push subscription saved.' });
  } catch (error) {
    console.error('Saving push subscription failed:', error);
    res.status(500).json({ success: false, message: 'Could not save push subscription.' });
  }
});

router.delete('/subscribe', async (req: AuthenticatedRequest, res) => {
  try {
    const subscriptions = users.doc(uid(req)).collection('pushSubscriptions');
    const endpoint = req.body?.endpoint;
    if (endpoint) await subscriptions.doc(encodeURIComponent(String(endpoint))).delete();
    else {
      const existing = await subscriptions.get();
      await Promise.all(existing.docs.map((item) => item.ref.delete()));
    }
    res.json({ success: true, message: 'Push subscription removed.' });
  } catch (error) {
    console.error('Removing push subscription failed:', error);
    res.status(500).json({ success: false, message: 'Could not remove push subscription.' });
  }
});

router.patch('/read-all', async (req: AuthenticatedRequest, res) => {
  try {
    const unread = await logs.where('userId', '==', uid(req)).get();
    const batch = firestore.batch();
    unread.docs.filter((item) => item.data().isRead !== true).forEach((item) => batch.update(item.ref, { isRead: true }));
    await batch.commit();
    res.json({ success: true });
  } catch (error) {
    console.error('Marking notifications read failed:', error);
    res.status(500).json({ success: false, message: 'Could not update notifications.' });
  }
});

router.patch('/:id/read', async (req: AuthenticatedRequest, res) => {
  try {
    const item = await logs.doc(req.params.id).get();
    if (!item.exists || item.data()?.userId !== uid(req)) {
      res.status(404).json({ success: false, message: 'Notification not found.' });
      return;
    }
    await item.ref.update({ isRead: true });
    res.json({ success: true });
  } catch (error) {
    console.error('Marking notification read failed:', error);
    res.status(500).json({ success: false, message: 'Could not update notification.' });
  }
});

router.get('/reports/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const report = await firestore.collection('reports').doc(req.params.id).get();
    if (!report.exists) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }
    const data = report.data()!;
    if (data.status === 'Pending' && data.userId !== uid(req) && req.user?.role !== 'admin') {
      const alert = await logs.where('userId', '==', uid(req)).get();
      const receivedAlert = alert.docs.some((item) => item.data().reportId === report.id);
      if (!receivedAlert) {
        res.status(403).json({ success: false, message: 'This report is not available.' });
        return;
      }
    }
    res.json({ success: true, report: { id: report.id, ...data } });
  } catch (error) {
    console.error('Alert report lookup failed:', error);
    res.status(500).json({ success: false, message: 'Could not load report.' });
  }
});

router.post('/dispatch-nearby', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const reportId = String(req.body?.reportId || '').trim();
  if (!reportId) {
    res.status(400).json({ success: false, message: 'A report ID is required.' });
    return;
  }

  const dispatchRef = dispatches.doc(reportId);
  try {
    const reportSnapshot = await firestore.collection('reports').doc(reportId).get();
    if (!reportSnapshot.exists) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }
    const report = reportSnapshot.data()!;
    if (report.reportType !== 'missing' || report.status !== 'Missing') {
      res.status(409).json({ success: false, message: 'Nearby alerts can only be sent for an approved missing-person report.' });
      return;
    }

    const latitude = Number(report.latitude);
    const longitude = Number(report.longitude);
    if (
      !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180
    ) {
      res.status(400).json({ success: false, message: 'The approved report must have a valid last-known location.' });
      return;
    }

    const claim = await firestore.runTransaction(async (transaction) => {
      const previous = await transaction.get(dispatchRef);
      if (previous.exists && previous.data()?.state === 'sent') {
        return { state: 'sent' as const, data: previous.data() };
      }
      if (previous.exists && previous.data()?.state === 'processing') {
        const startedAt = previous.data()?.startedAt?.toMillis?.() || 0;
        if (Date.now() - startedAt < 5 * 60 * 1000) {
          return { state: 'processing' as const, data: previous.data() };
        }
      }
      transaction.set(dispatchRef, {
        state: 'processing',
        reportId,
        startedAt: FieldValue.serverTimestamp(),
        startedBy: uid(req),
      });
      return { state: 'claimed' as const, data: null };
    });

    if (claim.state === 'sent') {
      res.json({
        success: true,
        duplicate: true,
        summary: {
          matchedUsers: Number(claim.data?.matchedUsers || 0),
          notificationsSent: Number(claim.data?.pushNotificationsSent || 0),
          radiusKm: notificationRadiusKm,
        },
      });
      return;
    }
    if (claim.state === 'processing') {
      res.status(409).json({ success: false, message: 'Nearby notifications are already being sent for this report.' });
      return;
    }

    const profiles = await users.where('notificationsEnabled', '==', true).get();
    const recipients = profiles.docs.flatMap((profile) => {
      const data = profile.data();
      if (!Number.isFinite(data.latitude) || !Number.isFinite(data.longitude)) return [];
      const distance = distanceKm(latitude, longitude, data.latitude, data.longitude);
      return distance <= notificationRadiusKm ? [{ profile, data, distanceKm: Math.round(distance * 10) / 10 }] : [];
    });

    const personName = String(report.name || 'A person').slice(0, 150);
    const personAge = Number.isFinite(Number(report.age)) ? Number(report.age) : null;
    const personGender = String(report.gender || 'unknown').slice(0, 20);
    const lastSeen = String(report.location || 'Location unavailable').slice(0, 300);
    const reportDate = String(report.reportDate || '').slice(0, 30);
    const reportTime = String(report.reportTime || '').slice(0, 30);
    const clothing = String(report.clothingDescription || '').slice(0, 400);
    const additionalInfo = String(report.additionalInfo || '').slice(0, 300);
    const detailParts = [
      `${personName}, age ${personAge ?? 'unknown'}, ${personGender.toLowerCase()}`,
      `Last seen at ${lastSeen}${reportDate ? ` on ${reportDate}` : ''}${reportTime ? ` at ${reportTime}` : ''}`,
      clothing ? `Wearing: ${clothing}` : '',
      additionalInfo ? additionalInfo : '',
    ].filter(Boolean);
    const payload = JSON.stringify({
      title: `Missing person nearby: ${personName}`,
      body: detailParts.join('. '),
      image: `/api/notifications/photo/${encodeURIComponent(reportId)}`,
      url: `/?reportId=${encodeURIComponent(reportId)}`,
      reportId,
    });

    let pushCount = 0;
    for (const recipient of recipients) {
      const profile = recipient.profile;
      const message = `${personName}, age ${personAge ?? 'unknown'}, ${personGender}, was reported missing ${recipient.distanceKm} km from ${recipient.data.locationLabel || 'your saved location'}. Last seen at ${lastSeen}${reportDate ? ` on ${reportDate}` : ''}${reportTime ? ` at ${reportTime}` : ''}.${clothing ? ` Clothing: ${clothing}.` : ''}${additionalInfo ? ` ${additionalInfo}` : ''}`;
      const notificationRef = logs.doc(`${reportId}_${profile.id}`);
      const previousNotification = await notificationRef.get();
      if (!previousNotification.exists) await notificationRef.set({
        userId: profile.id,
        reportId,
        reportName: personName,
        reportLocation: lastSeen,
        reportAge: personAge,
        reportGender: personGender,
        reportDate,
        reportTime,
        clothingDescription: clothing,
        additionalInfo,
        distanceKm: recipient.distanceKm,
        message,
        isRead: false,
        createdAt: FieldValue.serverTimestamp(),
      });
      const subscriptions = await profile.ref.collection('pushSubscriptions').get();
      for (const subscription of subscriptions.docs) {
        try {
          await webPush.sendNotification(subscription.data() as webPush.PushSubscription, payload);
          pushCount += 1;
        } catch (error: any) {
          if (error?.statusCode === 404 || error?.statusCode === 410) await subscription.ref.delete();
          else console.warn('Push delivery failed:', error?.message || error);
        }
      }
    }

    await dispatchRef.set({
      state: 'sent',
      reportId,
      radiusKm: notificationRadiusKm,
      matchedUsers: recipients.length,
      pushNotificationsSent: pushCount,
      completedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    res.json({
      success: true,
      summary: {
        matchedUsers: recipients.length,
        notificationsSent: pushCount,
        radiusKm: notificationRadiusKm,
      },
    });
  } catch (error) {
    console.error('Nearby notification dispatch failed:', error);
    await dispatchRef.set({ state: 'failed', failedAt: FieldValue.serverTimestamp() }, { merge: true }).catch(() => {});
    res.status(500).json({ success: false, message: 'Could not dispatch nearby alerts.' });
  }
});

export default router;
