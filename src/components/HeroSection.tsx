import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Instagram, MessageCircle, Sparkles } from 'lucide-react';
import BotanicalHeroCanvas from './BotanicalHeroCanvas.tsx';
import SafeImage from './SafeImage.tsx';
import type { SiteContent } from '../types/nursery.ts';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp.ts';

interface HeroSectionProps {
  siteContent: SiteContent;
  totalProducts: number;
  totalPhotos: number;
  onShopNow: () => void;
  onExploreCollection: () => void;
  onOpenFeaturedProduct: (productId: string) => void;
}

const OFFICIAL_BANNERS = [
  {
    id: 'greenhouse',
    label: 'Greenhouse Banner',
    src: '/assets/aistudio/IMG-20261227-WA0003_7fac6b9b.jpg',
    alt: 'Farsi Global Nursery official Greenhouse Banner featuring founder portraits, plant categories, and WhatsApp 9456404598',
  },
  {
    id: 'classic',
    label: 'Classic Banner',
    src: '/assets/aistudio/IMG-20261227-WA0008_16d1b2f8.jpg',
    alt: 'Farsi Global Nursery official Classic Banner with founder portrait and WhatsApp contact 9456404598',
  },
] as const;

const FLOATING_MOTES = [
  { top: '12%', left: '6%', size: 6, delay: '0s' },
  { top: '24%', right: '7%', size: 8, delay: '1.2s' },
  { top: '48%', left: '4%', size: 5, delay: '2.4s' },
  { top: '66%', right: '5%', size: 7, delay: '3.1s' },
  { top: '82%', left: '14%', size: 6, delay: '1.8s' },
];

