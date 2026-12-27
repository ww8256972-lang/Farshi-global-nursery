import { useMemo, useState } from 'react';
import { Heart, MessageCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from './ProductCard.tsx';
import SafeImage from './SafeImage.tsx';
import type { PlantProduct } from '../types/nursery.ts';
import { buildGeneralWhatsAppUrl, formatPrice } from '../utils/whatsapp.ts';

interface CatalogSectionProps {
  products: PlantProduct[];
  categories: string[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  whatsappNumber: string;
  whatsappDisplay: string;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  onSelectProduct: (product: PlantProduct) => void;
  onAddToCart: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
}

type SortOption = 'featured' | 'name-asc' | 'price-asc' | 'price-desc' | 'newest';
type PriceFilter = 'all' | 'priced' | 'enquiry';
type CollectionFilter = 'all' | 'featured' | 'bestSeller' | 'newArrival' | 'seasonal' | 'wishlist';

export default function CatalogSection({
  products,
  categories,
  wishlistIds,
  recentlyViewedIds,
  whatsappNumber,
  whatsappDisplay,
  selectedCategory,
  onCategoryChange,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [collectionTab, setCollectionTab] = useState<CollectionFilter>('all');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((product) => {
        if (selectedCategory !== 'All' && !product.categories.includes(selectedCategory)) {
          return false;
        }
        if (collectionTab === 'featured' && !product.featured) return false;
        if (collectionTab === 'bestSeller' && !product.bestSeller) return false;
        if (collectionTab === 'newArrival' && !product.newArrival) return false;
        if (collectionTab === 'seasonal' && !product.seasonal) return false;
        if (collectionTab === 'wishlist' && !wishlistIds.includes(product.id)) return false;

        if (priceFilter === 'priced' && (product.price === null || product.price <= 0)) {
          return false;
        }
        if (priceFilter === 'enquiry' && product.price !== null && product.price > 0) {
          return false;
        }

        if (q.length > 0) {
          const haystack = [
            product.name,
            product.botanicalName,
            product.shortDescription,
            product.categories.join(' '),
            (product.cultivars || []).join(' '),
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        if (sortBy === 'price-asc') {
          const ap = a.price ?? Number.MAX_SAFE_INTEGER;
          const bp = b.price ?? Number.MAX_SAFE_INTEGER;
          return ap - bp;
        }
        if (sortBy === 'price-desc') {
          const ap = a.price ?? -1;
          const bp = b.price ?? -1;
          return bp - ap;
        }
        return Number(b.featured) - Number(a.featured) || Number(b.bestSeller) - Number(a.bestSeller);
      });
  }, [products, selectedCategory, collectionTab, priceFilter, searchQuery, sortBy, wishlistIds]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is PlantProduct => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewedIds, products]);

  const resetFilters = () => {
    setSearchQuery('');
    setPriceFilter('all');
    setCollectionTab('all');
    setSortBy('featured');
    onCategoryChange('All');
  };

  return (
    <section id="collection" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#9C7835]">
            Authenticated Nursery Catalog
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#0E271B] text-balance leading-[1.08]">
            Explore Our Living Collection
          </h2>
          <p className="mt-3 text-base text-[#3E5649] leading-relaxed">
            Every listing displays our original nursery photograph. Select any plant to inspect care
            details, add to your bag, or confirm live availability and price on WhatsApp.
          </p>
        </div>

        <p className="text-sm text-[#4C6557] tabular-nums shrink-0">
          Showing {filteredProducts.length} of {products.length} listings
        </p>
      </div>

      {/* Collection highlight switcher */}
      <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#EBF0E7] p-1.5 w-fit max-w-full">
        {(
          [
            { id: 'all', label: 'All Plants' },
            { id: 'featured', label: 'Featured' },
            { id: 'bestSeller', label: 'Best Sellers' },
            { id: 'newArrival', label: 'New Arrivals' },
            { id: 'seasonal', label: 'Seasonal' },
            { id: 'wishlist', label: `Saved (${wishlistIds.length})` },
          ] as { id: CollectionFilter; label: string }[]
        ).map((tab) => {
          const active = collectionTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCollectionTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                active
                  ? 'bg-[#FFFFFF] text-[#0E271B] shadow-sm'
                  : 'text-[#395446] hover:text-[#0E271B]'
              }`}
            >
              {tab.id === 'wishlist' && <Heart className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search, price filter & sort bar */}
      <div className="mt-6 glass-surface rounded-2xl p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#4C6557] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by plant name, cultivar (e.g., P-23, Amaryllis, Guava)..."
            aria-label="Search plants"
            className="w-full rounded-xl border border-[#143726]/15 bg-white pl-10 pr-9 py-2.5 text-sm text-[#0E271B] placeholder:text-[#667D70] focus:outline-none focus:ring-2 focus:ring-[#194A33]/35 min-h-[44px]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#4C6557] hover:text-[#0E271B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <div className="flex items-center gap-2 shrink-0 text-xs text-[#4C6557]">
            <SlidersHorizontal className="w-4 h-4" />
            <label htmlFor="price-filter" className="sr-only">
              Price filter
            </label>
            <select
              id="price-filter"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
              className="rounded-xl border border-[#143726]/15 bg-white px-3 py-2.5 text-sm text-[#0E271B] focus:outline-none focus:ring-2 focus:ring-[#194A33]/35 min-h-[44px] cursor-pointer"
            >
              <option value="all">All Pricing</option>
              <option value="priced">Listed Price Only</option>
              <option value="enquiry">Price on Enquiry</option>
            </select>
          </div>

          <label htmlFor="sort-filter" className="sr-only">
            Sort plants
          </label>
          <select
            id="sort-filter"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-[#143726]/15 bg-white px-3 py-2.5 text-sm text-[#0E271B] focus:outline-none focus:ring-2 focus:ring-[#194A33]/35 min-h-[44px] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="price-asc">Sort: Price (Low to High)</option>
            <option value="price-desc">Sort: Price (High to Low)</option>
            <option value="newest">Sort: Newest Added</option>
          </select>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2">
        {['All', ...categories].map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                active
                  ? 'bg-[#143726] text-[#FAFBF7]'
                  : 'bg-[#EBF0E7]/85 text-[#264133] hover:bg-[#DDE6D8]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product Grid or Honest Empty State */}
      {filteredProducts.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              whatsappNumber={whatsappNumber}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 glass-surface rounded-2xl p-10 text-center max-w-xl mx-auto">
          <h3 className="font-display text-3xl font-semibold text-[#0E271B]">
            {collectionTab === 'wishlist'
              ? 'No saved plants yet'
              : `No photographed listings match “${selectedCategory !== 'All' ? selectedCategory : searchQuery || 'this filter'}” yet`}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#455E50]">
            {collectionTab === 'wishlist'
              ? 'Tap the heart icon on any plant to save it here while comparing varieties.'
              : 'We never list fake stock photos. Message Farsi Global Nursery on WhatsApp to ask if this variety is currently in our nursery beds.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full border border-[#143726]/20 bg-white px-5 py-2.5 text-sm font-medium text-[#143726] hover:bg-[#F2F5EE] transition-colors cursor-pointer min-h-[44px]"
            >
              Show All Plants
            </button>
            <a
              href={buildGeneralWhatsAppUrl(
                selectedCategory !== 'All' ? `${selectedCategory} Availability` : 'Plant Enquiry',
                `I am looking for ${selectedCategory !== 'All' ? selectedCategory : searchQuery || 'specific nursery plants'}. Please share current photos and availability.`,
                whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#143726] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E5239] transition-colors min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask on WhatsApp ({whatsappDisplay})</span>
            </a>
          </div>
        </div>
      )}

      {/* Recently Viewed Strip */}
      {recentlyViewedProducts.length > 0 && (
        <div className="mt-16 pt-12 border-t border-[#143726]/10">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0E271B]">
            Recently Viewed
          </h3>
          <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {recentlyViewedProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelectProduct(product)}
                className="glass-surface group flex items-center gap-3 rounded-xl p-2.5 text-left hover:border-[#194A33]/30 transition-colors cursor-pointer"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#ECEFE8]">
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.imageAlt}
                    className="h-full w-full group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0E271B] truncate">{product.name}</p>
                  <p className="mt-0.5 text-xs text-[#4C6557] tabular-nums truncate">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
