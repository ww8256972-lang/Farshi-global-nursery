import { Heart, MessageCircle, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import SafeImage from './SafeImage.tsx';
import LuxuryPhotoFrame from './LuxuryPhotoFrame.tsx';
import type { PlantProduct } from '../types/nursery.ts';
import { buildProductWhatsAppUrl, formatPrice } from '../utils/whatsapp.ts';

interface ProductCardProps {
  product: PlantProduct;
  isWishlisted: boolean;
  whatsappNumber: string;
  onSelect: (product: PlantProduct) => void;
  onAddToCart: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export default function ProductCard({
  product,
  isWishlisted,
  whatsappNumber,
  onSelect,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const primaryCategory = product.categories[0] || 'Nursery Plant';
  const sourceLabel =
    product.photoSource === 'reference' ? 'Reference photo' : 'Original nursery photo';

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
      className="glass-surface card-hover-lift group flex flex-col overflow-hidden rounded-2xl h-full"
    >
      {/* Luxury GPU-composited frame preserving 100% original colors & pixels */}
      <LuxuryPhotoFrame
        goldenBorder={product.featured}
        className="w-full rounded-t-2xl bg-[#ECEFE8]"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[14px] bg-[#ECEFE8]">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="block h-full w-full cursor-pointer text-left"
            aria-label={`View details for ${product.name}`}
          >
            <SafeImage
              src={product.imageUrl}
              alt={product.imageAlt}
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </button>

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            className={`absolute top-3 right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 backdrop-blur-md shadow-sm transition-colors cursor-pointer ${
              isWishlisted ? 'text-[#B42318]' : 'text-[#1E3B2D] hover:text-[#B42318]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>
      </LuxuryPhotoFrame>

      {/* Clean unboxed editorial metadata */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#4C6557]">
          <span className="truncate">{primaryCategory}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0 font-medium text-[#1F4A35]">{sourceLabel}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-2 text-left cursor-pointer"
        >
          <h3 className="font-display text-2xl font-semibold leading-snug text-[#0E271B] group-hover:text-[#1D5E3F] transition-colors">
            {product.name}
          </h3>
        </button>

        {product.botanicalName && (
          <p className="mt-0.5 text-xs italic text-[#5B7265] truncate">{product.botanicalName}</p>
        )}

        <p className="mt-2.5 text-sm leading-relaxed text-[#395144] line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-5 border-t border-[#143726]/8 flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-[#0E271B] tabular-nums">
              {formatPrice(product.price, product.priceUnit)}
            </span>
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="text-xs font-medium text-[#194A33] underline underline-offset-4 hover:text-[#0E271B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Details
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAddToCart(product.id)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#143726] px-3 py-2.5 text-xs font-medium text-[#FAFBF7] hover:bg-[#1E5239] transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>Add to Bag</span>
            </button>
            <a
              href={buildProductWhatsAppUrl(product, 1, whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#194A33]/25 bg-[#F2F6EE] px-3 py-2.5 text-xs font-medium text-[#143726] hover:bg-[#E3EDE0] transition-colors whitespace-nowrap min-h-[40px]"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
