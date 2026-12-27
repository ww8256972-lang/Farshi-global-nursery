import { useState } from 'react';
import { ChevronDown, MessageCircle, Quote } from 'lucide-react';
import SafeImage from './SafeImage.tsx';
import type { SiteContent, TestimonialRecord } from '../types/nursery.ts';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp.ts';

interface WhyChooseAndReviewsProps {
  siteContent: SiteContent;
  testimonials: TestimonialRecord[];
}

const FAQ_ITEMS = [
  {
    q: 'How do I place an order for plants?',
    a: 'Select your plants, add them to your Bag, and tap “Order on WhatsApp”. A formatted enquiry message with plant names and quantities opens directly in WhatsApp (94564 04598) so you can confirm availability, prices, and delivery.',
  },
  {
    q: 'Why do some plants show “Price on enquiry”?',
    a: 'Nursery prices vary with sapling height, pot size, flowering stage, and retail versus wholesale quantity. Rather than displaying guessed numbers, we confirm exact current rates directly via WhatsApp.',
  },
  {
    q: 'Are the plant photographs real?',
    a: 'Yes. All product listings display original photographs uploaded directly by Farsi Global Nursery. Any non-plant file is separated cleanly into the Needs Review gallery tab.',
  },
  {
    q: 'Do you supply bulk orders for farmers and landscaping?',
    a: 'Yes. As shown on our wholesale flyer, we handle bulk enquiries for Eucalyptus clones (P-23, 288, 413, Hybrid 71, 7 Number), Poplar (Bingo, 110), grafted Mango, Guava, Pomegranate, and indoor foliage lots.',
  },
];

export default function WhyChooseAndReviews({
  siteContent,
  testimonials,
}: WhyChooseAndReviewsProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 lg:pb-24 space-y-20">
      {/* Why Choose Us & Original Brand Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium tracking-wide text-[#9C7835]">
            About {siteContent.brandName}
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#0E271B] text-balance leading-[1.08]">
            {siteContent.aboutHeading}
          </h2>
          <p className="mt-4 text-base text-[#395144] leading-relaxed">{siteContent.aboutBody}</p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#143726]/10 pt-6">
            <div>
              <h3 className="text-sm font-semibold text-[#0E271B]">01. Authentic Nursery Photos</h3>
              <p className="mt-1.5 text-sm text-[#455E50] leading-relaxed">
                Zero stock substitutes or synthetic plant renders — see genuine saplings, plug trays,
                and indoor foliage.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0E271B]">02. Retail & Farm Supply</h3>
              <p className="mt-1.5 text-sm text-[#455E50] leading-relaxed">
                Order single indoor accents for your home or coordinate commercial agroforestry and
                orchard lots.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0E271B]">03. Honest Pricing</h3>
              <p className="mt-1.5 text-sm text-[#455E50] leading-relaxed">
                No fabricated MRP slash-downs or fake timers — rates are confirmed openly on
                WhatsApp before ordering.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0E271B]">04. Direct Guidance</h3>
              <p className="mt-1.5 text-sm text-[#455E50] leading-relaxed">
                Message {siteContent.whatsappDisplay} directly for sunlight advice, height checks,
                and planting season tips.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="luxury-frame luxury-frame-gold rounded-2xl shadow-[0_18px_46px_rgba(12,35,24,0.12)]">
              <div className="overflow-hidden rounded-[14px] bg-[#EEF2E9] aspect-[4/5]">
                <SafeImage
                  src="/assets/aistudio/IMG-20261227-WA0012_67b00267.jpg"
                  alt="Aglaonema 4-tier wooden shelf collection at Farsi Global Nursery"
                  className="h-full w-full"
                />
              </div>
            </div>
            <div className="luxury-frame luxury-frame-gold rounded-2xl shadow-[0_18px_46px_rgba(12,35,24,0.12)]">
              <div className="overflow-hidden rounded-[14px] bg-[#EEF2E9] aspect-[4/5]">
                <SafeImage
                  src="/assets/aistudio/IMG-20261227-WA0005_0b3cf234.jpg"
                  alt="Farsi Global Nursery Hindi wholesale flyer listing Eucalyptus, Poplar, Mango, Guava, and Pomegranate"
                  objectFit="contain"
                  className="h-full w-full bg-[#F6F8F3]"
                />
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-[#EBF0E7] p-5 text-sm text-[#2D4739] leading-relaxed">
            <span className="font-semibold text-[#0E271B]">Seasonal & Bulk Note: </span>
            {siteContent.specialOffersNote}
          </div>
        </div>
      </div>

      {/* Customer Testimonials (honest empty state when owner hasn't added verified reviews yet) */}
      <div className="border-t border-[#143726]/10 pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#9C7835]">Customer Feedback</p>
            <h2 className="mt-2 font-display text-4xl font-semibold text-[#0E271B]">
              Verified Reviews
            </h2>
          </div>
          <a
            href={buildGeneralWhatsAppUrl(
              'Share Customer Review',
              'Hello Farsi Global Nursery! I would like to share feedback on my plants.',
              siteContent.whatsappNumber
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#194A33] underline underline-offset-4 hover:text-[#0E271B] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share feedback on WhatsApp</span>
          </a>
        </div>

        {testimonials.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="glass-surface rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <Quote className="w-6 h-6 text-[#BA9348]" />
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#263E32]">
                    “{t.quote}”
                  </p>
                </div>
                <footer className="pt-4 border-t border-[#143726]/8 text-xs text-[#4C6557]">
                  <p className="font-semibold text-[#0E271B] text-sm">{t.customerName}</p>
                  <p className="mt-0.5">
                    {[t.location, t.plantPurchased].filter(Boolean).join(' · ') || 'Verified Buyer'}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <div className="mt-8 glass-surface rounded-2xl p-8 text-center max-w-2xl mx-auto">
            <p className="font-display text-2xl font-semibold text-[#0E271B]">
              No fabricated reviews displayed
            </p>
            <p className="mt-2 text-sm text-[#455E50] leading-relaxed">
              We publish only genuine customer feedback approved by the nursery owner inside the
              Admin Dashboard. Purchased plants from us? Send your experience via WhatsApp{' '}
              {siteContent.whatsappDisplay}.
            </p>
          </div>
        )}
      </div>

      {/* Frequently Asked Questions */}
      <div className="border-t border-[#143726]/10 pt-16 max-w-3xl mx-auto">
        <div className="text-center">
          <p className="text-xs font-medium tracking-wide text-[#9C7835]">Quick Answers</p>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#0E271B]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-8 divide-y divide-[#143726]/10 rounded-2xl glass-surface px-6">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#0E271B]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-[#194A33] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm leading-relaxed text-[#3E5649] pr-6">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
