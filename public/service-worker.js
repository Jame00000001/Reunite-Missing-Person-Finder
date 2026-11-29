/* Background delivery for approved nearby missing-person reports. */
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data?.text?.() || 'A missing person report needs your attention.' };
  }

  const options = {
    body: payload.body || 'A missing person report was approved near your saved location.',
    icon: '/reunite-icon.svg',
    badge: '/reunite-icon.svg',
    image: payload.image
      ? new URL(payload.image, self.location.origin).href
      : undefined,
    tag: payload.reportId ? `missing-report-${payload.reportId}` : 'missing-person-alert',
    renotify: true,
    data: {
      url: payload.url || '/',
      reportId: payload.reportId || '',
    },
  };

  event.waitUntil(
    self.registration.showNotification(payload.title || 'Missing person nearby', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const { url = '/', reportId = '' } = event.notification.data || {};
  const destination = new URL(url, self.location.origin).href;

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus();
        if (reportId) client.postMessage({ type: 'OPEN_REPORT', reportId });
        return;
      }
    }
    await self.clients.openWindow(destination);
  })());
});
