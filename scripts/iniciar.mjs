// Prepara e liga o sistema da loja: configuração, build, QR codes e servidor.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { gerarQrCodes, resolveBase, lanIps, readConfig } from './qrcodes.mjs';
import { iniciarPortaoPublico } from './publico.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const PORT = process.env.PORT || 3000;
const PORTA_PUBLICA = Number(process.env.PORTA_PUBLICA || 3001);
const next = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
const line = '─'.repeat(60);

const getEnv = (t, k) => (t.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1] || '').trim();
function setEnv(updates) {
  const file = path.join(root, '.env.local');
  let t = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : fs.readFileSync(path.join(root, '.env.example'), 'utf8');
  for (const [k, v] of Object.entries(updates)) {
    const re = new RegExp(`^${k}=.*$`, 'm');
    t = re.test(t) ? t.replace(re, `${k}=${v}`) : `${t.trimEnd()}\n${k}=${v}\n`;
  }
  fs.writeFileSync(file, t);
}

async function configurar() {
  const file = path.join(root, '.env.local');
  const t = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const up = {};
  if (!getEnv(t, 'NEXTAUTH_SECRET')) up.NEXTAUTH_SECRET = crypto.randomBytes(32).toString('hex');
  if (!getEnv(t, 'NEXTAUTH_URL')) up.NEXTAUTH_URL = `http://localhost:${PORT}`;
  let pin = getEnv(t, 'STAFF_PIN');
  if (!pin) {
    console.log('\nPrimeira vez: vamos criar o PIN que a cozinha e os garçons usam para entrar.');
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    while (!/^\d{6,}$/.test(pin)) pin = (await rl.question('Digite um PIN só com números, mínimo 6 dígitos: ')).trim();
    rl.close();
    up.STAFF_PIN = pin;
    console.log(`\nPIN salvo. Anote: ${pin}\n(para trocar depois, edite o arquivo .env.local)`);
  }
  if (Object.keys(up).length) setEnv(up);
}

function run(args, nome) {
  const r = spawnSync(process.execPath, args, { stdio: 'inherit', cwd: root });
  if (r.status !== 0) { console.error(`\nERRO ao ${nome}. Tire uma foto desta tela e mande para quem está ajudando.`); process.exit(1); }
}

console.log(`\n${line}\n  BRASA DE CASA — iniciando\n${line}`);
if (Number(process.versions.node.split('.')[0]) < 20) {
  console.error(`\nSeu Node.js é o ${process.version}. Instale a versão LTS em https://nodejs.org e tente de novo.`);
  process.exit(1);
}

await configurar();

console.log('\nPreparando o site (pode levar cerca de 1 minuto)...\n');
run([next, 'build'], 'preparar o site');

const base = resolveBase(process.argv[2]);
if (!base) {
  console.error('\nNão achei o endereço do computador na rede. Conecte no Wi-Fi/cabo e tente de novo.');
  process.exit(1);
}
let qrDir;
try { qrDir = await gerarQrCodes(base); }
catch (e) { console.error(`\nERRO ao gerar os QR codes: ${e.message}`); process.exit(1); }
const publico = /^https:\/\//.test(readConfig().siteUrl);
const outros = lanIps().filter(i => !base.includes(i.address));

console.log(`
${line}
  TUDO PRONTO. Deixe esta janela aberta enquanto a loja funcionar.
${line}

  Cozinha e garçons (tablet/celular, no mesmo Wi-Fi):
      ${base}/cozinha        (entram com o PIN)

  Neste computador:
      http://localhost:${PORT}/cozinha

  QR codes das mesas (imagens e folha para imprimir):
      ${qrDir}
      → abra o arquivo imprimir.html e use Ctrl+P

  Os QR codes apontam para: ${base}
  ${publico
    ? `PEDIDOS PELO 4G ATIVADOS. Endereço público nos QR codes: ${base}
  O túnel (Tailscale ou Cloudflare) deve apontar para a porta ${PORTA_PUBLICA}, e NUNCA para a ${PORT}.`
    : `Modo Wi-Fi da loja: o QR só abre no Wi-Fi da loja.
  Para pedidos pelo 4G, veja o passo a passo no README (siteUrl em data/config.js).`}
  ${outros.length && !publico ? `(Outros endereços deste PC: ${outros.map(i => i.address).join(', ')}. Se o QR não abrir no celular, rode  INICIAR.bat ${outros[0].address})` : ''}
${line}
`);

iniciarPortaoPublico({ porta: PORTA_PUBLICA, destino: Number(PORT) });
const srv = spawn(process.execPath, [next, 'start', '-p', String(PORT)], { stdio: 'inherit', cwd: root });
srv.on('exit', code => process.exit(code ?? 0));
