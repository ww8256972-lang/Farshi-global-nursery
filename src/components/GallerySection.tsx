import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import SafeImage from './SafeImage.tsx';
import LuxuryPhotoFrame from './LuxuryPhotoFrame.tsx';
import type { MediaAsset, MediaKind } from '../types/nursery.ts';

interface GallerySectionProps {
  media: MediaAsset[];
}

type GalleryFilter = 'all' | MediaKind;

const TABS: { id: GalleryFilter; label: string }[] = [
  { id: 'all', label: 'All Photos' },
  { id: 'plant', label: 'Your Plant Photos' },
  { id: 'reference', label: 'Reference Library' },
  { id: 'care', label: 'Care Guide' },
  { id: 'flyer', label: 'Wholesale Flyers' },
  { id: 'brand', label: 'Brand Banners' },
  { id: 'uncategorized', label: 'Needs Review' },
];

export default function GallerySection({ media }: GallerySectionProps) {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const [reelIndex, setReelIndex] = useState(0);

  // Cinematic showcase cycles through all authentic plant & botanical reference photos (excludes non-plant menu)
  const showcaseSlides = useMemo(
    () => media.filter((m) => m.kind === 'plant' || m.kind === 'reference'),
    [media]
  );

  useEffect(() => {
    if (!autoPlay || showcaseSlides.length <= 1 || lightboxIndex !== null) return;
    const id = window.setInterval(() => {
      setReelIndex((prev) => (prev + 1) % showcaseSlides.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [autoPlay, showcaseSlides.length, lightboxIndex]);

  const visibleMedia = useMemo(() => {
    if (filter === 'all') return media;
    return media.filter((m) => m.kind === filter);
  }, [media, filter]);

  const uncategorizedCount = useMemo(
    () => media.filter((m) => m.kind === 'uncategorized').length,
    [media]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % Math.max(1, visibleMedia.length)
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleMedia.length) % Math.max(1, visibleMedia.length)
        );
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, visibleMedia.length]);

  const currentItem = lightboxIndex !== null ? visibleMedia[lightboxIndex] : null;
  const activeSlide = showcaseSlides[reelIndex % Math.max(1, showcaseSlides.length)] || null;

  return (
    <section id="gallery" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#9C7835]">
            Animated Botanical Archive
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#0E271B] text-balance leading-[1.08]">
            Nursery Photography Gallery
          </h2>
          <p className="mt-3 text-base text-[#3E5649] leading-relaxed">
            Every uploaded photograph stays 100% unaltered in its original colors, presented inside
            smooth mobile-ready botanical frames alongside verified real plant reference photos.
          </p>
        </div>

        <p className="text-sm text-[#4C6557] tabular-nums shrink-0">
          {media.length} total real photographs
        </p>
      </div>

      {/* Cinematic Animated Showcase Stage */}
      {activeSlide && (
        <div className="mt-8 luxury-frame luxury-frame-gold rounded-3xl shadow-[0_24px_60px_rgba(10,31,21,0.14)]">
          <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full overflow-hidden rounded-[22px] bg-[#0C2318]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <SafeImage
                  src={activeSlide.url}
                  alt={activeSlide.alt}
                  loading="eager"
                  objectFit="contain"
                  className={`h-full w-full ${autoPlay ? 'animate-ken-burns' : ''}`}
                />
              </motion.div>
            </AnimatePresence>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/82 via-black/35 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex flex-wrap items-end justify-between gap-4 text-white">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#DEC080]">
                  {activeSlide.kind === 'reference'
                    ? 'Verified Reference Photo'
                    : '100% Original Uploaded Photo'}{' '}
                  · {activeSlide.category}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight mt-0.5 truncate">
                  {activeSlide.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setReelIndex(
                      (prev) => (prev - 1 + showcaseSlides.length) % showcaseSlides.length
                    )
                  }
                  aria-label="Previous showcase slide"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/28 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause gallery slideshow' : 'Play gallery slideshow'}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#D4B06A] px-4 text-xs font-semibold text-[#0B1E14] hover:bg-[#E2C282] transition-colors cursor-pointer"
                >
                  {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{autoPlay ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReelIndex((prev) => (prev + 1) % showcaseSlides.length)}
                  aria-label="Next showcase slide"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/28 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {TABS.map((tab) => {
          const count =
            tab.id === 'all' ? media.length : media.filter((m) => m.kind === tab.id).length;
          if (tab.id === 'uncategorized' && count === 0) return null;
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id);
                setLightboxIndex(null);
              }}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                active
                  ? 'bg-[#143726] text-white'
                  : 'bg-[#EBF0E7] text-[#284234] hover:bg-[#DCE5D6]'
              }`}
            >
              <span>{tab.label}</span>
              <span className="ml-1.5 opacity-75 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {filter === 'reference' && (
        <p className="mt-4 text-xs sm:text-sm text-[#4A6255]">
          Real open-license photographs curated from Wikimedia Commons (zero AI images) for popular
          nursery varieties. Confirm live availability and pot size on WhatsApp (94564 04598).
        </p>
      )}

      {filter === 'uncategorized' && uncategorizedCount > 0 && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#FBF4E4] border border-[#C9A45A]/35 p-4 text-sm text-[#5A4217]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#9C7835]" />
          <p className="leading-relaxed">
            These files could not be verified as plant photographs during our inspection and are
            kept here intentionally so no uploaded file is skipped or misrepresented as nursery
            stock. You can reclassify them anytime inside the Owner Admin dashboard.
          </p>
        </div>
      )}

      {/* Animated Gallery Grid */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {visibleMedia.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          >
            <LuxuryPhotoFrame
              goldenBorder={item.kind === 'plant'}
              className="rounded-2xl h-full bg-white/80 shadow-[0_10px_28px_rgba(12,35,24,0.06)]"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group flex h-full w-full flex-col overflow-hidden rounded-[14px] bg-[#FAFBF7] text-left cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF1EA]">
                  <SafeImage
                    src={item.url}
                    alt={item.alt}
                    objectFit={
                      item.kind === 'brand' || item.kind === 'flyer' ? 'contain' : 'cover'
                    }
                    className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/92 text-[#0E271B] opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <p className="text-[11px] font-medium text-[#556F61]">
                    {item.category}
                    {item.kind === 'plant'
                      ? ' · Original'
                      : item.kind === 'reference'
                        ? ' · Reference'
                        : item.kind === 'uncategorized'
                          ? ' · Needs Review'
                          : ''}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-[#0E271B] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#4C6557] line-clamp-2">{item.notes}</p>
                </div>
              </button>
            </LuxuryPhotoFrame>
          </motion.div>
        ))}
      </div>

      {/* Lightbox Viewer */}
      <AnimatePresence>
        {currentItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#06130C]/94 p-4 sm:p-8"
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={currentItem.title}
          >
            <div
              className="relative flex w-full max-w-5xl flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex w-full items-center justify-between gap-4 text-white">
                <div className="min-w-0">
                  <p className="text-xs text-[#DEC080]">
                    {currentItem.category} ·{' '}
                    {currentItem.kind === 'reference'
                      ? 'Verified Reference Photo'
                      : 'Original Uploaded File'}
                  </p>
                  <h3 className="font-display text-2xl font-semibold truncate">
                    {currentItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close photo viewer"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative flex w-full items-center justify-center rounded-2xl bg-black/40 border border-white/12 p-3 min-h-[300px] max-h-[70vh]">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + visibleMedia.length) % visibleMedia.length
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/90 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <SafeImage
                  src={currentItem.url}
                  alt={currentItem.alt}
                  loading="eager"
                  objectFit="contain"
                  className="max-h-[65vh] w-auto max-w-full rounded-lg"
                />

                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % visibleMedia.length)}
                  aria-label="Next photo"
                  className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/90 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="max-w-2xl text-center text-xs sm:text-sm text-[#D1E0D6] space-y-1">
                <p>
                  {currentItem.notes} · File: {currentItem.filename}
                </p>
                {currentItem.credit && (
                  <p className="text-xs text-[#DEC080]/90 inline-flex items-center justify-center gap-1.5 flex-wrap">
                    <span>Credit: {currentItem.credit}</span>
                    {currentItem.sourcePage && (
                      <a
                        href={currentItem.sourcePage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline hover:text-white"
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
