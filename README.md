# Brasa de Casa

Cardápio e pedidos da hamburgueria, em Next.js.

- **Cliente:** escaneia o QR code da mesa, escolhe os itens na aba **Pedido** e envia. Acompanha o status (Recebido, Preparando, Pronto, Entregue).
- **Cozinha e garçons:** painel em `/cozinha` (protegido por PIN) com os pedidos chegando em tempo real, aviso sonoro e botões de status.
- **QR codes:** o `INICIAR.bat` gera as imagens e a folha de impressão na pasta `QRCodes`, um QR por mesa.

## Como abrir (Windows)

1. Instale o **Node.js** (versão LTS) em https://nodejs.org, se ainda não tiver.
2. Dê dois cliques em **`INICIAR.bat`**.
   - Na primeira vez ele instala o sistema (precisa de internet) e pede para você criar o **PIN** da cozinha e dos garçons (só números, mínimo 6 dígitos).
   - Depois ele prepara o site, descobre o endereço do computador e gera os QR codes.
3. Quando aparecer **TUDO PRONTO**, o sistema está no ar. **Deixe a janela aberta** enquanto a loja funciona. Para desligar, feche a janela.

Se o Windows perguntar sobre o **Firewall**, clique em **Permitir** (redes privadas). Sem isso os celulares não conseguem abrir.

## QR codes das mesas

O `INICIAR.bat` cria a pasta **`QRCodes`** com:
- `mesa-01.png`, `mesa-02.png`, ...: a imagem do QR de cada mesa;
- **`imprimir.html`**: folha pronta com logo e número da mesa, 6 por página. Abra no navegador e use **Ctrl + P**.

Cada QR leva um **código secreto da mesa**. Sem ele, ninguém consegue enviar pedidos, mesmo conhecendo o endereço do site. QR codes feitos por versões antigas do projeto **não funcionam mais**: imprima os novos.
Se mudar o número de mesas ou o endereço do site (`siteUrl`), abra o `INICIAR.bat` e imprima os QR codes de novo.

Sem `siteUrl`, o QR guarda o IP do computador (ex.: `http://192.168.0.10:3000`) e só abre no **Wi-Fi da loja**. Se esse IP mudar, os QR antigos deixam de funcionar. Peça ao técnico do roteador para fixar um **IP fixo** no computador. Se o computador tiver mais de uma rede e o QR sair com o endereço errado, rode `INICIAR.bat 192.168.0.10` (com o IP certo). `GERAR-QRCODES.bat` refaz só as imagens.

## Pedidos pelo 4G (cliente fora do Wi-Fi da loja)

O sistema tem **duas portas**:
- **3000** (completa): painel da cozinha, uso interno da loja. **Nunca** exponha esta porta na internet.
- **3001** (pública): só deixa o cliente ver o cardápio, enviar o pedido e acompanhá-lo. Cozinha, login e administração respondem "não encontrado". Esta é a única porta que o túnel deve expor.

Passo a passo com o **Tailscale Funnel** (gratuito):

1. Crie uma conta gratuita em tailscale.com e instale o Tailscale no computador da loja (tailscale.com/download). Entre com a conta.
2. No painel da conta (login.tailscale.com/admin/dns), ative **MagicDNS** e **HTTPS Certificates**.
3. Abra o PowerShell e rode: `tailscale funnel --bg 3001`
   - Na primeira vez ele mostra um link para você aprovar o uso do Funnel. Abra, aprove e rode o comando de novo.
   - Se o seu Tailscale não aceitar `--bg`, rode `tailscale funnel 3001` e deixe a janela aberta.
   - Ele mostra o endereço público, parecido com `https://loja.tail1234.ts.net`. Para rever depois: `tailscale funnel status`.
4. Abra `data/config.js` e coloque esse endereço: `siteUrl: 'https://loja.tail1234.ts.net'`. Salve.
5. Feche e abra o `INICIAR.bat`. A janela deve dizer **PEDIDOS PELO 4G ATIVADOS**. Imprima os QR codes novos.
6. **Teste com o Wi-Fi do celular desligado** (só 4G): escaneie um QR e faça um pedido; ele deve aparecer no `/cozinha`. Tente abrir `ENDEREÇO-PÚBLICO/cozinha`: deve aparecer "Não encontrado".

Para desligar o acesso pela internet: `tailscale funnel reset` e apague o `siteUrl` do `data/config.js`.
O Funnel está em beta e tem limite de banda, o que é suficiente para pedidos de texto. O computador precisa ficar ligado, com internet e com o Tailscale ativo.

## Uso no dia a dia

- **Cozinha e garçons:** abrem `http://IP-DO-COMPUTADOR:3000/cozinha` no tablet ou celular (o endereço aparece na janela do `INICIAR.bat`), entram com o PIN e tocam em **Ligar som** uma vez. Isso só funciona no Wi-Fi da loja.
- **Garçom fazendo pedido sem QR:** entre no `/cozinha` uma vez (vale 12 horas) e depois monte o pedido normalmente na aba **Pedido**, escolhendo a mesa.
- **Cliente:** escaneia o QR da mesa, escolhe os itens, abre a aba **Pedido** e envia.

## O que editar

| Para mudar | Arquivo |
|---|---|
| WhatsApp, endereço, horário, taxa de entrega, pagamentos, número de mesas | `data/config.js` |
| Itens, preços, esgotados (`avail: false`) | `data/products.js` |
| Logo | `public/logo.png` |
| PIN da equipe | `STAFF_PIN` no arquivo `.env.local` |

Depois de mudar o cardápio ou a configuração, feche e abra o `INICIAR.bat` de novo. Se mudar o número de mesas, imprima os QR codes novamente.
Pedidos de **entrega e retirada** continuam saindo pelo WhatsApp (ou copiados, se não houver número).

## Onde ficam os pedidos

No arquivo `.data/pedidos.json` do projeto (ou no caminho de `ORDERS_FILE`). Pedidos com mais de 7 dias são apagados sozinhos.
Isso funciona com **um** servidor rodando. Hospedagens sem disco permanente (como a Vercel) **não** servem para o painel de pedidos; para publicar na internet use um servidor com disco (VPS, Render com disco, etc.) ou troque `lib/db.js` por um banco de dados.

## O que editar

| Para mudar | Arquivo |
|---|---|
| WhatsApp, endereço, horário, taxa de entrega, pagamentos, número de mesas | `data/config.js` |
| Itens, preços, esgotados (`avail: false`) | `data/products.js` |
| Logo | `public/logo.png` |
| PIN da equipe | `STAFF_PIN` no `.env.local` |

Pedidos de **entrega e retirada** continuam saindo pelo WhatsApp (ou copiados, se não houver número).

## Login e painel administrativo antigos

`/login` e `/admin` dependem de um servidor externo que não faz parte deste projeto (`NEXT_PUBLIC_API_URL`). O painel que a equipe usa é o `/cozinha`.
