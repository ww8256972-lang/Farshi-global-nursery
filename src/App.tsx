import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar.tsx';
import HeroSection from './components/HeroSection.tsx';
import CategoryDiscoveryStrip from './components/CategoryDiscoveryStrip.tsx';
import CatalogSection from './components/CatalogSection.tsx';
import PlantCareSection from './components/PlantCareSection.tsx';
import GallerySection from './components/GallerySection.tsx';
import WhyChooseAndReviews from './components/WhyChooseAndReviews.tsx';
import ContactSection from './components/ContactSection.tsx';
import Footer from './components/Footer.tsx';
import ProductDetailModal from './components/ProductDetailModal.tsx';
import CartDrawer from './components/CartDrawer.tsx';
import FloatingWhatsApp from './components/FloatingWhatsApp.tsx';
import AdminDashboardModal from './components/AdminDashboardModal.tsx';
import { INITIAL_SEED_DATA } from './data/seedData.ts';
import type { CartItem, PlantProduct, PublicStoreData } from './types/nursery.ts';

const INITIAL_PUBLIC_STORE: PublicStoreData = {
  products: INITIAL_SEED_DATA.products,
  categories: INITIAL_SEED_DATA.categories,
  media: INITIAL_SEED_DATA.media,
  testimonials: INITIAL_SEED_DATA.testimonials,
  siteContent: INITIAL_SEED_DATA.siteContent,
  policies: INITIAL_SEED_DATA.policies,
  storageMode: 'local-server',
};

const STORAGE_CART_KEY = 'farsi_nursery_cart_v1';
const STORAGE_WISHLIST_KEY = 'farsi_nursery_wishlist_v1';
const STORAGE_RECENT_KEY = 'farsi_nursery_recent_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [store, setStore] = useState<PublicStoreData>(INITIAL_PUBLIC_STORE);
  const [activeSection, setActiveSection] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeProduct, setActiveProduct] = useState<PlantProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readStoredJson(STORAGE_CART_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStoredJson(STORAGE_WISHLIST_KEY, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStoredJson(STORAGE_RECENT_KEY, [])
  );

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch('/api/store');
      if (!res.ok) return;
      const data = (await res.json()) as PublicStoreData;
      setStore(data);
    } catch {
      // Keep local seed visible if offline
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentlyViewedIds));
    } catch {
      // Ignore
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    const ids = ['home', 'collection', 'care-guide', 'gallery', 'contact'];
    const onScroll = () => {
      const scrollPos = window.scrollY + 180;
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    scrollToSection('collection');
  };

  const handleSelectProduct = (product: PlantProduct) => {
    setActiveProduct(product);
    setRecentlyViewedIds((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 6)
    );
  };

  const handleOpenFeaturedProduct = (productId: string) => {
    const found = store.products.find((p) => p.id === productId);
    if (found) handleSelectProduct(found);
  };

  const handleAddToCart = (productId: string, quantity = 1) => {
    const product = store.products.find((p) => p.id === productId);
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.min(999, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { productId, quantity: Math.max(1, quantity) }];
    });
    showToast(`${product ? product.name : 'Plant'} added to bag`);
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, quantity) } : i))
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from saved plants' : 'Saved to your wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F6F7F2] text-[#11241B]">
        <Navbar
          brandName={store.siteContent.brandName}
          cartCount={totalCartCount}
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1">
          <HeroSection
            siteContent={store.siteContent}
            totalProducts={store.products.length}
            totalPhotos={store.media.filter((m) => m.kind !== 'uncategorized').length}
            onShopNow={() => scrollToSection('collection')}
            onExploreCollection={() => scrollToSection('gallery')}
            onOpenFeaturedProduct={handleOpenFeaturedProduct}
          />

          <CategoryDiscoveryStrip onSelectCategory={handleSelectCategory} />

          <CatalogSection
            products={store.products}
            categories={store.categories}
            wishlistIds={wishlistIds}
            recentlyViewedIds={recentlyViewedIds}
            whatsappNumber={store.siteContent.whatsappNumber}
            whatsappDisplay={store.siteContent.whatsappDisplay}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(id) => handleAddToCart(id, 1)}
            onToggleWishlist={handleToggleWishlist}
          />

          <PlantCareSection careCenterNote={store.siteContent.careCenterNote} />

          <GallerySection media={store.media} />

          <WhyChooseAndReviews
            siteContent={store.siteContent}
            testimonials={store.testimonials}
          />

          <ContactSection siteContent={store.siteContent} />
        </main>

        <Footer
          siteContent={store.siteContent}
          policies={store.policies}
          categories={store.categories}
          onNavigate={scrollToSection}
          onSelectCategory={handleSelectCategory}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <FloatingWhatsApp
          whatsappNumber={store.siteContent.whatsappNumber}
          whatsappDisplay={store.siteContent.whatsappDisplay}
          instagramUrl={store.siteContent.instagramUrl}
          instagramHandle={store.siteContent.instagramHandle}
        />

        <ProductDetailModal
          product={activeProduct}
          isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
          whatsappNumber={store.siteContent.whatsappNumber}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
        />

        <CartDrawer
          open={cartOpen}
          items={cart}
          products={store.products}
          whatsappNumber={store.siteContent.whatsappNumber}
          whatsappDisplay={store.siteContent.whatsappDisplay}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCart([])}
        />

        <AdminDashboardModal
          open={adminOpen}
          store={store}
          onClose={() => setAdminOpen(false)}
          onRefreshStore={refreshStore}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#0E271B] px-5 py-2.5 text-xs font-medium text-[#FAFBF7] shadow-xl whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
