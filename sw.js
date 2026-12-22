/* 포켓몬 심층 탐험대 1.34.0.0 오프라인 플레이(서비스 워커)
   게임 파일: 인터넷이 되면 항상 새로 받고(받은 것은 보관), 안 되면 보관본으로 실행
   배경음악, 아이콘: 한 번 받은 것은 보관본을 씀. version.json은 보관하지 않음(새 버전 확인용) */
const CACHE = 'pmd-cache-1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const keep = (req, res) => { if (res && res.status === 200 && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin || u.pathname.endsWith('/version.json')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => keep('./', res)).catch(() => caches.match('./')));
    return;
  }
  if (r.headers.has('range')) return;   // 부분 요청(audio 태그)은 그대로 통과
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => keep(r, res))));
});
