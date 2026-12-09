import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { COMPANY_INFO, PrimaryProduct } from './data/catalogue';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { EnquiryDrawer } from './components/layout/EnquiryDrawer';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { CatalogueSection } from './components/sections/CatalogueSection';
import { Showroom3DSection } from './components/sections/Showroom3DSection';
import { SpecificationsSection } from './components/sections/SpecificationsSection';
import { ScissorsGraspersSection } from './components/sections/ScissorsGraspersSection';
import { ThreeMmInsertsSection } from './components/sections/ThreeMmInsertsSection';
import { ContactSection } from './components/sections/ContactSection';
import { ProductDetailModal } from './components/modals/ProductDetailModal';
import { CataloguePlateModal } from './components/modals/CataloguePlateModal';
import { EnquiryLineItem, getWhatsAppUrl } from './utils/whatsapp';
import { useCatalogueData } from './hooks/useCatalogueData';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const [routePath, setRoutePath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );

  useEffect(() => {
    const onPop = () => setRoutePath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateTo = (path: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      setRoutePath(path);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const {
    primaryProducts,
    scissorsGraspers,
    threeMmInserts,
    reloadCatalogue,
  } = useCatalogueData();

  const [introActive, setIntroActive] = useState(true);
  const [showroomProductId, setShowroomProductId] = useState<string>(primaryProducts[0]?.id || 'rs-01');
  const [modalProduct, setModalProduct] = useState<PrimaryProduct | null>(null);
  const [plateModal, setPlateModal] = useState<{
    title: string;
    subtitle: string;
    image: string;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [enquiryItems, setEnquiryItems] = useState<EnquiryLineItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showroomProduct =
    primaryProducts.find((p) => p.id === showroomProductId) ?? primaryProducts[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const addEnquiryLine = (name: string, spec: string, id: string, code?: string) => {
    setEnquiryItems((prev) => {
      const existing = prev.find((item) => item.id === id);
      if (existing) {
        return prev.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { id, code, name, spec, quantity: 1 }];
    });
    showToast(`Added ${code ? `${code} ` : ''}${name} to Enquiry List`);
  };

  const handleAddProductEnquiry = (product: PrimaryProduct) => {
    addEnquiryLine(
      product.name,
      `Size: ${product.size}, Length: ${product.length}`,
      product.id,
      product.code,
    );
  };

  const handleAddQuickCode = (code: string) => {
    const product = primaryProducts.find((p) => p.code === code);
    if (product) handleAddProductEnquiry(product);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setEnquiryItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (id: string) => {
    setEnquiryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleViewProduct = (product: PrimaryProduct) => {
    setShowroomProductId(product.id);
    setModalProduct(product);
  };

  if (routePath.startsWith('/admin')) {
    return (
      <AdminPage
        onBackToSite={() => navigateTo('/')}
        onCatalogueChanged={reloadCatalogue}
      />
    );
  }

  const totalCount = enquiryItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100">
      <Navbar enquiryCount={totalCount} onOpenEnquiryDrawer={() => setDrawerOpen(true)} />

      <main>
        <HeroSection
          onInspectProduct={handleViewProduct}
          onIntroStateChange={setIntroActive}
        />
        <AboutSection />
        <CatalogueSection
          products={primaryProducts}
          onViewProduct={handleViewProduct}
          onAddEnquiry={handleAddProductEnquiry}
        />
        <Showroom3DSection
          products={primaryProducts}
          selectedProduct={showroomProduct}
          onSelectProduct={(prod) => setShowroomProductId(prod.id)}
          onAddEnquiry={handleAddProductEnquiry}
        />
        <SpecificationsSection
          products={primaryProducts}
          onInspectProduct={handleViewProduct}
        />
        <ScissorsGraspersSection
          items={scissorsGraspers}
          onAddInsertEnquiry={(name, spec, id) => addEnquiryLine(name, spec, id)}
          onOpenPlate={(title, subtitle, image) => setPlateModal({ title, subtitle, image })}
        />
        <ThreeMmInsertsSection
          products={primaryProducts}
          inserts={threeMmInserts}
          onAddInsertEnquiry={addEnquiryLine}
          onViewProduct={handleViewProduct}
          onOpenPlate={(title, subtitle, image) => setPlateModal({ title, subtitle, image })}
        />
        <ContactSection
          products={primaryProducts}
          enquiryItems={enquiryItems}
          onAddQuickItem={handleAddQuickCode}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearItems={() => setEnquiryItems([])}
        />
      </main>

      <Footer onNavigateAdmin={() => navigateTo('/admin')} />

      {/* Modals & Drawers */}
      <ProductDetailModal
        products={primaryProducts}
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onSelectProduct={handleViewProduct}
        onAddEnquiry={handleAddProductEnquiry}
      />

      <CataloguePlateModal plate={plateModal} onClose={() => setPlateModal(null)} />

      <EnquiryDrawer
        open={drawerOpen}
        items={enquiryItems}
        onClose={() => setDrawerOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClear={() => setEnquiryItems([])}
      />

      {/* Floating WhatsApp Quick Button (hidden during opening 3D cinema) */}
      {!introActive && (
        <a
          href={getWhatsAppUrl(
            `Hello ${COMPANY_INFO.brandName} (Attn: ${COMPANY_INFO.contactPerson}), I would like to enquire about your surgical instruments catalogue.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp with Rathore Surgical"
          className="fixed right-3.5 bottom-3.5 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-400 px-3.5 py-2.5 text-xs font-bold text-[#050507] shadow-xl shadow-black/60 transition hover:scale-105 hover:bg-emerald-300 sm:right-5 sm:bottom-5 sm:px-4 sm:py-3"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp Enquiry</span>
        </a>
      )}

      {/* Toast confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-18 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-[#D4AF37]/45 bg-[#0b0c10]/95 px-4 py-2.5 text-center text-xs font-semibold text-[#F3D578] shadow-xl backdrop-blur sm:bottom-20 sm:left-1/2 sm:right-auto sm:w-auto sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2 sm:rounded-full sm:px-5"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
