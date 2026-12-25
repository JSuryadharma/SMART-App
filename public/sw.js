// Keeps the app opening when the signal drops: pages come from the network first
// and fall back to the last copy, build files never change so the copy is used.
const CACHE = "smart-v1";
const PAGES = ["/", "/view", "/checklist", "/dashboard"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PAGES)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Stored without the query string: every selection shares one page file.
async function store(url, response) {
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(url.origin + url.pathname, response.clone());
  }
  return response;
}

async function respond(request, url) {
  const key = url.origin + url.pathname;
  if (url.pathname.startsWith("/_next/static/")) {
    return (
      (await caches.match(key)) ?? store(url, await fetch(request))
    );
  }
  try {
    return await store(url, await fetch(request));
  } catch (error) {
    const saved = await caches.match(key);
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // "/__/" is reserved by Firebase Hosting for signing in.
  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/__/")
  ) {
    return;
  }
  event.respondWith(respond(event.request, url));
});
