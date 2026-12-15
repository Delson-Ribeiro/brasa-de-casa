import Link from 'next/link';
import config from '@/data/config';

export default function Footer() {
  const contatos = [
    config.telefone && `📞 ${config.telefone}`,
    config.endereco && `📍 ${config.endereco}`,
    config.horario && `🕐 ${config.horario}`,
  ].filter(Boolean);
  const temContato = contatos.length || config.whatsapp || config.instagram;

  return (
    <footer>
      <div className="footer-grid">
        <div className="f-brand">
          <div className="f-logo"><img src="/logo.png" alt="Brasa de Casa" /></div>
          <p>Hambúrgueres com blend de 140g, queijo prato e maionese de churrasco.</p>
        </div>

        {temContato ? (
          <div className="f-col">
            <h4>Contato</h4>
            {contatos.map(c => <p key={c}>{c}</p>)}
            {config.whatsapp && <a href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noreferrer">💬 WhatsApp</a>}
            {config.instagram && <a href={`https://instagram.com/${config.instagram}`} target="_blank" rel="noreferrer">📸 @{config.instagram}</a>}
          </div>
        ) : <div />}

        <div className="f-col">
          <h4>Navegação</h4>
          <Link href="/">Home</Link>
          <Link href="/cardapio">Cardápio</Link>
          <Link href="/carrinho">Pedido</Link>
        </div>
      </div>

      <div className="f-bottom">
        <span>© Desenvolvido por Delson Ataíde.</span>
      </div>
    </footer>
  );
}
