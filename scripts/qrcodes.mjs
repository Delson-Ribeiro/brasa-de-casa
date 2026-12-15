// Gera as imagens dos QR codes de cada mesa na pasta QRCodes/
// Uso: node scripts/qrcodes.mjs [endereço]   ex.: node scripts/qrcodes.mjs http://192.168.0.10:3000
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import QRCode from 'qrcode';
import { mesaToken } from '../lib/mesaToken.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = process.env.PORT || 3000;

export function readConfig() {
  const text = fs.readFileSync(path.join(root, 'data', 'config.js'), 'utf8');
  return {
    mesas: Number(text.match(/mesas:\s*(\d+)/)?.[1] || 20),
    siteUrl: text.match(/siteUrl:\s*'([^']*)'/)?.[1] || '',
  };
}

function segredo() {
  const env = path.join(root, '.env.local');
  const t = fs.existsSync(env) ? fs.readFileSync(env, 'utf8') : '';
  return (t.match(/^NEXTAUTH_SECRET=(.*)$/m)?.[1] || '').trim();
}

export function lanIps() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces()))
    for (const i of list || []) if (i.family === 'IPv4' && !i.internal) out.push({ name, address: i.address });
  return out;
}

export function pickIp(ips) {
  const virtual = /virtual|vethernet|vmware|vbox|wsl|docker|hyper-v|bluetooth|tailscale|zerotier/i;
  const real = ips.filter(i => !virtual.test(i.name));
  const pool = real.length ? real : ips;
  return pool.find(i => i.address.startsWith('192.168.') && !i.address.startsWith('192.168.56.'))
    || pool.find(i => i.address.startsWith('10.'))
    || pool.find(i => /^172\.(1[6-9]|2\d|3[01])\./.test(i.address))
    || pool[0];
}

// arg pode ser um IP ("192.168.0.10"), "ip:porta" ou um endereço completo
export function resolveBase(arg) {
  const cfg = readConfig();
  let v = (arg || cfg.siteUrl || '').trim();
  if (!v) {
    const ip = pickIp(lanIps());
    if (!ip) return null;
    v = ip.address;
  }
  if (!/^https?:\/\//i.test(v)) v = `http://${v}${/:\d+$/.test(v) ? '' : `:${PORT}`}`;
  return v.replace(/\/+$/, '');
}

export async function gerarQrCodes(base) {
  const { mesas } = readConfig();
  const dir = path.join(root, 'QRCodes');
  const key0 = segredo();
  if (!key0) throw new Error('Falta o arquivo .env.local. Abra o INICIAR.bat uma vez antes de gerar os QR codes.');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const key = key0;
  const pad = n => String(n).padStart(2, '0');
  for (let n = 1; n <= mesas; n++) {
    await QRCode.toFile(path.join(dir, `mesa-${pad(n)}.png`), `${base}/mesa/${n}?k=${mesaToken(n, key)}`, { width: 1000, margin: 3, errorCorrectionLevel: 'M' });
  }

  const logo = fs.readFileSync(path.join(root, 'public', 'logo.png')).toString('base64');
  const cards = Array.from({ length: mesas }, (_, i) => `
    <div class="card">
      <img class="logo" src="data:image/png;base64,${logo}" alt="Brasa de Casa">
      <div class="mesa">MESA ${i + 1}</div>
      <img class="qr" src="mesa-${pad(i + 1)}.png" alt="QR code da mesa ${i + 1}">
      <p>Aponte a câmera do celular<br>e faça seu pedido</p>
    </div>`).join('');
  fs.writeFileSync(path.join(dir, 'imprimir.html'), `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>QR codes das mesas</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; margin: 0; background: #fff; color: #3e2116; }
  .top { padding: 12px 16px; background: #fff6e8; border-bottom: 1px solid #ddd; font-size: 14px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6mm; padding: 6mm; }
  .card { border: 3px solid #124e40; border-radius: 16px; text-align: center; padding: 5mm; break-inside: avoid; height: 84mm; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2.5mm; }
  .logo { height: 12mm; margin-bottom: 1mm; }
  .mesa { font-size: 28px; font-weight: 800; color: #84220f; }
  .qr { width: 44mm; height: 44mm; }
  p { margin: 0; font-size: 12px; line-height: 1.35; color: #6f5a4e; }
  @media print { .top { display: none; } .grid { padding: 0; } }
</style></head><body>
<div class="top">Endereço dos QR codes: <b>${base}</b> &nbsp;·&nbsp; Para imprimir: <b>Ctrl + P</b> (6 mesas por folha).</div>
<div class="grid">${cards}</div>
</body></html>`);
  return dir;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = resolveBase(process.argv[2]);
  if (!base) { console.error('Não encontrei o IP do computador. Rode: node scripts/qrcodes.mjs http://SEU-IP:3000'); process.exit(1); }
  const dir = await gerarQrCodes(base);
  console.log(`\nQR codes gerados para ${base}\nPasta: ${dir}\nPara imprimir, abra o arquivo imprimir.html.\n`);
}
