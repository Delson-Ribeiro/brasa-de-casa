// Validação do pedido no servidor: preços e itens vêm SEMPRE do cardápio,
// nunca do que o navegador mandou.
import config from '@/data/config';
import products from '@/data/products';
import { byId, extrasList, unitPrice, subtotal } from '@/lib/cart';

export const STATUS = ['novo', 'preparando', 'pronto', 'entregue', 'cancelado'];

const fail = error => ({ error });

function cleanExtras(extras) {
  const out = {};
  if (!extras || typeof extras !== 'object') return out;
  for (const key of Object.keys(extras).slice(0, 20)) {
    const q = extras[key];
    if (Number.isInteger(q) && q >= 1 && q <= 10 && extrasList({ [key]: q }).length) out[key] = q;
  }
  return out;
}

export function buildOrder(body, { ignoreAvail = false } = {}) {
  const mesa = Number(body?.mesa);
  if (!Number.isInteger(mesa) || mesa < 1 || mesa > config.mesas) return fail('Mesa inválida.');
  if (!Array.isArray(body.itens) || body.itens.length < 1 || body.itens.length > 30) return fail('Pedido vazio.');

  const cart = [];
  for (const raw of body.itens) {
    const p = byId(raw?.id);
    if (!p || p.cat === 'adicional') return fail('Item inválido no pedido.');
    if (!p.avail && !ignoreAvail) return fail(`"${p.name}" está esgotado. Remova do pedido.`);
    if (!Number.isInteger(raw.qty) || raw.qty < 1 || raw.qty > 20) return fail('Quantidade inválida.');
    let choice = '';
    if (p.choices) {
      choice = typeof raw.choice === 'string' ? raw.choice : '';
      if (!p.choices.includes(choice)) return fail(`Escolha o sabor de "${p.name}".`);
    }
    cart.push({ id: p.id, qty: raw.qty, extras: cleanExtras(raw.extras), choice });
  }

  const nome = String(body.nome || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (nome.length < 2) return fail('Informe o nome de quem está pedindo.');

  return {
    mesa,
    nome,
    obs: String(body.obs || '').trim().slice(0, 300),
    total: subtotal(cart),
    itens: cart.map(i => ({
      nome: byId(i.id).name,
      escolha: i.choice || undefined,
      pid: i.id,
      emap: i.extras,
      qty: i.qty,
      preco: unitPrice(i),
      extras: extrasList(i.extras).map(e => ({ nome: e.name, qty: e.qty })),
    })),
  };
}

// Converte uma linha salva do pedido de volta para o formato do editor.
// Pedidos antigos (sem pid/emap) são reconhecidos pelo nome.
export function linhaParaEdicao(l) {
  const p = l.pid != null ? byId(l.pid) : products.find(x => x.name === l.nome);
  if (!p) return null;
  let extras = l.emap;
  if (!extras) {
    extras = {};
    for (const e of l.extras || []) {
      const g = products.find(a => a.cat === 'adicional' && a.options?.includes(e.nome));
      if (g) extras[`${g.id}:${e.nome}`] = e.qty;
    }
  }
  return { id: p.id, qty: l.qty, extras: { ...extras }, choice: l.escolha || '' };
}
