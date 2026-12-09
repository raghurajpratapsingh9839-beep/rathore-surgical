import { Lock } from 'lucide-react';
import { COMPANY_INFO } from '../../data/catalogue';

interface FooterProps {
  onNavigateAdmin?: () => void;
}

export function Footer({ onNavigateAdmin }: FooterProps) {
  return (
    <footer className="border-t border-[#D4AF37]/20 bg-[#030305] py-8 text-xs text-zinc-400 sm:py-10">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-16 shrink-0 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-[#D4AF37]/40">
            <img
              src={COMPANY_INFO.assets.logo}
              alt="Rathore Surgical Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-white">{COMPANY_INFO.brandName}</div>
            <div className="text-[11px] text-[#D4AF37]">{COMPANY_INFO.subtitle}</div>
          </div>
        </div>

        <div className="space-y-1.5 text-left sm:text-right">
          <div className="font-medium text-zinc-300">
            Attn: {COMPANY_INFO.contactPerson} · Mobile:{' '}
            <a href={COMPANY_INFO.telHref} className="text-[#F3D578] hover:underline">
              {COMPANY_INFO.mobileDisplay}
            </a>
          </div>
          <div className="leading-relaxed">{COMPANY_INFO.addressLines.join(', ')}</div>
          {onNavigateAdmin && (
            <div className="pt-1.5">
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-zinc-800 bg-[#0b0c10] px-3.5 py-1.5 text-[11px] font-medium text-zinc-400 transition hover:border-[#D4AF37]/50 hover:text-[#F3D578]"
              >
                <Lock className="h-3 w-3 text-[#D4AF37]" />
                <span>Admin Portal</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
