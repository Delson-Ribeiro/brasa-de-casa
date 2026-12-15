// Portão público: é a ÚNICA porta que o túnel (Tailscale/Cloudflare) deve expor.
// Só deixa passar o essencial para o cliente: ver o cardápio, enviar e acompanhar o pedido.
// Painel da cozinha, login, administração e tudo mais respondem "não encontrado".
import http from 'node:http';

const GET_OK = [
  /^\/$/,
  /^\/cardapio\/?$/,
  /^\/carrinho\/?$/,
  /^\/mesa\/\d{1,3}\/?$/,
  /^\/_next\/static\/[\w\-./%@~]+$/,
  /^\/(logo|icon)\.png$/,
  /^\/favicon\.ico$/,
  /^\/api\/pedidos\/[0-9a-f-]{36}$/,   // cliente acompanha o próprio pedido
  /^\/api\/auth\/session$/,            // consulta de sessão (sempre vazia para o público)
];
const POST_OK = [/^\/api\/pedidos$/];  // enviar pedido
const SEM_REPASSE = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer', 'transfer-encoding', 'upgrade', 'cookie', 'authorization']);
const MAX_BODY = 20_000;

export function permitido(method, rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.startsWith('/') || rawUrl.startsWith('//')) return false;
  const pathname = rawUrl.split('?')[0];
  if (/\.\.|%2e|%2f|%5c|\\|\0/i.test(pathname)) return false;   // nada de truques de caminho
  if (method === 'GET' || method === 'HEAD') return GET_OK.some(r => r.test(pathname));
  if (method === 'POST') return POST_OK.some(r => r.test(pathname));
  return false;
}

export function iniciarPortaoPublico({ porta, destino }) {
  const server = http.createServer((req, res) => {
    if (!permitido(req.method, req.url)) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      return res.end('Não encontrado.');
    }

    const headers = {};
    for (const [k, v] of Object.entries(req.headers)) if (!SEM_REPASSE.has(k)) headers[k] = v;
    headers['x-forwarded-for'] ||= req.socket.remoteAddress;

    const up = http.request({ host: '127.0.0.1', port: destino, method: req.method, path: req.url, headers }, r => {
      res.writeHead(r.statusCode, r.headers);
      r.pipe(res);
    });
    up.on('error', () => {
      if (!res.headersSent) res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Sistema indisponível no momento. Chame o garçom.');
    });

    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > MAX_BODY) { up.destroy(); res.writeHead(413); res.end(); req.destroy(); }
    });
    req.pipe(up);
  });

  server.on('error', e => console.error(`\nAviso: não consegui abrir a porta pública ${porta} (${e.code}). Ela já está em uso?`));
  server.listen(porta, '127.0.0.1');   // só o túnel (neste computador) alcança esta porta
  return server;
}
