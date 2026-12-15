import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'brasa_staff';

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export const staffConfigured = () => Boolean(process.env.STAFF_PIN);

export function staffToken() {
  const pin = process.env.STAFF_PIN;
  if (!pin) return null;
  return crypto.createHmac('sha256', process.env.NEXTAUTH_SECRET || 'brasa').update(pin).digest('hex');
}

export const pinOk = pin => staffConfigured() && safeEqual(pin, process.env.STAFF_PIN);

export async function isStaff() {
  const token = staffToken();
  if (!token) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  return Boolean(value) && safeEqual(value, token);
}
