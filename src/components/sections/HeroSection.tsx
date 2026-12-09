import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Box,
  ChevronDown,
  FastForward,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { COMPANY_INFO, PRIMARY_PRODUCTS, PrimaryProduct } from '../../data/catalogue';
import { HeroCanvas, IntroPhase } from '../three/HeroCanvas';
import { buildSingleProductWhatsAppMessage, getWhatsAppUrl } from '../../utils/whatsapp';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface HeroSectionProps {
  onInspectProduct: (product: PrimaryProduct) => void;
  onIntroStateChange?: (active: boolean) => void;
}

const HERO_PRESETS = [
  { id: 'hero-default', label: 'Handle Engraving', product: null as PrimaryProduct | null },
  { id: 'rs-01', label: 'RS-01 Grasper', product: PRIMARY_PRODUCTS[0] },
  { id: 'rs-03', label: 'RS-03 3 mm Cutter', product: PRIMARY_PRODUCTS[2] },
  { id: 'rs-04', label: 'RS-04 Needle Holder', product: PRIMARY_PRODUCTS[3] },
  { id: 'rs-08', label: 'RS-08 Suction', product: PRIMARY_PRODUCTS[7] },
];

export function HeroSection({ onInspectProduct, onIntroStateChange }: HeroSectionProps) {
  const reducedMotion = useReducedMotion();
  const [introPhase, setIntroPhase] = useState<IntroPhase>(
    reducedMotion ? 'complete' : 'black',
  );
  const [introRunId, setIntroRunId] = useState(0);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('hero-default');
  const [scrollProgress, setScrollProgress] = useState(0);

  const activePreset = HERO_PRESETS.find((p) => p.id === selectedPresetId) ?? HERO_PRESETS[0];

  useEffect(() => {
    if (reducedMotion) {
      setIntroPhase('complete');
      onIntroStateChange?.(false);
      return;
    }

    onIntroStateChange?.(true);
    setIntroPhase('black');

    const tLogo = window.setTimeout(() => setIntroPhase('logo'), 450);
    const tType = window.setTimeout(() => setIntroPhase('typography'), 1850);
    const tInst = window.setTimeout(() => setIntroPhase('instrument'), 3250);
    const tDone = window.setTimeout(() => {
      setIntroPhase('complete');
      onIntroStateChange?.(false);
    }, 4850);

    return () => {
      window.clearTimeout(tLogo);
      window.clearTimeout(tType);
      window.clearTimeout(tInst);
      window.clearTimeout(tDone);
    };
  }, [introRunId, reducedMotion, onIntroStateChange]);

  useEffect(() => {
    if (introPhase === 'complete') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIntroPhase('complete');
        onIntroStateChange?.(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [introPhase, onIntroStateChange]);

  useEffect(() => {
    const onScroll = () => {
      const ratio = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
      setScrollProgress(ratio);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const skipIntro = () => {
    setIntroPhase('complete');
    onIntroStateChange?.(false);
  };

  const replayIntro = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    setIntroRunId((n) => n + 1);
  };

  const quickWhatsAppUrl = getWhatsAppUrl(
    activePreset.product
      ? buildSingleProductWhatsAppMessage(
          activePreset.product.name,
          `${activePreset.product.size}, ${activePreset.product.length}`,
          activePreset.product.code,
        )
      : `Hello ${COMPANY_INFO.brandName} (Attn: ${COMPANY_INFO.contactPerson}), I would like to request product pricing and catalogue details for your laparoscopic & surgical instruments.`,
  );

  const isIntroActive = introPhase !== 'complete';

  return (
    <section
      id="top"
      className="bg-luxury-grid relative flex flex-col justify-between overflow-x-clip border-b border-[#D4AF37]/20 bg-[#050507] lg:min-h-[100svh]"
    >
      {/* Unified 3D WebGL Stage: Dedicated upper viewport on mobile (<lg), full-screen backdrop on desktop (lg+) */}
      <div
        className={`${
          isIntroActive
            ? 'fixed inset-0 z-50'
            : 'relative z-0 h-[260px] w-full min-[375px]:h-[295px] sm:h-[360px] md:h-[400px] lg:absolute lg:inset-0 lg:h-full'
        } transition-all duration-700`}
      >
        <HeroCanvas
          activeInstrument={activePreset.product}
          introPhase={introPhase}
          reducedMotion={reducedMotion}
          scrollProgress={scrollProgress}
        />

        {/* Subtle bottom fade on mobile & left-to-right scrim on desktop */}
        {!isIntroActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#050507] lg:via-[#050507]/72 lg:to-transparent"
          />
        )}

        {/* Mobile drag hint pill inside 3D window */}
        {!isIntroActive && (
          <div className="pointer-events-none absolute right-3 bottom-3 z-10 lg:hidden">
            <span className="font-mono-tech rounded-full border border-[#D4AF37]/35 bg-[#050507]/80 px-2.5 py-1 text-[10px] text-[#F3D578] backdrop-blur">
              Drag 3D · 360°
            </span>
          </div>
        )}

        {/* Cinematic Opening Typography Overlay */}
        {isIntroActive && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-4 py-6 sm:py-12">
            {/* Top Cinema Header & Skip Intro */}
            <div className="flex w-full max-w-7xl items-center justify-between gap-2">
              <div className="font-mono-tech flex min-w-0 flex-1 items-center gap-2 text-[10px] tracking-[0.16em] text-[#D4AF37]/85 uppercase sm:text-[11px] sm:tracking-[0.28em]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                <span className="truncate">Rathore Surgical · 3D Atelier</span>
              </div>

              <button
                type="button"
                onClick={skipIntro}
                className="pointer-events-auto inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#0b0c10]/85 px-3.5 py-2 text-[11px] font-semibold tracking-wider text-[#F3D578] uppercase backdrop-blur-md transition hover:border-[#F3D578] hover:bg-[#D4AF37]/15 sm:px-4 sm:text-xs"
              >
                <span>Skip Intro</span>
                <FastForward className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Center Animated Silver Typography */}
            <div
              className={`max-w-3xl px-2 text-center transition-all duration-1000 ${
                introPhase === 'typography'
                  ? 'translate-y-0 opacity-100'
                  : introPhase === 'instrument'
                    ? 'translate-y-16 opacity-85 sm:translate-y-28'
                    : 'translate-y-6 opacity-0'
              }`}
            >
              <div className="font-mono-tech mb-2 text-[10px] font-medium tracking-[0.22em] text-[#D4AF37] uppercase sm:text-[11px] sm:tracking-[0.35em]">
                {COMPANY_INFO.subtitle}
              </div>
              <h2 className="font-display bg-silver-sheen text-2xl font-extrabold tracking-[0.08em] min-[375px]:text-3xl sm:text-5xl sm:tracking-[0.14em] lg:text-7xl">
                {COMPANY_INFO.brandName}
              </h2>
              <div className="mx-auto mt-3 h-px w-36 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent sm:w-48" />
              <p className="mt-3 text-[11px] font-semibold tracking-[0.18em] text-zinc-300 uppercase sm:text-sm sm:tracking-[0.28em]">
                {COMPANY_INFO.tagline}
              </p>
            </div>

            {/* Bottom Intro Progress Cue */}
            <div className="flex flex-col items-center gap-2">
              <span className="font-mono-tech text-center text-[10px] tracking-[0.22em] text-zinc-400 uppercase sm:tracking-[0.28em]">
                {introPhase === 'black' && 'Initializing 3D Studio...'}
                {introPhase === 'logo' && 'Revealing RS Crest'}
                {introPhase === 'typography' && 'Laparoscopic Precision Engineering'}
                {introPhase === 'instrument' && 'Presenting Catalogue Specimen Stage'}
              </span>
              <div className="h-0.5 w-36 overflow-hidden rounded-full bg-zinc-800 sm:w-40">
                <div
                  className="h-full bg-gradient-to-r from-[#9a761c] via-[#f3d578] to-[#e2e8f0] transition-all duration-700"
                  style={{
                    width:
                      introPhase === 'black'
                        ? '15%'
                        : introPhase === 'logo'
                          ? '42%'
                          : introPhase === 'typography'
                            ? '72%'
                            : '98%',
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Main Hero Overlay HUD */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-4 pb-6 sm:px-6 lg:px-8 lg:pt-16 lg:pb-12 ${
          isIntroActive ? 'pointer-events-none opacity-0' : 'animate-cinematic-reveal opacity-100'
        }`}
      >
        <div className="max-w-xl space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#0b0c10]/90 px-3 py-1.5 text-[9.5px] font-semibold tracking-[0.1em] text-[#F3D578] uppercase backdrop-blur-md min-[375px]:text-[10px] min-[375px]:tracking-[0.14em] sm:gap-2 sm:px-3.5 sm:text-[11px] sm:tracking-[0.2em]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
              <span className="truncate">{COMPANY_INFO.catalogueTitle} · Pages 01–08</span>
            </span>

            {!reducedMotion && (
              <button
                type="button"
                onClick={replayIntro}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-zinc-700/80 bg-[#0b0c10]/90 px-3 py-1 text-[11px] font-medium text-zinc-300 backdrop-blur-md transition hover:border-[#D4AF37]/60 hover:text-[#F3D578]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Replay Intro</span>
              </button>
            )}
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            <h1 className="font-display bg-silver-sheen text-[1.7rem] leading-tight font-extrabold tracking-tight min-[375px]:text-3xl sm:text-5xl lg:text-6xl">
              {COMPANY_INFO.brandName}
            </h1>
            <p className="font-display bg-gold-sheen text-sm font-bold tracking-[0.14em] uppercase min-[375px]:text-base sm:text-xl sm:tracking-[0.16em]">
              {COMPANY_INFO.tagline}
            </p>
            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              {COMPANY_INFO.subtitle} — {COMPANY_INFO.subTagline.toLowerCase()}. Drag the 3D
              specimen stage to rotate 360°, explore all 10 coded instruments, 32 Scissors &amp;
              Graspers tips, and 3 mm inserts.
            </p>
          </div>

          {/* Verified catalogue markings */}
          <div className="flex flex-wrap gap-2">
            {COMPANY_INFO.verifiedMarkings.map((marking) => (
              <span
                key={marking}
                className="font-mono-tech inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/70 bg-[#0b0c10]/90 px-2.5 py-1.5 text-[10px] font-medium tracking-wider text-zinc-200 backdrop-blur sm:px-3 sm:text-[11px]"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                {marking}
              </span>
            ))}
          </div>

          {/* Mobile-friendly easy-tap CTAs (full-width on <640px, inline on desktop) */}
          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href="#showroom"
              className="btn-gold-metallic inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5 sm:w-auto"
            >
              <Box className="h-4 w-4" />
              <span>Interactive 3D Showroom</span>
            </a>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
              <a
                href="#catalogue"
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-zinc-500/60 bg-[#0b0c10]/85 px-4 py-3 text-xs font-semibold text-zinc-100 backdrop-blur transition hover:border-[#D4AF37] hover:text-[#F3D578] sm:px-6 sm:text-sm"
              >
                <span>Catalogue</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200 backdrop-blur transition hover:border-emerald-300 hover:bg-emerald-500/20 sm:px-5 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="grid grid-cols-3 gap-2.5 border-t border-zinc-800/90 pt-4 sm:gap-4 sm:pt-5">
            <div>
              <div className="font-display text-xl font-bold text-white min-[375px]:text-2xl sm:text-3xl">
                10
              </div>
              <div className="text-[11px] leading-snug text-zinc-400 sm:text-xs">
                Coded Instruments
              </div>
            </div>
            <div>
              <div className="font-display text-xl font-bold text-[#F3D578] min-[375px]:text-2xl sm:text-3xl">
                32
              </div>
              <div className="text-[11px] leading-snug text-zinc-400 sm:text-xs">
                Scissors &amp; Graspers
              </div>
            </div>
            <div>
              <div className="font-display text-xl font-bold text-zinc-200 min-[375px]:text-2xl sm:text-3xl">
                3 mm
              </div>
              <div className="text-[11px] leading-snug text-zinc-400 sm:text-xs">
                Inserts &amp; 5/10 mm
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Instrument Dock */}
      <div
        className={`relative z-10 mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 lg:px-8 ${
          isIntroActive ? 'pointer-events-none opacity-0' : 'opacity-100 transition-opacity duration-700'
        }`}
      >
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#0b0c10]/90 p-3 backdrop-blur-xl sm:flex-row sm:items-center">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="font-mono-tech mr-1.5 hidden text-[10px] tracking-wider text-[#D4AF37] uppercase md:inline">
              3D Stage Focus:
            </span>
            {HERO_PRESETS.map((preset) => {
              const active = preset.id === selectedPresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`min-h-[36px] shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'btn-gold-metallic'
                      : 'border border-zinc-700/80 bg-[#07080b] text-zinc-300 hover:border-[#D4AF37]/50 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 pt-2 sm:border-t-0 sm:pt-0">
            <span className="font-mono-tech text-[10px] text-zinc-400">
              Drag 3D 360° · Actual Catalogue Photos
            </span>

            {activePreset.product ? (
              <button
                type="button"
                onClick={() => onInspectProduct(activePreset.product!)}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 py-1 text-xs font-semibold text-[#F3D578] hover:underline"
              >
                <span>Open 360° Modal</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <a
                href="#about"
                aria-label="Scroll down to About Rathore Surgical"
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 py-1 text-xs font-semibold text-zinc-300 hover:text-[#F3D578]"
              >
                <span>Scroll</span>
                <ChevronDown className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
