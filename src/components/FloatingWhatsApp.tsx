import { MessageCircle } from 'lucide-react';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp.ts';

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  whatsappDisplay: string;
}

export default function FloatingWhatsApp({
  whatsappNumber,
  whatsappDisplay,
}: FloatingWhatsAppProps) {
  return (
    <a
      href={buildGeneralWhatsAppUrl(
        'Plant Enquiry',
        'Hello Farsi Global Nursery! I would like to enquire about available plants.',
        whatsappNumber
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Contact Farsi Global Nursery on WhatsApp ${whatsappDisplay}`}
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 rounded-full bg-[#128C4E] px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(10,70,39,0.35)] hover:bg-[#0F7641] transition-transform duration-200 hover:-translate-y-0.5 min-h-[48px]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
