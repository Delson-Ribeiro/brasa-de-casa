import { COOKIE, isStaff, pinOk, staffConfigured, staffToken } from '@/lib/staff';
import { tooMany, ipOf } from '@/lib/limit';
import { cookies } from 'next/headers';

export async function GET() {
  return Response.json({ ok: await isStaff(), configured: staffConfigured() });
}

export async function POST(req) {
  if (!staffConfigured()) return Response.json({ error: 'STAFF_PIN não está definido no .env.local.' }, { status: 503 });
  if (tooMany(`login:${ipOf(req) || 'local'}`, 8, 10 * 60 * 1000)) return Response.json({ error: 'Muitas tentativas. Aguarde alguns minutos.' }, { status: 429 });
  const { pin } = await req.json().catch(() => ({}));
  if (!pinOk(pin ?? '')) return Response.json({ error: 'PIN incorreto.' }, { status: 401 });
  const https = req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:';
  (await cookies()).set(COOKIE, staffToken(), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 12, secure: https });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
