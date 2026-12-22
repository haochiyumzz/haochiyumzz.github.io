const CACHE = "ailab-web-mobilequiz1";
const FILES = ["/mobile-quiz.js", "/mobile-quiz.css", "/", "/app.js", "/application.css", "/application.js", "/data/extra-debug-test.js", "/data/extra-linux-git.js", "/data/extra-numpy.js", "/data/extra-pandas.js", "/data/extra-project.js", "/data/extra-python-core.js", "/data/lesson-agent.js", "/data/lesson-ai-eng.js", "/data/lesson-backend.js", "/data/lesson-llm-rag.js", "/data/meta.js", "/data/review.js", "/data/topic-01.js", "/data/topic-02.js", "/data/topic-03.js", "/data/topic-04.js", "/data/topic-05.js", "/data/topic-06.js", "/data/topic-07.js", "/data/topic-08.js", "/data/topic-09.js", "/data/topic-10.js", "/data/topic-11.js", "/data/topic-12.js", "/data/topic-13.js", "/data/topic-14.js", "/data/topic-15.js", "/data/topic-16.js", "/icon-192.png", "/icon-512.png", "/index.html", "/learning-orbit.svg", "/learning-ui.css", "/learning-ui.js", "/manifest.webmanifest", "/style.css", "/sync.js", "/warm-orbit.svg", "/warm-theme.css", "/warm-theme.js", "/web-ui.css", "/web-ui.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith('ailab-web-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.startsWith('/api/')) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.match('/')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
