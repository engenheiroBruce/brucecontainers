// Entrega video e audio em partes (HTTP 206). O Safari do iPhone exige isso e o Pages nao faz sozinho.
export async function onRequest({ request, next, waitUntil }) {
  const faixa = request.headers.get("Range");
  if (request.method !== "GET" || !faixa) return next();
  const m = /^bytes=(\d*)-(\d*)$/.exec(faixa.trim());
  if (!m || (!m[1] && !m[2])) return next();

  const u = new URL(request.url), chave = u.origin + u.pathname, cache = caches.default;
  const pronto = await cache.match(new Request(chave, { headers: { Range: faixa } })).catch(() => null);
  if (pronto && pronto.status === 206) return pronto;

  const r = await next(new Request(chave));
  if (r.status !== 200) return r;
  const dados = await r.arrayBuffer(), total = dados.byteLength;
  const cab = new Headers(r.headers);
  cab.delete("Content-Encoding");
  cab.set("Accept-Ranges", "bytes");

  const inteiro = new Headers(cab);
  inteiro.set("Content-Length", String(total));
  inteiro.set("Cache-Control", "public, max-age=3600");
  waitUntil(cache.put(chave, new Response(dados, { headers: inteiro })).catch(() => {}));

  let ini, fim;
  if (m[1]) { ini = Number(m[1]); fim = m[2] ? Math.min(Number(m[2]), total - 1) : total - 1; }
  else { ini = Math.max(total - Number(m[2]), 0); fim = total - 1; }
  if (ini >= total || ini > fim) {
    cab.delete("Content-Length"); cab.set("Content-Range", `bytes */${total}`);
    return new Response(null, { status: 416, headers: cab });
  }
  cab.set("Content-Range", `bytes ${ini}-${fim}/${total}`);
  cab.set("Content-Length", String(fim - ini + 1));
  return new Response(new Uint8Array(dados, ini, fim - ini + 1), { status: 206, headers: cab });
}