export default function HeroSection({
  siteContent,
  totalProducts,
  totalPhotos,
  onShopNow,
  onExploreCollection,
  onOpenFeaturedProduct,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [bannerIndex, setBannerIndex] = useState<number>(0);
  const activeBanner = OFFICIAL_BANNERS[bannerIndex];

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-banner-reveal', {
        y: 22,
        scale: 0.985,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-stagger', {
        y: 20,
        opacity: 0,
        duration: 0.78,
        stagger: 0.08,
        delay: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-visual-tile', {
        y: 24,
        scale: 0.97,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        delay: 0.2,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative overflow-hidden bg-gradient-to-br from-[#07160F] via-[#0E291C] to-[#133826] text-[#F6F7F2]"
    >
      {/* Ambient botanical light gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 sm:h-96 sm:w-96 rounded-full bg-[#246645]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 sm:h-[420px] sm:w-[420px] rounded-full bg-[#BA9348]/20 blur-3xl"
      />

      {/* Lightweight GPU-composited floating golden dew motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATING_MOTES.map((mote, i) => (
          <span
            key={i}
            style={{
              top: mote.top,
              left: mote.left,
              right: mote.right,
              width: mote.size,
              height: mote.size,
              animationDelay: mote.delay,
            }}
            className="animate-float-soft absolute rounded-full bg-[#E8CA7E]/70 shadow-[0_0_12px_rgba(232,202,126,0.75)]"
          />
        ))}
      </div>

      {/* Interactive Three.js drifting leaves & golden canopy motes */}
      <BotanicalHeroCanvas />

      <div className="relative z-10 mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pt-6 pb-14 sm:pt-10 lg:pt-12 lg:pb-20">
        {/* TOP CROWN: Official Farsi Global Nursery Banner inside Royal Crest Frame (100% uncropped & untouched) */}
        <div className="hero-banner-reveal mx-auto max-w-5xl">
          <div className="royal-crest-frame">
            <div className="relative overflow-hidden rounded-[calc(1.5rem-3px)] sm:rounded-[calc(1.75rem-4px)] bg-[#0A1D13] p-1.5 sm:p-2.5">
              {/* Decorative minimal gold corner brackets on outer border (outside image pixels) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2 border-[#E8CA7E]/80 rounded-tl-md"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2 border-[#E8CA7E]/80 rounded-tr-md"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-[#E8CA7E]/80 rounded-bl-md"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-[#E8CA7E]/80 rounded-br-md"
              />

              <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-[#F6F8F3]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBanner.id}
                    initial={{ opacity: 0.25, scale: 0.992 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25, scale: 0.992 }}
                    transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full"
                  >
                    <SafeImage
                      src={activeBanner.src}
                      alt={activeBanner.alt}
                      objectFit="contain"
                      loading="eager"
                      className="w-full h-auto max-h-[62svh] mx-auto block"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div aria-hidden="true" className="royal-frame-glint" />
          </div>

          {/* Compact banner switcher + subtle WhatsApp line */}
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
            <div
              role="tablist"
              aria-label="Official nursery banners"
              className="inline-flex items-center rounded-full border border-[#D4B06A]/35 bg-[#0C2217]/90 p-1"
            >
              {OFFICIAL_BANNERS.map((banner, idx) => {
                const selected = idx === bannerIndex;
                return (
                  <button
                    key={banner.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setBannerIndex(idx)}
                    className={`rounded-full px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                      selected
                        ? 'bg-[#D4B06A] text-[#0B1E14] font-semibold shadow-sm'
                        : 'text-[#DCE7DF] hover:text-white'
                    }`}
                  >
                    {banner.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 gap-y-2">
              {siteContent.instagramUrl && siteContent.instagramUrl.startsWith('https://') && (
                <a
                  href={siteContent.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#F3D8A4] hover:text-white transition-colors whitespace-nowrap"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#E8CA7E]" />
                  <span>@{siteContent.instagramHandle || 'official_shahrukh_farsi'}</span>
                </a>
              )}

              <a
                href={buildGeneralWhatsAppUrl(
                  'Quick Nursery Enquiry',
                  undefined,
                  siteContent.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#E5C989] hover:text-[#F5DFA9] transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  WhatsApp: {siteContent.whatsappDisplay}
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Lower Hero: Editorial Headline + Original Plant Showcase Trio */}
        <div className="mt-10 sm:mt-12 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="hero-stagger text-xs sm:text-sm font-medium tracking-wide text-[#DEC080] mb-3">
              {siteContent.taglinePrimary} · {siteContent.taglineSecondary}
            </p>

            <h1 className="hero-stagger font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.05] font-semibold tracking-tight text-[#FAFBF7] text-balance">
              {siteContent.heroHeadline}
            </h1>

            <p className="hero-stagger mt-4 sm:mt-5 max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#D8E5DC]">
              {siteContent.heroSubheadline}
            </p>

            <div className="hero-stagger mt-6 sm:mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#D4B06A] px-6 sm:px-7 py-3 text-sm font-semibold text-[#0B1E14] hover:bg-[#E2C282] transition-colors cursor-pointer min-h-[48px] whitespace-nowrap shrink-0"
              >
                <span>Shop Plants</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreCollection}
                className="inline-flex items-center gap-2 rounded-full border border-[#F6F7F2]/30 bg-[#0E271B]/80 px-6 sm:px-7 py-3 text-sm font-medium text-[#F6F7F2] hover:bg-[#19422E] hover:border-[#F6F7F2]/55 transition-colors cursor-pointer min-h-[48px] whitespace-nowrap shrink-0"
              >
                <span>Explore Gallery</span>
              </button>
            </div>

            <div className="hero-stagger mt-8 pt-6 border-t border-[#F6F7F2]/14 grid grid-cols-3 gap-3 sm:gap-6 max-w-lg">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#FAFBF7] tabular-nums">
                  {totalPhotos}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-[#BFD1C5] leading-snug">
                  Real botanical photos
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#FAFBF7] tabular-nums">
                  {totalProducts}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-[#BFD1C5] leading-snug">
                  Plants & saplings
                </p>
              </div>
              <div>
                <a
                  href={buildGeneralWhatsAppUrl(
                    'Quick Nursery Enquiry',
                    undefined,
                    siteContent.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex flex-col"
                >
                  <span className="inline-flex items-center gap-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#DEC080] group-hover:text-[#F0D59C] transition-colors">
                    <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                    Direct
                  </span>
                  <span className="mt-1 text-[11px] sm:text-xs text-[#BFD1C5] leading-snug">
                    WhatsApp order
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Authentic Nursery Showcase Mosaic (using original uploaded photos, 100% unaltered) */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4 items-stretch min-h-[300px] sm:min-h-[380px]">
            <button
              type="button"
              onClick={() => onOpenFeaturedProduct('aglaonema-premium-quartet')}
              className="hero-visual-tile luxury-frame luxury-frame-gold group relative col-span-1 row-span-2 overflow-hidden rounded-2xl text-left cursor-pointer shadow-[0_24px_64px_rgba(4,14,9,0.45)]"
            >
              <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[#0C2318]">
                <SafeImage
                  src="/assets/aistudio/IMG-20261227-WA0010_f67b5f95.jpg"
                  alt="Aglaonema Premium Foliage Quartet from Farsi Global Nursery"
                  loading="eager"
                  className="h-full w-full animate-ken-burns transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
                  <p className="text-[11px] sm:text-xs text-[#DEC080] font-medium">
                    Indoor · Air Purifying
                  </p>
                  <p className="font-display text-lg sm:text-2xl font-semibold text-white leading-tight mt-0.5">
                    Aglaonema Quartet
                  </p>
                </div>
              </div>
              <div aria-hidden="true" className="luxury-sheen pointer-events-none" />
            </button>

            <button
              type="button"
              onClick={() => onOpenFeaturedProduct('amaryllis-flowering-collection')}
              className="hero-visual-tile luxury-frame luxury-frame-gold group relative overflow-hidden rounded-2xl text-left cursor-pointer min-h-[145px] sm:min-h-[175px] shadow-[0_20px_54px_rgba(4,14,9,0.42)]"
            >
              <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[#0C2318]">
                <SafeImage
                  src="/assets/aistudio/IMG-20261227-WA0011_694bddba.jpg"
                  alt="Amaryllis Hippeastrum Flowering Collection on sunlit balcony"
                  loading="eager"
                  className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                  <p className="text-[11px] sm:text-xs text-[#DEC080] font-medium">Flowering</p>
                  <p className="font-display text-base sm:text-xl font-semibold text-white leading-tight mt-0.5">
                    Amaryllis Collection
                  </p>
                </div>
              </div>
              <div aria-hidden="true" className="luxury-sheen pointer-events-none" />
            </button>

            <button
              type="button"
              onClick={() => onOpenFeaturedProduct('potted-dwarf-guava-tree')}
              className="hero-visual-tile luxury-frame luxury-frame-gold group relative overflow-hidden rounded-2xl text-left cursor-pointer min-h-[145px] sm:min-h-[175px] shadow-[0_20px_54px_rgba(4,14,9,0.42)]"
            >
              <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[#0C2318]">
                <SafeImage
                  src="/assets/aistudio/IMG-20261227-WA0013_17d7a8bd.jpg"
                  alt="Potted Dwarf Guava Fruit Tree loaded with mature green guavas"
                  loading="eager"
                  className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                  <p className="text-[11px] sm:text-xs text-[#DEC080] font-medium">
                    Fruit · Outdoor
                  </p>
                  <p className="font-display text-base sm:text-xl font-semibold text-white leading-tight mt-0.5">
                    Dwarf Guava Tree
                  </p>
                </div>
              </div>
              <div aria-hidden="true" className="luxury-sheen pointer-events-none" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
