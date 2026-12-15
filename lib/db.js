// Armazenamento simples em arquivo JSON. Serve para UM servidor rodando o site
// (computador da loja ou VPS). Não use em hospedagem sem disco persistente (ex.: Vercel).
import fs from 'node:fs/promises';
import path from 'node:path';

const FILE = process.env.ORDERS_FILE || path.join(process.cwd(), '.data', 'pedidos.json');
const g = globalThis;
g.__brasaQueue ||= Promise.resolve();

async function read() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return { day: '', counter: 0, orders: [] };
    throw e;
  }
}

async function write(data) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data));
  try {
    await fs.rename(tmp, FILE);
  } catch {
    // OneDrive/antivírus às vezes travam o rename no Windows
    await fs.writeFile(FILE, JSON.stringify(data));
  }
}

// Uma operação por vez, para dois pedidos simultâneos não se sobrescreverem.
export function db(fn, save = true) {
  const run = g.__brasaQueue.then(async () => {
    const data = await read();
    const result = await fn(data);
    if (save) await write(data);
    return result;
  });
  g.__brasaQueue = run.catch(() => {});
  return run;
}
