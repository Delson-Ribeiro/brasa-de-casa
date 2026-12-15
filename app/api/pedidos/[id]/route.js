import { db } from '@/lib/db';
import { isStaff } from '@/lib/staff';
import { STATUS, buildOrder } from '@/lib/pedido';

// Cliente acompanha o próprio pedido (o id é um código aleatório difícil de adivinhar)
export async function GET(_req, ctx) {
  const { id } = await ctx.params;
  const o = await db(data => data.orders.find(x => x.id === id), false);
  if (!o) return Response.json({ error: 'Pedido não encontrado.' }, { status: 404 });
  return Response.json({ numero: o.numero, mesa: o.mesa, nome: o.nome, status: o.status });
}

// Equipe muda o status
export async function PATCH(req, ctx) {
  if (!(await isStaff())) return Response.json({ error: 'Não autorizado.' }, { status: 401 });
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));

  // Edição do conteúdo do pedido (mesa, nome, observações e itens)
  if (body.edit) {
    const built = buildOrder(body.edit, { ignoreAvail: true });
    if (built.error) return Response.json({ error: built.error }, { status: 400 });
    const o = await db(data => {
      const x = data.orders.find(y => y.id === id);
      if (x) {
        const now = new Date().toISOString();
        Object.assign(x, { mesa: built.mesa, nome: built.nome, obs: built.obs, itens: built.itens, total: built.total, editadoEm: now, atualizadoEm: now });
      }
      return x;
    });
    if (!o) return Response.json({ error: 'Pedido não encontrado.' }, { status: 404 });
    return Response.json({ ok: true });
  }

  const { status } = body;
  if (!STATUS.includes(status)) return Response.json({ error: 'Status inválido.' }, { status: 400 });
  const o = await db(data => {
    const x = data.orders.find(y => y.id === id);
    if (x) { x.status = status; x.atualizadoEm = new Date().toISOString(); }
    return x;
  });
  if (!o) return Response.json({ error: 'Pedido não encontrado.' }, { status: 404 });
  return Response.json({ ok: true });
}
