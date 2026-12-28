import { Instagram, MessageCircle } from 'lucide-react';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp.ts';

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  whatsappDisplay: string;
  instagramUrl?: string;
  instagramHandle?: string;
}

export default function FloatingWhatsApp({
  whatsappNumber,
  whatsappDisplay,
  instagramUrl,
  instagramHandle,
}: FloatingWhatsAppProps) {
  const safeIgUrl = instagramUrl && instagramUrl.startsWith('https://') ? instagramUrl : null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-2.5">
      {safeIgUrl && (
        <a
          href={safeIgUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open Instagram @${instagramHandle || 'official_shahrukh_farsi'}`}
          className="inline-flex items-center gap-2 rounded-full border border-[#E8CA7E]/50 bg-gradient-to-br from-[#833AB4] via-[#C13584] to-[#E1306C] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_10px_24px_rgba(131,58,180,0.32)] hover:brightness-110 transition-transform duration-200 hover:-translate-y-0.5 min-h-[44px]"
        >
          <Instagram className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span className="hidden sm:inline whitespace-nowrap">Instagram</span>
        </a>
      )}

      <a
        href={buildGeneralWhatsAppUrl(
          'Plant Enquiry',
          'Hello Farsi Global Nursery! I would like to enquire about available plants.',
          whatsappNumber
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Contact Farsi Global Nursery on WhatsApp ${whatsappDisplay}`}
        className="inline-flex items-center gap-2.5 rounded-full bg-[#128C4E] px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_30px_rgba(10,70,39,0.35)] hover:bg-[#0F7641] transition-transform duration-200 hover:-translate-y-0.5 min-h-[48px]"
      >
        <MessageCircle className="w-5 h-5 shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
      </a>
    </div>
  );
}
