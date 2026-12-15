import './globals.css';
import Header    from '@/components/Header';
import Footer    from '@/components/Footer';
import Toast     from '@/components/Toast';
import CartBar   from '@/components/CartBar';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'Brasa de Casa — Hamburgueria',
  description: 'Cardápio e pedidos da hamburgueria Brasa de Casa.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>
          <Header />
          <Toast />
          <main>{children}</main>
          <Footer />
          <CartBar />
        </Providers>
      </body>
    </html>
  );
}
