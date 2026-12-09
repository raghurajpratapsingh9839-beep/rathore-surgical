import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/catalogue';
import { api, ApiError } from '../../lib/api';
import {
  buildMultiItemWhatsAppMessage,
  EnquiryLineItem,
  getWhatsAppUrl,
} from '../../utils/whatsapp';

interface EnquiryDrawerProps {
  open: boolean;
  items: EnquiryLineItem[];
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClear: () => void;
}

export function EnquiryDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClear,
}: EnquiryDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const waHref = getWhatsAppUrl(
    buildMultiItemWhatsAppMessage({
      items,
      senderName: customerName.trim() || undefined,
      notes: notes.trim() || undefined,
    }),
  );

  const handleDirectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessRef(null);

    if (items.length === 0) {
      setError('Add at least one instrument before submitting.');
      return;
    }
    if (customerName.trim().length < 2 || phone.trim().length < 7) {
      setError('Please enter your name and valid phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitEnquiry({
        customerName: customerName.trim(),
        phone: phone.trim(),
        message: notes.trim() || undefined,
        source: 'enquiry_drawer',
        items: items.map((item) => ({
          productCode: item.code ?? null,
          productName: item.name,
          specification: item.spec,
          quantity: item.quantity,
        })),
      });
      setSuccessRef(res.enquiry.referenceCode);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not save enquiry to server. You can send via WhatsApp below.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="WhatsApp & Portal Enquiry List"
      className="fixed inset-0 z-50 flex justify-end bg-black/78 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#D4AF37]/30 bg-[#0b0c10] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0 pr-2">
            <h2 className="font-display text-lg font-bold text-white">Enquiry List</h2>
            <p className="text-xs text-[#F3D578]">
              Submit online or send to {COMPANY_INFO.contactPerson} ({COMPANY_INFO.mobileDisplay})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry drawer"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-zinc-700 bg-[#12141c] p-2 text-zinc-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-700 bg-[#07080c] p-8 text-center text-sm text-zinc-400">
              Your enquiry list is empty. Click <strong className="text-[#F3D578]">Add</strong> on
              any catalogue product or tip insert to build a multi-item quote request.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#07080c] p-3.5"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">
                    {item.code && (
                      <span className="font-mono-tech mr-1.5 text-[#F3D578]">{item.code}</span>
                    )}
                    {item.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-zinc-400">{item.spec}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-zinc-700 bg-[#12141c] p-1 text-zinc-300"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono-tech w-6 text-center text-xs font-bold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-zinc-700 bg-[#12141c] p-1 text-zinc-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => onRemoveItem(item.id)}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1 text-zinc-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}

          {items.length > 0 && (
            <form id="drawer-enquiry-form" onSubmit={handleDirectSubmit} className="space-y-2.5 pt-2">
              <div className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                Quick Submit Details
              </div>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Full Name *"
                className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp Number *"
                className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Hospital / notes (optional)"
                className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </form>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {successRef && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Enquiry recorded! Ref:{' '}
                <strong className="font-mono-tech text-white">{successRef}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2.5 border-t border-zinc-800 bg-[#07080c] p-4 sm:p-5">
          {items.length > 0 && (
            <button
              type="submit"
              form="drawer-enquiry-form"
              disabled={submitting}
              className="btn-gold-metallic inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition disabled:opacity-60"
            >
              {submitting ? (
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
          )}

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-xs font-bold text-[#050507] transition hover:bg-emerald-300"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Send via WhatsApp</span>
          </a>

          <div className="flex gap-2">
            <a
              href="#contact"
              onClick={onClose}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-xl border border-zinc-700 bg-[#12141c] py-2 text-center text-xs font-semibold text-zinc-200 hover:border-[#D4AF37]"
            >
              Full Contact Form
            </a>
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-zinc-700 bg-[#12141c] px-4 py-2 text-xs font-semibold text-rose-300 hover:border-rose-400"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
