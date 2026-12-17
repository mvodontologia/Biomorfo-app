// Service worker do Biomorfo IA instalável: na instalação guarda o app inteiro no aparelho e depois
// responde do que está guardado (abre sem internet). Quando o app é publicado de novo, este arquivo
// muda (versão do cache), o navegador guarda a versão nova e apaga a antiga. Os arquivos do caso
// real 001 são guardados na primeira vez que o botão os baixa. Exames do usuário
// nunca passam por aqui: são lidos direto do arquivo escolhido, no próprio aparelho.
const CACHE = "biomorfo-0.1.0.dev0-9cae842304d0";
const FILES = ["./", "fontes/IBMPlexMono-latin-a80b2c.woff2", "fontes/IBMPlexMono-latin-bc87d8.woff2", "fontes/IBMPlexMono-latin-ext-25040c.woff2", "fontes/IBMPlexMono-latin-ext-7963a1.woff2", "fontes/Manrope-latin-ext-a71980.woff2", "fontes/Manrope-latin-f2edea.woff2", "fontes/OFL_ibmplexmono.txt", "fontes/OFL_manrope.txt", "fontes/fontes.css", "icones/apple-touch-icon.png", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-mascaravel-512.png", "index.html", "manifest.webmanifest", "vendor/three/LICENSE.txt", "vendor/three/addons/controls/OrbitControls.js", "vendor/three/addons/environments/RoomEnvironment.js", "vendor/three/three.module.min.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("biomorfo-") && k !== CACHE)
    .map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const caso = /\/caso\d{3}\//.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const key = e.request.mode === "navigate" ? "./" : e.request;
    const hit = await c.match(key, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok && caso) c.put(e.request, res.clone());
    return res;
  }));
});
