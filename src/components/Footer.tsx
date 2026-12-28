import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Instagram, Lock, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import type { PolicyContent, SiteContent } from '../types/nursery.ts';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp.ts';

interface FooterProps {
  siteContent: SiteContent;
  policies: PolicyContent;
  categories: string[];
  onNavigate: (sectionId: string) => void;
  onSelectCategory: (category: string) => void;
  onOpenAdmin: () => void;
}

type PolicyKey = keyof PolicyContent;

const POLICY_LABELS: Record<PolicyKey, string> = {
  delivery: 'Delivery Information',
  returns: 'Return Policy',
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
};

export default function Footer({
  siteContent,
  policies,
  categories,
  onNavigate,
  onSelectCategory,
  onOpenAdmin,
}: FooterProps) {
  const [openPolicy, setOpenPolicy] = useState<PolicyKey | null>(null);

  return (
    <footer className="bg-[#091A11] text-[#D7E3DB] border-t border-white/8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <p className="font-display text-3xl font-semibold text-[#FAFBF7]">
              {siteContent.brandName}
            </p>
            <p className="mt-2 text-sm text-[#DEC080]">{siteContent.taglinePrimary}</p>
            <p className="mt-1 text-xs text-[#9BB2A3]">{siteContent.taglineSecondary}</p>
            <div className="mt-5 space-y-2.5 text-sm">
              <a
                href={buildGeneralWhatsAppUrl(
                  'Nursery Contact',
                  undefined,
                  siteContent.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 font-medium text-[#FAFBF7] hover:text-[#DEC080] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#DEC080] shrink-0" />
                <span className="tabular-nums">WhatsApp: {siteContent.whatsappDisplay}</span>
              </a>

              <a
                href={`tel:+${siteContent.whatsappNumber}`}
                className="flex items-center gap-2 text-[#D7E3DB] hover:text-[#DEC080] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#DEC080] shrink-0" />
                <span className="tabular-nums">+91 {siteContent.whatsappDisplay}</span>
              </a>

              {siteContent.instagramUrl && siteContent.instagramUrl.startsWith('https://') && (
                <a
                  href={siteContent.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-[#D7E3DB] hover:text-[#DEC080] transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#DEC080] shrink-0" />
                  <span className="break-all">
                    @{siteContent.instagramHandle || 'official_shahrukh_farsi'}
                  </span>
                </a>
              )}

              {siteContent.address && (
                <div className="flex items-start gap-2 pt-1 text-xs text-[#B7C9BD] leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#DEC080] shrink-0 mt-0.5" />
                  <span>{siteContent.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-[#FAFBF7]">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B7C9BD]">
              {[
                { id: 'home', label: 'Home' },
                { id: 'collection', label: 'Plant Collection' },
                { id: 'care-guide', label: 'Plant Care Guide' },
                { id: 'gallery', label: 'Original Photo Gallery' },
                { id: 'contact', label: 'Contact & Enquiry' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="hover:text-[#FAFBF7] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-[#FAFBF7]">Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B7C9BD]">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className="hover:text-[#FAFBF7] transition-colors cursor-pointer text-left"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Admin */}
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-[#FAFBF7]">Policies</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B7C9BD]">
              {(Object.keys(POLICY_LABELS) as PolicyKey[]).map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => setOpenPolicy(key)}
                    className="hover:text-[#FAFBF7] transition-colors cursor-pointer"
                  >
                    {POLICY_LABELS[key]}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#9DB4A5] hover:text-[#DEC080] transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Owner Admin</span>
            </button>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#91A89A]">
          <p>© {new Date().getFullYear()} {siteContent.brandName}. All rights reserved.</p>
          <p>WhatsApp ordering only · Original nursery photography</p>
        </div>
      </div>

      {/* Editable Policy Modal */}
      <AnimatePresence>
        {openPolicy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenPolicy(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-label={POLICY_LABELS[openPolicy]}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-[#FAFBF7] text-[#11241B] p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#143726]/10">
                <h3 className="font-display text-2xl font-semibold text-[#0E271B]">
                  {POLICY_LABELS[openPolicy]}
                </h3>
                <button
                  type="button"
                  onClick={() => setOpenPolicy(null)}
                  aria-label="Close policy dialog"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EBF0E7] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[#334D3F] whitespace-pre-line">
                {policies[openPolicy]}
              </p>
              <p className="mt-6 text-xs text-[#5B7265]">
                Need clarification? Contact WhatsApp {siteContent.whatsappDisplay}.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
