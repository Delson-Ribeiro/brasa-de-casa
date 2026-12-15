// Código secreto de cada mesa, embutido no QR code (/mesa/5?k=...).
// Quem não tem o QR não consegue enviar pedidos, mesmo conhecendo o endereço do site.
import crypto from 'node:crypto';

export function mesaToken(n, secret) {
  return crypto.createHmac('sha256', secret || 'brasa-dev').update(`mesa-${n}`).digest('hex').slice(0, 20);
}

export function mesaTokenOk(n, token, secret) {
  if (typeof token !== 'string') return false;
  const a = Buffer.from(mesaToken(n, secret)), b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
