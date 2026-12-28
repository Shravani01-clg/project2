
import { Toaster } from '../lib/toast';
import { FloatingContact } from './FloatingContact';
import { Footer } from './Footer';
import { Header } from './Header';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
      <FloatingContact />
      <Toaster />
    </div>
  );
}

export default Layout;
