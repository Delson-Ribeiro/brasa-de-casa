import config from '@/data/config';
import { db } from '@/lib/db';
import { tooMany, ipOf } from '@/lib/limit';
import { mesaTokenOk } from '@/lib/mesaToken.mjs';
import { isStaff } from '@/lib/staff';
import { buildOrder } from '@/lib/pedido';

const FINAL = ['entregue', 'cancelado'];
const dayOf = d => d.toLocaleDateString('en-CA', { timeZone: config.fuso });

// Cliente (ou garçom) envia um pedido
export async function POST(req) {
  const body = await req.json().catch(() => null);
  const order = buildOrder(body);
  if (order.error) return Response.json({ error: order.error }, { status: 400 });

  // Só pede quem tem o QR code da mesa (ou a equipe, já logada no painel)
  if (!(await isStaff()) && !mesaTokenOk(order.mesa, body.k, process.env.NEXTAUTH_SECRET)) {
    return Response.json({ error: 'QR code inválido. Escaneie o QR da sua mesa de novo ou chame o garçom.' }, { status: 403 });
  }

  // Limite por mesa (principal) e por IP (quando existe um túnel informando o IP)
  const ip = ipOf(req);
  if (tooMany(`mesa:${order.mesa}`, 6, 10 * 60 * 1000) || (ip && tooMany(`ip:${ip}`, 20, 10 * 60 * 1000))) {
    return Response.json({ error: 'Muitos pedidos seguidos nesta mesa. Chame o garçom.' }, { status: 429 });
  }

  const saved = await db(data => {
    const now = new Date();
    if (data.day !== dayOf(now)) { data.day = dayOf(now); data.counter = 0; } // numeração recomeça todo dia
    const week = Date.now() - 7 * 24 * 3600 * 1000;
    data.orders = data.orders.filter(o => Date.parse(o.criadoEm) > week);
    const o = { id: crypto.randomUUID(), numero: ++data.counter, ...order, status: 'novo', criadoEm: now.toISOString(), atualizadoEm: now.toISOString() };
    data.orders.push(o);
    return o;
  });
  return Response.json({ id: saved.id, numero: saved.numero, status: saved.status, total: saved.total }, { status: 201 });
}

// Equipe: lista pedidos em andamento e os finalizados nas últimas 6 horas
export async function GET() {
  if (!(await isStaff())) return Response.json({ error: 'Não autorizado.' }, { status: 401 });
  const orders = await db(data => {
    const since = Date.now() - 6 * 3600 * 1000;
    return data.orders
      .filter(o => !FINAL.includes(o.status) || Date.parse(o.atualizadoEm) > since)
      .sort((a, b) => Date.parse(a.criadoEm) - Date.parse(b.criadoEm));
  }, false);
  return Response.json({ orders, agora: Date.now() });
}
