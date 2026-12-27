import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Droplets,
  Heart,
  Layers,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Sun,
  X,
} from 'lucide-react';
import SafeImage from './SafeImage.tsx';
import type { PlantProduct } from '../types/nursery.ts';
import {
  buildAvailabilityWhatsAppUrl,
  buildProductWhatsAppUrl,
  formatPrice,
} from '../utils/whatsapp.ts';

interface ProductDetailModalProps {
  product: PlantProduct | null;
  isWishlisted: boolean;
  whatsappNumber: string;
  onClose: () => void;
  onAddToCart: (productId: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
}

export default function ProductDetailModal({
  product,
  isWishlisted,
  whatsappNumber,
  onClose,
  onAddToCart,
  onToggleWishlist,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setQuantity(1);
    setActiveImageIndex(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07150E]/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FAFBF7] border border-[#143726]/12 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="sticky top-4 float-right mr-4 mt-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-[#143726]/15 text-[#0E271B] hover:bg-[#EBF0E7] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-5 sm:p-8 lg:p-10 clear-both">
              {/* Left Sticky Media Gallery (uncropped original photo viewing) */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                <div className="relative aspect-[4/3] sm:aspect-square w-full overflow-hidden rounded-2xl bg-[#EEF1EA] border border-[#143726]/10 flex items-center justify-center">
                  <SafeImage
                    src={product.galleryImages[activeImageIndex] || product.imageUrl}
                    alt={product.imageAlt}
                    loading="eager"
                    objectFit="contain"
                    className="h-full w-full p-2"
                  />
                </div>

                {product.galleryImages.length > 1 && (
                  <div className="flex items-center gap-3 overflow-x-auto pb-1">
                    {product.galleryImages.map((imgUrl, idx) => (
                      <button
                        key={imgUrl + idx}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-colors cursor-pointer bg-[#EEF1EA] ${
                          activeImageIndex === idx
                            ? 'border-[#143726]'
                            : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={imgUrl}
                          alt={`${product.name} photograph ${idx + 1}`}
                          className="h-full w-full"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <p className="text-xs text-[#546B5F]">
                  Original nursery photograph preserved without color filters or AI alteration.
                </p>
              </div>

              {/* Right Contiguous Purchase Module */}
              <div className="lg:col-span-6 flex flex-col">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C6557]">
                  <span>{product.categories.join(' · ')}</span>
                </div>

                <h2
                  id="pdp-title"
                  className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#0E271B] leading-tight"
                >
                  {product.name}
                </h2>

                {product.botanicalName && (
                  <p className="mt-1 text-sm italic text-[#566F61]">{product.botanicalName}</p>
                )}

                <div className="mt-5 pb-5 border-b border-[#143726]/10 flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="text-2xl font-semibold text-[#0E271B] tabular-nums">
                      {formatPrice(product.price, product.priceUnit)}
                    </p>
                    {product.price !== null && product.price > 0 && quantity > 1 && (
                      <p className="text-xs text-[#4C6557] mt-1 tabular-nums">
                        Subtotal for {quantity}: {formatPrice(product.price * quantity)}
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-medium text-[#194A33]">
                    Status: {product.availability}
                  </span>
                </div>

                <p className="mt-5 text-sm sm:text-[15px] leading-relaxed text-[#314A3D]">
                  {product.description}
                </p>

                {product.cultivars && product.cultivars.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-[#0E271B]">
                      Documented Varieties / Clones:
                    </p>
                    <p className="mt-1 text-sm text-[#395446]">{product.cultivars.join(' · ')}</p>
                  </div>
                )}

                {/* Quantity & Primary Purchase Actions */}
                <div className="mt-6 flex flex-col gap-3">
                  <div className="flex items-center gap-4">
                    <div className="inline-flex items-center rounded-xl border border-[#143726]/20 bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="p-3 text-[#0E271B] hover:bg-[#F0F4EC] rounded-l-xl cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 text-sm font-semibold tabular-nums text-[#0E271B]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(999, q + 1))}
                        aria-label="Increase quantity"
                        className="p-3 text-[#0E271B] hover:bg-[#F0F4EC] rounded-r-xl cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#143726]/18 bg-white px-4 py-3 text-sm font-medium text-[#143726] hover:bg-[#F0F4EC] transition-colors cursor-pointer min-h-[44px]"
                    >
                      <Heart
                        className={`w-4 h-4 ${isWishlisted ? 'fill-[#B42318] text-[#B42318]' : ''}`}
                      />
                      <span>{isWishlisted ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(product.id, quantity);
                        onClose();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#143726] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#1E5239] transition-colors cursor-pointer min-h-[48px]"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Bag</span>
                    </button>

                    <a
                      href={buildProductWhatsAppUrl(product, quantity, whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4B06A] px-5 py-3.5 text-sm font-semibold text-[#0B1E14] hover:bg-[#E2C282] transition-colors min-h-[48px]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Order on WhatsApp</span>
                    </a>
                  </div>

                  <a
                    href={buildAvailabilityWhatsAppUrl(product.name, whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-center text-xs font-medium text-[#194A33] underline underline-offset-4 hover:text-[#0E271B] py-1"
                  >
                    Ask about current availability, height & bulk pricing
                  </a>
                </div>

                {/* Care Specifications */}
                <div className="mt-7 pt-6 border-t border-[#143726]/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl bg-[#F0F4EC] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0E271B]">
                      <Droplets className="w-4 h-4 text-[#194A33]" />
                      <span>Watering</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#395144]">
                      {product.watering || 'Confirm based on pot size and season.'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F0F4EC] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0E271B]">
                      <Sun className="w-4 h-4 text-[#9C7835]" />
                      <span>Sunlight</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#395144]">
                      {product.sunlight || 'Confirm ideal light placement.'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F0F4EC] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0E271B]">
                      <Layers className="w-4 h-4 text-[#194A33]" />
                      <span>Soil Mix</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#395144]">
                      {product.soil || 'Well-draining organic potting mix.'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F0F4EC] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0E271B]">
                      <Ruler className="w-4 h-4 text-[#9C7835]" />
                      <span>Size & Form</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#395144]">
                      {product.sizeInfo || 'Confirm height & container size on WhatsApp.'}
                    </p>
                  </div>
                </div>

                {product.careInstructions && (
                  <div className="mt-4 text-xs leading-relaxed text-[#3F574A]">
                    <span className="font-semibold text-[#0E271B]">Care note: </span>
                    {product.careInstructions}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
