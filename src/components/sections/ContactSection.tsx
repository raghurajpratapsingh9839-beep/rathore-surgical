import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
  Trash2,
  User,
} from 'lucide-react';
import { COMPANY_INFO, PrimaryProduct } from '../../data/catalogue';
import {
  buildMultiItemWhatsAppMessage,
  EnquiryLineItem,
  getWhatsAppUrl,
} from '../../utils/whatsapp';
import { useInView } from '../../hooks/useInView';
import { api, ApiError } from '../../lib/api';

interface ContactSectionProps {
  products: PrimaryProduct[];
  enquiryItems: EnquiryLineItem[];
  onAddQuickItem: (productCode: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearItems: () => void;
}

export function ContactSection({
  products,
  enquiryItems,
  onAddQuickItem,
  onUpdateQuantity,
  onRemoveItem,
  onClearItems,
}: ContactSectionProps) {
  const { ref, visible } = useInView();
  const [activeTab, setActiveTab] = useState<'enquiry' | 'contact'>('enquiry');

  // Shared / Enquiry form state
  const [senderName, setSenderName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [quickPickCode, setQuickPickCode] = useState(products[0]?.code || 'RS-01');
  const [copied, setCopied] = useState(false);

  // Enquiry submission state
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [enquirySuccessRef, setEnquirySuccessRef] = useState<string | null>(null);

  // Contact message form state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSuccessRef, setContactSuccessRef] = useState<string | null>(null);

  const composedMessage = buildMultiItemWhatsAppMessage({
    items: enquiryItems,
    senderName: senderName.trim() || undefined,
    organization: organization.trim() || undefined,
    city: city.trim() || undefined,
    notes: notes.trim() || undefined,
  });

  const whatsappHref = getWhatsAppUrl(composedMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSubmitEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    setEnquiryError(null);
    setEnquirySuccessRef(null);

    if (senderName.trim().length < 2) {
      setEnquiryError('Please enter your name (minimum 2 characters).');
      return;
    }
    if (phone.trim().length < 7) {
      setEnquiryError('Please enter a valid contact phone or WhatsApp number.');
      return;
    }
    if (enquiryItems.length === 0) {
      setEnquiryError('Please add at least one product or insert to submit an enquiry.');
      return;
    }

    setEnquiryLoading(true);
    try {
      const res = await api.submitEnquiry({
        customerName: senderName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        organization: organization.trim() || undefined,
        city: city.trim() || undefined,
        message: notes.trim() || undefined,
        source: 'website_form',
        website: honeypot,
        items: enquiryItems.map((item) => ({
          productCode: item.code ?? null,
          productName: item.name,
          specification: item.spec,
          quantity: item.quantity,
        })),
      });
      setEnquirySuccessRef(res.enquiry.referenceCode);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not submit enquiry. You can still send immediately via WhatsApp below.';
      setEnquiryError(message);
    } finally {
      setEnquiryLoading(false);
    }
  };

  const handleSubmitContact = async (e: FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactSuccessRef(null);

    if (contactName.trim().length < 2) {
      setContactError('Please enter your name.');
      return;
    }
    if (contactPhone.trim().length < 7) {
      setContactError('Please enter a valid phone number.');
      return;
    }
    if (contactMessage.trim().length < 5) {
      setContactError('Please enter a message (minimum 5 characters).');
      return;
    }

    setContactLoading(true);
    try {
      const res = await api.submitContact({
        name: contactName.trim(),
        phone: contactPhone.trim(),
        email: contactEmail.trim() || undefined,
        organization: contactOrg.trim() || undefined,
        subject: contactSubject.trim() || undefined,
        message: contactMessage.trim(),
        website: honeypot,
      });
      setContactSuccessRef(res.contact.referenceCode);
      setContactSubject('');
      setContactMessage('');
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not save message. Please use Call or Direct WhatsApp.';
      setContactError(message);
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <section
      id="contact"
      ref={ref}
      className="bg-luxury-grid relative bg-[#050507] py-16 text-white sm:py-24"
    >
      <div
        className={`mx-auto max-w-7xl px-4 transition-all duration-700 sm:px-6 lg:px-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <div className="space-y-2">
          <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
            Contact &amp; Enquiry Portal
          </span>
          <h2 className="font-display bg-silver-sheen text-3xl font-bold tracking-tight sm:text-4xl">
            Connect With Rathore Surgical
          </h2>
          <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
            Submit official multi-item enquiries directly to our catalogue portal or message{' '}
            <strong className="text-white">{COMPANY_INFO.contactPerson}</strong> via WhatsApp.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left: Verified Catalogue Business Card */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0b0c10] p-4 shadow-2xl sm:rounded-3xl sm:p-8">
              <div className="flex items-center gap-3.5 border-b border-zinc-800 pb-5 sm:gap-4 sm:pb-6">
                <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow ring-1 ring-[#D4AF37]/50 sm:h-14 sm:w-24">
                  <img
                    src={COMPANY_INFO.assets.logo}
                    alt="Rathore Surgical RS Emblem"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-lg font-bold text-white sm:text-xl">
                    {COMPANY_INFO.brandName}
                  </div>
                  <div className="text-[11px] font-medium tracking-wider text-[#F3D578] uppercase sm:text-xs">
                    {COMPANY_INFO.subtitle}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F3D578]">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                      Contact Person
                    </div>
                    <div className="mt-0.5 font-semibold text-white">
                      Attn: {COMPANY_INFO.contactPerson}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F3D578]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                      Business Address
                    </div>
                    <address className="mt-1 space-y-0.5 not-italic leading-relaxed text-zinc-300">
                      {COMPANY_INFO.addressLines.map((line) => (
                        <div key={line}>{line}</div>
                      ))}
                    </address>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F3D578]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                      Mobile / WhatsApp
                    </div>
                    <a
                      href={COMPANY_INFO.telHref}
                      className="font-mono-tech mt-1 inline-block text-lg font-bold text-[#F3D578] hover:underline"
                    >
                      {COMPANY_INFO.mobileDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <a
                  href={COMPANY_INFO.telHref}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-[#060609] px-4 py-3 text-xs font-semibold text-white transition hover:border-[#D4AF37]"
                >
                  <Phone className="h-4 w-4 text-[#D4AF37]" />
                  <span>Call {COMPANY_INFO.mobileDisplay}</span>
                </a>
                <a
                  href={getWhatsAppUrl(
                    `Hello ${COMPANY_INFO.brandName} (Attn: ${COMPANY_INFO.contactPerson}), I would like to enquire about your laparoscopic instruments catalogue.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-xs font-bold text-[#050507] transition hover:bg-emerald-300"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Direct WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-[#0b0c10] p-4 text-xs text-zinc-300">
              <Building2 className="h-5 w-5 shrink-0 text-[#D4AF37]" />
              <span>
                All address, mobile, and product code details shown here match Pages 01–08 of{' '}
                <strong className="text-white">Rathore_Surgical_Full_Catalogue.pdf</strong>.
              </span>
            </div>
          </div>

          {/* Right: Multi-Item Enquiry + Direct Contact Switcher */}
          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0b0c10] p-4 shadow-2xl sm:rounded-3xl sm:p-8 lg:col-span-7">
            {/* Tab Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('enquiry')}
                  className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-bold transition ${
                    activeTab === 'enquiry'
                      ? 'btn-gold-metallic'
                      : 'border border-zinc-700 bg-[#07080c] text-zinc-300 hover:border-[#D4AF37]/50'
                  }`}
                >
                  Instrument Enquiry ({enquiryItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('contact')}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                    activeTab === 'contact'
                      ? 'btn-gold-metallic'
                      : 'border border-zinc-700 bg-[#07080c] text-zinc-300 hover:border-[#D4AF37]/50'
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Contact Message</span>
                </button>
              </div>

              {activeTab === 'enquiry' && enquiryItems.length > 0 && (
                <button
                  type="button"
                  onClick={onClearItems}
                  className="text-xs font-medium text-zinc-400 hover:text-rose-300"
                >
                  Clear items ({enquiryItems.length})
                </button>
              )}
            </div>

            {activeTab === 'enquiry' ? (
              <form onSubmit={handleSubmitEnquiry} className="mt-5">
                {/* Hidden Honeypot against automated spam */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                {/* Quick Add Instrument Selector */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-2">
                  <select
                    aria-label="Select catalogue instrument to add"
                    value={quickPickCode}
                    onChange={(e) => setQuickPickCode(e.target.value)}
                    className="min-h-[44px] w-full min-w-0 flex-1 rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.code}>
                        {p.code}: {p.name} ({p.size}, {p.length})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onAddQuickItem(quickPickCode)}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-4 py-2.5 text-xs font-semibold text-[#F3D578] transition hover:bg-[#D4AF37]/25"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Instrument</span>
                  </button>
                </div>

                {/* Selected Items List */}
                <div className="mt-4 space-y-2">
                  {enquiryItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-700 bg-[#07080c] px-4 py-4 text-xs text-zinc-400">
                      Add one or more instruments above (or from the Catalogue) to submit an official
                      saved enquiry or send directly via WhatsApp.
                    </div>
                  ) : (
                    enquiryItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#07080c] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white">
                            {item.code && (
                              <span className="font-mono-tech mr-1.5 text-[#F3D578]">
                                {item.code}
                              </span>
                            )}
                            {item.name}
                          </div>
                          <div className="text-[11px] text-zinc-400">{item.spec}</div>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.name}`}
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-zinc-700 bg-[#101219] p-1 text-zinc-300 hover:text-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono-tech w-6 text-center text-xs font-bold text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.name}`}
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-zinc-700 bg-[#101219] p-1 text-zinc-300 hover:text-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => onRemoveItem(item.id)}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1 text-zinc-400 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Buyer Fields */}
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your Full Name *"
                    aria-label="Your Full Name"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone / WhatsApp Number *"
                    aria-label="Phone or WhatsApp Number"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email (optional)"
                    aria-label="Email address"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Hospital / Company"
                    aria-label="Hospital or Company"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City / State"
                    aria-label="City or State"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes (tip preferences, quantities, delivery)"
                    aria-label="Additional enquiry notes"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                </div>

                {/* Status Feedback */}
                {enquiryError && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-xs text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{enquiryError}</span>
                  </div>
                )}

                {enquirySuccessRef && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3.5 text-xs text-emerald-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>
                        Enquiry saved! Reference:{' '}
                        <strong className="font-mono-tech text-white">{enquirySuccessRef}</strong>
                      </span>
                    </div>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-emerald-400 px-3 py-1 text-[11px] font-bold text-[#050507]"
                    >
                      Also Send on WhatsApp
                    </a>
                  </div>
                )}

                {/* WhatsApp Preview */}
                <div className="mt-4 rounded-xl border border-zinc-800 bg-[#060609] p-3">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                    <span>WhatsApp Message Preview</span>
                    <span>To: +91 {COMPANY_INFO.mobileDisplay}</span>
                  </div>
                  <pre className="font-mono-tech max-h-24 overflow-y-auto break-words whitespace-pre-wrap text-[11px] leading-relaxed text-zinc-300">
                    {composedMessage}
                  </pre>
                </div>

                {/* Dual Submit + WhatsApp Actions */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
                  <button
                    type="submit"
                    disabled={enquiryLoading}
                    className="btn-gold-metallic col-span-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition disabled:opacity-60 sm:flex-1"
                  >
                    {enquiryLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Submit Enquiry</span>
                      </>
                    )}
                  </button>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-xs font-bold text-[#050507] transition hover:bg-emerald-300"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-[#060609] px-4 py-3 text-xs font-semibold text-zinc-200 transition hover:border-[#D4AF37]"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmitContact} className="mt-5 space-y-3.5">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your Full Name *"
                    aria-label="Contact Name"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="Phone Number *"
                    aria-label="Contact Phone"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email (optional)"
                    aria-label="Contact Email"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                  <input
                    type="text"
                    value={contactOrg}
                    onChange={(e) => setContactOrg(e.target.value)}
                    placeholder="Hospital / Organization"
                    aria-label="Contact Organization"
                    className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                </div>

                <input
                  type="text"
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="Subject (e.g., OEM / Wholesale / Custom Quote)"
                  aria-label="Message Subject"
                  className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                />

                <textarea
                  rows={4}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Write your message for Rathore Surgical *"
                  aria-label="Contact Message"
                  className="w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                />

                {contactError && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-xs text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{contactError}</span>
                  </div>
                )}

                {contactSuccessRef && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3.5 text-xs text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      Message received! Reference:{' '}
                      <strong className="font-mono-tech text-white">{contactSuccessRef}</strong>
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={contactLoading}
                  className="btn-gold-metallic inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition disabled:opacity-60"
                >
                  {contactLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Contact Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
