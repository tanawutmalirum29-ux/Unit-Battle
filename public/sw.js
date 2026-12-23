// File: public/sw.js
// sw.js — Service worker พื้นฐานสำหรับทำให้เว็บติดตั้งเป็นแอปได้ (PWA/TWA)
// แคชเฉพาะไฟล์หน้าตา (html/css/js/icons) เพื่อให้เปิดแอปได้เร็ว/ออฟไลน์ได้บางส่วน
// ส่วน /api/* ปล่อยผ่านเน็ตเวิร์กเสมอ ห้ามแคชเด็ดขาด เพราะเป็นข้อมูลเกมสด (เงิน, กระเป๋า, ผลสุ่ม ฯลฯ)

const CACHE_VERSION = "ub-shell-v21";
const APP_SHELL = [
  "/pages/game.html", "/dist/game.js", "/dist/game.css", "/img/ui/skills.webp",
  "/img/ui/chest.webp", "/img/ui/chest-open.webp", "/img/ui/quest-daily.webp", "/img/ui/quest-weekly.webp",
  "/fonts/kanit-thai-400-normal.woff2", "/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      // ไม่ให้ install ล้มทั้งกระบวนถ้าไฟล์ใดไฟล์หนึ่งโหลดพลาด (เช่นระหว่างพัฒนา ไฟล์ path เปลี่ยน)
      Promise.allSettled(APP_SHELL.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("ub-shell-") && k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.method !== "GET") return; // POST /api/... ฯลฯ ปล่อยผ่านตามปกติเสมอ

  // Admin pages/assets must never be cached or served from an old offline shell.
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { path = url.pathname; }
  if (/(?:^|\/)admin(?:$|[-_.;\/])/i.test(path)) {
    event.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }

  // ข้อมูลเกม/เศรษฐกิจ/ล็อกอิน ต้องสดเสมอ ห้ามแคช
  if (url.origin !== self.location.origin || url.pathname === "/health" || url.pathname.startsWith("/api/")) {
    event.respondWith(fetch(req));
    return;
  }

  // Art is versioned with the shell. Reopening a screen must not wait for
  // revalidation. Never cache failures, live API responses or external URLs.
  if (url.pathname.startsWith('/img/')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION).catch(() => null);
      const cached = await cache?.match(req);
      if (cached) return cached;
      const response = await fetch(req);
      if (cache && response.ok && response.status === 200) {
        event.waitUntil(cache.put(req, response.clone()).catch(() => {}));
      }
      return response;
    })());
    return;
  }

  // ไฟล์หน้าตา: network-first แล้วสำรองด้วยแคช กันเน็ตหลุดหรือ Railway ดีดชั่วคราว
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (!res.ok) return res;
        const resClone = res.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(req, resClone));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
