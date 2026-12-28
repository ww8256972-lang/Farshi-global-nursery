import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, Instagram, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import SafeImage from './SafeImage.tsx';
import type { SiteContent } from '../types/nursery.ts';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp.ts';

interface ContactSectionProps {
  siteContent: SiteContent;
}

export default function ContactSection({ siteContent }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Plant Availability & Price Enquiry');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot spam trap
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedId(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, subject, message, website }),
      });
      const data = (await res.json()) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not submit your enquiry. Please try WhatsApp directly.');
        return;
      }
      setSubmittedId(data.id || 'submitted');
      setName('');
      setPhone('');
      setMessage('');
    } catch {
      setError('Network error. Please reach us directly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-gradient-to-br from-[#0D2519] via-[#123322] to-[#0B1E14] text-[#F6F7F2] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Direct WhatsApp & Official Banner Card */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#DEC080]">
                Direct Nursery Support
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#FAFBF7] text-balance leading-[1.08]">
                Connect on WhatsApp or Send an Enquiry
              </h2>
              <p className="mt-4 text-base text-[#CEDCD2] leading-relaxed">
                Ask about current plant heights, pot sizes, seasonal flowering colors, or bulk
                agroforestry quantities. We respond directly via our official business number.
              </p>

              <div className="mt-8 space-y-3.5">
                <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                  <a
                    href={buildGeneralWhatsAppUrl(
                      'Business Enquiry',
                      undefined,
                      siteContent.whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-[#D4B06A] px-6 py-3.5 text-sm font-semibold text-[#0B1E14] hover:bg-[#E2C282] transition-colors min-h-[48px] whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>WhatsApp: {siteContent.whatsappDisplay}</span>
                  </a>

                  {siteContent.instagramUrl && siteContent.instagramUrl.startsWith('https://') && (
                    <a
                      href={siteContent.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full border border-[#E8CA7E]/45 bg-[#123322] px-6 py-3.5 text-sm font-semibold text-[#FAFBF7] hover:bg-[#194A33] hover:border-[#E8CA7E] transition-colors min-h-[48px] whitespace-nowrap"
                    >
                      <Instagram className="w-4 h-4 text-[#E8CA7E] shrink-0" />
                      <span>@{siteContent.instagramHandle || 'official_shahrukh_farsi'}</span>
                    </a>
                  )}
                </div>

                <a
                  href={`tel:+${siteContent.whatsappNumber}`}
                  className="inline-flex items-center gap-2 text-sm text-[#D9E6DD] hover:text-[#E8CA7E] transition-colors pt-1"
                >
                  <Phone className="w-4 h-4 text-[#DEC080] shrink-0" />
                  <span className="tabular-nums">Call: +91 {siteContent.whatsappDisplay}</span>
                </a>

                {siteContent.address && (
                  <div className="rounded-2xl border border-[#D4B06A]/22 bg-[#091B12]/70 p-4 text-sm text-[#DCE7DF]">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#DEC080] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#FAFBF7]">{siteContent.brandName}</p>
                        <p className="mt-1 text-xs sm:text-sm text-[#C8D8CE] leading-relaxed">
                          {siteContent.address}
                        </p>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${siteContent.brandName}, ${siteContent.address}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C989] hover:text-white transition-colors"
                        >
                          <span>Open location in Google Maps</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#D4B06A]/25 bg-[#091B12] p-2">
              <SafeImage
                src="/assets/aistudio/IMG-20261227-WA0008_16d1b2f8.jpg"
                alt="Farsi Global Nursery business banner with WhatsApp contact 9456404598"
                objectFit="contain"
                className="w-full h-auto rounded-xl"
              />
            </div>
          </div>

          {/* Right Enquiry Form */}
          <div className="lg:col-span-7 rounded-3xl bg-[#FAFBF7] text-[#11241B] p-6 sm:p-8 lg:p-10 shadow-2xl">
            <h3 className="font-display text-3xl font-semibold text-[#0E271B]">
              Business Enquiry Form
            </h3>
            <p className="mt-1.5 text-sm text-[#4A6255]">
              Submit your question here for the nursery owner to review inside the Admin Dashboard.
            </p>

            {submittedId && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#E7F3EC] border border-[#194A33]/20 p-4 text-sm text-[#143726]">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#194A33]" />
                <div>
                  <p className="font-semibold">Enquiry received</p>
                  <p className="mt-0.5 text-xs text-[#2B4B3B]">
                    Reference ID: {submittedId}. For fastest confirmation, you can also tap Contact
                    on WhatsApp anytime.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-5 rounded-xl bg-[#FDF2F2] border border-[#B42318]/25 p-3.5 text-sm text-[#912018]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Hidden honeypot for spam filtering */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="enq-website">Website</label>
                <input
                  id="enq-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="enq-name"
                    className="block text-xs font-semibold text-[#0E271B] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-[#143726]/20 bg-white px-4 py-2.5 text-sm text-[#0E271B] focus:outline-none focus:ring-2 focus:ring-[#194A33]/35 min-h-[44px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-phone"
                    className="block text-xs font-semibold text-[#0E271B] mb-1.5"
                  >
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    required
                    minLength={7}
                    maxLength={24}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Your contact number"
                    className="w-full rounded-xl border border-[#143726]/20 bg-white px-4 py-2.5 text-sm text-[#0E271B] focus:outline-none focus:ring-2 focus:ring-[#194A33]/35 min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="enq-subject"
                  className="block text-xs font-semibold text-[#0E271B] mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="enq-subject"
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-[#143726]/20 bg-white px-4 py-2.5 text-sm text-[#0E271B] focus:outline-none focus:ring-2 focus:ring-[#194A33]/35 min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="enq-message"
                  className="block text-xs font-semibold text-[#0E271B] mb-1.5"
                >
                  Plant List / Question
                </label>
                <textarea
                  id="enq-message"
                  required
                  rows={4}
                  minLength={5}
                  maxLength={1500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which plants, quantities, or delivery location you are enquiring about..."
                  className="w-full rounded-xl border border-[#143726]/20 bg-white px-4 py-3 text-sm text-[#0E271B] focus:outline-none focus:ring-2 focus:ring-[#194A33]/35 resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#143726] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E5239] disabled:opacity-60 transition-colors cursor-pointer min-h-[48px]"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
                </button>

                <a
                  href={buildGeneralWhatsAppUrl(
                    subject,
                    message || 'Hello! I would like to enquire about nursery plants.',
                    siteContent.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#143726]/22 bg-[#EEF3EA] px-5 py-3 text-sm font-medium text-[#143726] hover:bg-[#E1EADF] transition-colors min-h-[48px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp Instead</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
