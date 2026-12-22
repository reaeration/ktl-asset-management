// 대기환경센터 전용 설치형 웹앱(PWA) 백그라운드 푸시 서비스 워커
// 앱(브라우저)이 완전히 꺼진(OFF) 상태에서도 OS 잠금화면·상단바에 전용 앱 푸시 알람을 표시합니다.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    payload = { notification: { title: '[장비·자산알람] 정기 점검 알림', body: event.data ? event.data.text() : '이번 달 교정·적합성검토 대상을 확인하세요.' } };
  }

  const notif = payload.notification || payload.data || {};
  const title = notif.title || '[장비·자산알람] 교정·적합성검토 확인';
  const body = notif.body || '앱을 열어 당월/익월 교정 및 미결재 장비를 확인하세요.';

  const options = {
    body: body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    vibrate: [250, 120, 250, 120, 300],
    requireInteraction: true,
    tag: notif.tag || 'env-asset-scheduled-alarm',
    data: { url: './index.html' }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('./index.html');
    })
  );
});
