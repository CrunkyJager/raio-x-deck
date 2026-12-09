// T40: o Raio-X instalável e sem internet. Sem biblioteca: cache por versão do site (o build troca __VERSAO__), então
// cada publicação começa um cache novo e apaga o velho. O que já foi aberto com internet abre sem ela.
// - página (navegação): rede primeiro, cache se estiver sem internet (assim a versão nova chega na hora);
// - arquivos do próprio site (assets com hash, scripts com ?v=, db/ por cor, dados/): cache primeiro;
// - imagens das cartas (Scryfall): cache à parte, que passa de versão em versão, até IMG_MAX imagens;
// - o resto (Firebase, preços, Archidekt): sempre pela rede, nunca guardado.
const VERSAO = '__VERSAO__', SITE = 'raiox-site-' + VERSAO, IMG = 'raiox-img', IMG_MAX = 400;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== SITE && k !== IMG) await caches.delete(k);
  await self.clients.claim();
})()));

async function guarda(nome, req, resp, max) {
  if (!resp || !(resp.ok || resp.type === 'opaque')) return;
  const c = await caches.open(nome); await c.put(req, resp);
  if (max) { const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - max))) await c.delete(k); }
}
async function cachePrimeiro(nome, req, max) {
  const achou = await caches.match(req); if (achou) return achou;
  const r = await fetch(req); guarda(nome, req, r.clone(), max); return r;
}

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  // o aviso de versão (src/versao.ts) pergunta à rede de propósito: sem cache
  if (req.cache === 'no-store' || u.searchParams.has('nc')) return;
  if (req.mode === 'navigate' && u.origin === location.origin) {
    e.respondWith(fetch(req).then(r => { guarda(SITE, req, r.clone()); return r; })
      .catch(async () => (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./')) || Response.error()));
  } else if (u.origin === location.origin) {
    e.respondWith(cachePrimeiro(SITE, req));
  } else if (/(^|\.)scryfall\.(io|com)$/.test(u.hostname) && req.destination === 'image') {
    e.respondWith(cachePrimeiro(IMG, req, IMG_MAX));
  }
});
