import { useEffect, useState } from 'react';
import { ChevronRight, Menu, MessageCircle, Phone, ShoppingBag, X } from 'lucide-react';
import { COMPANY_INFO } from '../../data/catalogue';
import { getWhatsAppUrl } from '../../utils/whatsapp';

interface NavbarProps {
  enquiryCount: number;
  onOpenEnquiryDrawer: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Catalogue', href: '#catalogue' },
  { label: '3D Showroom', href: '#showroom' },
  { label: 'Specifications', href: '#specifications' },
  { label: 'Scissors & Graspers', href: '#scissors-graspers' },
  { label: '3 mm Inserts', href: '#three-mm-inserts' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ enquiryCount, onOpenEnquiryDrawer }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const directWaUrl = getWhatsAppUrl(
    `Hello ${COMPANY_INFO.brandName} (Attn: ${COMPANY_INFO.contactPerson}), I would like to enquire about your laparoscopic & surgical instruments.`,
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/20 bg-[#050507]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3 xl:px-8">
          <a href="#top" className="group flex min-w-0 items-center gap-2 focus:outline-none sm:gap-2.5 xl:gap-3">
            <div className="flex h-9 w-13 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white px-1 py-0.5 shadow-md ring-1 ring-[#D4AF37]/55 transition-transform group-hover:scale-[1.03] sm:h-10 sm:w-16 sm:px-1.5 sm:py-1 xl:h-11 xl:w-[72px]">
              <img
                src={COMPANY_INFO.assets.logo}
                alt="Rathore Surgical RS Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="font-display bg-silver-sheen truncate text-sm font-bold tracking-wide min-[375px]:text-base xl:text-lg xl:tracking-wider">
                {COMPANY_INFO.brandName}
              </div>
              <div className="hidden text-[9px] font-semibold tracking-[0.18em] text-[#D4AF37] uppercase min-[360px]:block xl:text-[10px] xl:tracking-[0.22em]">
                Laparoscopic &amp; Surgical
              </div>
            </div>
          </a>

          {/* Desktop Navigation (compact at 1024px lg:, full spread at 1280px+ xl:) */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-2.5 lg:flex xl:gap-5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-[11px] font-medium tracking-wide text-zinc-300 transition-colors hover:text-[#F3D578] xl:text-xs"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onOpenEnquiryDrawer}
              aria-label={`Open Enquiry List (${enquiryCount} items)`}
              className="relative inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#0d0e14] px-2.5 py-1.5 text-xs font-semibold text-zinc-100 transition hover:border-[#F3D578] hover:text-[#F3D578] md:gap-2 md:px-3.5 md:py-2 lg:px-2.5 lg:py-1.5 xl:px-3.5 xl:py-2"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="hidden md:inline lg:hidden xl:inline">Enquiry List</span>
              <span className="btn-gold-metallic inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold">
                {enquiryCount}
              </span>
            </button>

            <a
              href="#contact"
              className="btn-gold-metallic hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap transition sm:inline-flex lg:px-3 lg:text-[11px] xl:px-4 xl:text-xs"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span>WhatsApp Enquiry</span>
            </a>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0b0c10] text-[#F3D578] transition hover:border-[#D4AF37] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Luxury Mobile Slide-Over Hamburger Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-[310px] flex-col border-l border-[#D4AF37]/30 bg-[#07080c] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-14 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-[#D4AF37]/50">
                  <img
                    src={COMPANY_INFO.assets.logo}
                    alt="Rathore Surgical"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <div className="font-display text-xs font-bold tracking-wider text-white">
                    {COMPANY_INFO.brandName}
                  </div>
                  <div className="text-[9px] tracking-[0.18em] text-[#D4AF37] uppercase">
                    Instruments Menu
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close mobile menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700 bg-[#0e1017] text-zinc-200 hover:border-[#D4AF37]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[46px] items-center justify-between rounded-xl border border-transparent bg-[#0b0c10] px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-[#D4AF37]/35 hover:text-[#F3D578]"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="h-4 w-4 text-[#D4AF37]" />
                </a>
              ))}
            </nav>

            {/* Quick Mobile Actions */}
            <div className="space-y-2.5 border-t border-zinc-800 bg-[#050507] p-4">
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="btn-gold-metallic flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Enquiry</span>
              </a>

              <a
                href={COMPANY_INFO.telHref}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-[#0b0c10] px-4 py-2.5 text-xs font-semibold text-zinc-200"
              >
                <Phone className="h-4 w-4 text-[#D4AF37]" />
                <span>Call {COMPANY_INFO.mobileDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
