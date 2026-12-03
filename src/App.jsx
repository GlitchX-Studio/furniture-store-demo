import { lazy, Suspense, useEffect } from 'react';
import { startMotion } from './utils/motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import ProductDetail from './pages/ProductDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import Helpline from './pages/Helpline';
import NotFound from './pages/NotFound';

// Loaded only when someone opens /admin, so shoppers never download it.
const Admin = lazy(() => import('./pages/Admin'));

/** App shell: navbar, routed page content, footer and floating widgets. */
export default function App() {
  const isAdmin = useLocation().pathname.startsWith('/admin');
  useEffect(() => (isAdmin ? undefined : startMotion()), [isAdmin]);
  if (isAdmin) return <Suspense><Admin /></Suspense>;
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:productId" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/helpline" element={<Helpline />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
