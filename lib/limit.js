// Limites simples em memória.
const g = globalThis;
g.__brasaHits ||= new Map();

// IP real do visitante, quando há um túnel/proxy na frente. Sem isso, retorna null.
export const ipOf = req =>
  req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || null;

export function tooMany(key, max, windowMs) {
  const now = Date.now();
  const hits = (g.__brasaHits.get(key) || []).filter(t => now - t < windowMs);
  hits.push(now);
  g.__brasaHits.set(key, hits);
  if (g.__brasaHits.size > 5000) g.__brasaHits.clear();
  return hits.length > max;
}
