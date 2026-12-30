import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout({ children }) {
  return (
    <div className="fs-app-shell">
      <Navbar />
      <main className="fs-main">{children}</main>
      <Footer />
    </div>
  );
}
