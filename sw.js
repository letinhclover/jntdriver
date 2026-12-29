javascript
// PHIÊN BẢN: NETWORK-FIRST (LUÔN TẢI MỚI, KHÔNG KẸT CACHE)
const CACHE_NAME = 'jnt-offline-v1';
const OFFLINE_URL = 'offline.html';

// 1. Khi cài đặt: Lưu sẵn trang offline dự phòng và kích hoạt ngay
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.add(new Request(OFFLINE_URL, { cache: 'reload' })))
    );
    self.skipWaiting();
});

// 2. Khi kích hoạt: Dọn dẹp cache cũ và chiếm quyền điều khiển
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(keyList.map((key) => {
                if (key !== CACHE_NAME) return caches.delete(key);
            }));
        })
    );
    return self.clients.claim();
});

// 3. Khi tải trang: Luôn luôn tải code mới từ mạng, chỉ khi mất mạng mới hiện trang offline
self.addEventListener('fetch', (e) => {
    if (e.request.mode === 'navigate') {
        e.respondWith(
            fetch(e.request).catch(() => caches.match(OFFLINE_URL))
        );
    }
});
