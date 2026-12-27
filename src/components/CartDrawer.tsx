import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import SafeImage from './SafeImage.tsx';
import type { CartItem, PlantProduct } from '../types/nursery.ts';
import { buildCartWhatsAppUrl, formatPrice } from '../utils/whatsapp.ts';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: PlantProduct[];
  whatsappNumber: string;
  whatsappDisplay: string;
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  open,
  items,
  products,
  whatsappNumber,
  whatsappDisplay,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerNote, setCustomerNote] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const enrichedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is { productId: string; quantity: number; product: PlantProduct } =>
      Boolean(entry)
    );

  const knownSubtotal = enrichedItems.reduce((sum, entry) => {
    if (entry.product.price !== null && entry.product.price > 0) {
      return sum + entry.product.price * entry.quantity;
    }
    return sum;
  }, 0);

  const hasUnpricedItems = enrichedItems.some(
    (entry) => entry.product.price === null || entry.product.price <= 0
  );

  const whatsappUrl = buildCartWhatsAppUrl(items, products, customerNote, whatsappNumber);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#07150E]/60 backdrop-blur-sm flex justify-end"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-[#FAFBF7] shadow-2xl border-l border-[#143726]/12"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#143726]/10">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#143726]" />
                <h2 className="font-display text-2xl font-semibold text-[#0E271B]">
                  Your Plant Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#EBF0E7] text-[#0E271B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {enrichedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="h-14 w-14 rounded-full bg-[#EBF0E7] flex items-center justify-center text-[#194A33]">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="mt-4 font-display text-2xl font-semibold text-[#0E271B]">
                    Your bag is empty
                  </p>
                  <p className="mt-2 text-sm text-[#4C6557] max-w-xs">
                    Add plants from our catalog to prepare a single formatted WhatsApp order
                    enquiry.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-full bg-[#143726] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1E5239] transition-colors cursor-pointer min-h-[44px]"
                  >
                    Browse Plants
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {enrichedItems.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex gap-4 pb-5 border-b border-[#143726]/8 last:border-b-0"
                    >
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#ECEFE8]">
                        <SafeImage
                          src={product.imageUrl}
                          alt={product.imageAlt}
                          className="h-full w-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#0E271B] leading-snug">
                            {product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="p-1 text-[#687C71] hover:text-[#B42318] transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="mt-1 text-xs text-[#4C6557] tabular-nums">
                          {product.price !== null && product.price > 0
                            ? `${formatPrice(product.price)} × ${quantity} = ${formatPrice(product.price * quantity)}`
                            : 'Price to be confirmed on WhatsApp'}
                        </p>

                        <div className="mt-3 inline-flex items-center rounded-lg border border-[#143726]/18 bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, Math.max(1, quantity - 1))}
                            aria-label={`Decrease quantity for ${product.name}`}
                            className="p-1.5 text-[#0E271B] hover:bg-[#F0F4EC] rounded-l-lg cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-semibold tabular-nums text-[#0E271B]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, Math.min(999, quantity + 1))}
                            aria-label={`Increase quantity for ${product.name}`}
                            className="p-1.5 text-[#0E271B] hover:bg-[#F0F4EC] rounded-r-lg cursor-pointer min-h-[34px] min-w-[34px] flex items-center justify-center"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="pt-2">
                    <label
                      htmlFor="cart-note"
                      className="block text-xs font-semibold text-[#0E271B] mb-1.5"
                    >
                      Optional note (delivery town, preferred size, or bulk count)
                    </label>
                    <textarea
                      id="cart-note"
                      rows={2}
                      maxLength={350}
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="Example: Please share height & transport options..."
                      className="w-full rounded-xl border border-[#143726]/18 bg-white px-3 py-2 text-sm text-[#0E271B] placeholder:text-[#6A8073] focus:outline-none focus:ring-2 focus:ring-[#194A33]/35 resize-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {enrichedItems.length > 0 && (
              <div className="border-t border-[#143726]/10 bg-white px-6 py-5 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-[#3E5649]">
                    <span>Total Plants</span>
                    <span className="tabular-nums font-medium">
                      {enrichedItems.reduce((sum, e) => sum + e.quantity, 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#0E271B] font-semibold">
                    <span>Order Summary</span>
                    <span className="tabular-nums text-right">
                      {knownSubtotal > 0 && !hasUnpricedItems
                        ? formatPrice(knownSubtotal)
                        : knownSubtotal > 0 && hasUnpricedItems
                          ? `${formatPrice(knownSubtotal)} + enquiry items`
                          : 'Confirm on WhatsApp'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5B7265] leading-snug pt-1">
                    No payment is charged here. Clicking below opens WhatsApp ({whatsappDisplay})
                    with your prepared order message for you to review and send.
                  </p>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#143726] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#1E5239] transition-colors min-h-[48px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={onClearCart}
                  className="w-full text-center text-xs font-medium text-[#5A7063] hover:text-[#B42318] transition-colors cursor-pointer py-1"
                >
                  Clear bag
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
