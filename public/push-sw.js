/*
 * Avisos no app (Web Push).
 * Carregado pelo service worker gerado pelo vite-plugin-pwa (workbox.importScripts).
 * O servidor manda { titulo, corpo, url, tag } (Edge Function enviar-avisos).
 */
self.addEventListener('push', (event) => {
  let dados = {};
  try {
    dados = event.data ? event.data.json() : {};
  } catch (_e) {
    dados = { titulo: 'Rioh Host', corpo: event.data ? event.data.text() : '' };
  }
  const titulo = dados.titulo || 'Rioh Host';
  event.waitUntil(
    self.registration.showNotification(titulo, {
      body: dados.corpo || '',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: dados.tag || undefined,
      renotify: Boolean(dados.tag),
      data: { url: dados.url || '/dashboard' },
      lang: 'pt-BR',
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const destino = new URL((event.notification.data && event.notification.data.url) || '/dashboard', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      for (const janela of janelas) {
        if (janela.url.startsWith(self.location.origin) && 'focus' in janela) {
          return janela.focus().then((j) => (j && 'navigate' in j ? j.navigate(destino) : j));
        }
      }
      return self.clients.openWindow(destino);
    }),
  );
});
