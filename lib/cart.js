import products, { categories } from '@/data/products';

export const money = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const byId = id => products.find(p => p.id === id);
export const iconOf = p => categories.find(c => c.value === p.cat)?.icon;
export const extraGroups = () => products.filter(p => p.cat === 'adicional' && p.avail);

// extras: { 'idDoAdicional:Opção': quantidade }
export function extrasList(extras = {}) {
  return Object.entries(extras).flatMap(([key, qty]) => {
    const [id, option] = key.split(':');
    const p = byId(Number(id));
    return p && p.avail && p.options?.includes(option) && qty > 0 ? [{ name: option, qty, price: p.price }] : [];
  });
}

// Soma em centavos para não acumular erro de arredondamento
const cents = v => Math.round(v * 100);
export function unitPrice(item) {
  const p = byId(item.id);
  return extrasList(item.extras).reduce((s, e) => s + cents(e.price) * e.qty, cents(p.price)) / 100;
}
export const subtotal = cart => cart.reduce((s, i) => s + cents(unitPrice(i)) * i.qty, 0) / 100;

export const lineKey = (id, extras = {}, choice = '') =>
  [id, ...Object.keys(extras).sort().map(k => `${k}x${extras[k]}`)].join('|') + (choice ? `#${choice}` : '');

export function orderText(cart, form, fee) {
  const mesa = form.tipo === 'mesa';
  const lines = [mesa ? `*Pedido — MESA ${form.mesa}*` : '*Novo pedido — Brasa de Casa*', ''];
  cart.forEach(i => {
    lines.push(`${i.qty}x ${byId(i.id).name}${i.choice ? ` (${i.choice})` : ''} — ${money(unitPrice(i) * i.qty)}`);
    extrasList(i.extras).forEach(e => lines.push(`   + ${e.qty}x ${e.name} (por item)`));
  });
  const sub = subtotal(cart);
  const delivery = form.tipo === 'entrega';
  lines.push('', `Subtotal: ${money(sub)}`);
  if (delivery) lines.push(`Entrega: ${fee === null ? 'a combinar' : money(fee)}`);
  lines.push(`*Total: ${money(sub + (delivery ? fee || 0 : 0))}${delivery && fee === null ? ' + entrega' : ''}*`, '');
  if (mesa) {
    if (form.nome.trim()) lines.push(`Cliente: ${form.nome.trim()}`);
  } else {
    lines.push(`Nome: ${form.nome.trim()}`, delivery ? `Endereço: ${form.endereco.trim()}` : 'Retirada no local', `Pagamento: ${form.pagamento}`);
  }
  if (form.obs.trim()) lines.push(`Observações: ${form.obs.trim()}`);
  return lines.join('\n');
}
