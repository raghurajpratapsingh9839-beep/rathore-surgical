import { Building2, CheckCircle2, Layers, MapPin, Phone, Ruler } from 'lucide-react';
import { COMPANY_INFO } from '../../data/catalogue';
import { useInView } from '../../hooks/useInView';
import { Tilt3DCard } from '../common/Tilt3DCard';

export function AboutSection() {
  const { ref, visible } = useInView();

  const highlights = [
    {
      icon: Layers,
      title: 'Complete Laparoscopic Range',
      text: 'Coded primary instruments from RS-01 through RS-10 alongside 32 Scissors & Graspers tips and dedicated 3 mm Inserts.',
    },
    {
      icon: Ruler,
      title: 'Standardized Surgical Dimensions',
      text: 'Engineered across 3 mm, 5 mm, and 10 mm diameters in 100 mm trocar working lengths and 360 mm instrument shafts.',
    },
    {
      icon: CheckCircle2,
      title: 'Visible Laser Engravings',
      text: 'Catalogue instruments carry clear handle markings including RATHORE SURGICAL, AUTOCLAVABLE 125, and MADE IN INDIA.',
    },
  ];

  return (
    <section
      id="about"
      ref={ref}
      className="bg-luxury-grid relative border-b border-zinc-800/80 bg-[#07080c] py-16 text-zinc-100 sm:py-24"
    >
      <div
        className={`mx-auto max-w-7xl px-4 transition-all duration-700 sm:px-6 lg:px-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Authentic Brand Vitrine Card */}
          <div className="lg:col-span-5">
            <Tilt3DCard maxTilt={5} className="rounded-2xl sm:rounded-3xl">
              <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#0b0c10] shadow-2xl shadow-black/70 sm:rounded-3xl">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-800 bg-[#08090d] px-4 py-3 sm:px-6 sm:py-4">
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <div className="flex h-10 w-16 shrink-0 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-[#D4AF37]/40 sm:h-11 sm:w-[72px]">
                      <img
                        src={COMPANY_INFO.assets.logo}
                        alt="Rathore Surgical Logo"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display truncate text-xs font-bold tracking-wider text-white sm:text-sm">
                        {COMPANY_INFO.brandName}
                      </div>
                      <div className="truncate text-[10px] font-medium text-[#F3D578] sm:text-[11px]">
                        {COMPANY_INFO.catalogueTitle}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tech shrink-0 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 text-[10px] font-semibold text-[#F3D578]">
                    PAGE 01
                  </span>
                </div>

                <div className="bg-white p-3.5 sm:p-5">
                  <img
                    src={COMPANY_INFO.assets.heroHandle}
                    alt="Rathore Surgical Autoclavable 125 Handle Detail"
                    className="w-full rounded-xl border border-zinc-200 object-cover shadow-sm sm:rounded-2xl"
                  />
                </div>

                <div className="border-t border-zinc-800 bg-[#08090d] px-4 py-3.5 sm:px-6 sm:py-4">
                  <div className="flex items-start gap-2.5 text-xs text-zinc-300">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <div>
                      <span className="font-semibold text-white">
                        Attn: {COMPANY_INFO.contactPerson}
                      </span>
                      <div className="mt-0.5 leading-relaxed text-zinc-400">
                        {COMPANY_INFO.addressLines.join(', ')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </div>

          {/* Right Narrative */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-2">
              <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
                <Building2 className="h-3.5 w-3.5 text-[#D4AF37]" />
                About Rathore Surgical
              </span>
              <h2 className="font-display bg-silver-sheen text-3xl font-bold tracking-tight sm:text-4xl">
                {COMPANY_INFO.tagline}
              </h2>
              <p className="text-base leading-relaxed text-zinc-300">
                Rathore Surgical supplies laparoscopic and surgical instruments from Vasai (East),
                Maharashtra. Our product catalogue brings together reusable trocar systems, insulated
                graspers, bipolar cutters and shearers, stainless steel needle holders, trumpet suction
                cannulas, and modular tip inserts engineered for minimally invasive surgery.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-zinc-800 bg-[#0b0c10] p-5 shadow-md transition hover:-translate-y-0.5 hover:border-[#D4AF37]/60"
                  >
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F3D578]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-sm font-bold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{item.text}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-r from-[#11131a] to-[#0a0b0f] p-4 text-white shadow-xl sm:px-6 sm:py-4">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#D4AF37] uppercase">
                  Direct Sales Contact
                </div>
                <div className="font-display text-base font-bold text-zinc-100">
                  {COMPANY_INFO.contactPerson} — Vasai (East), Maharashtra
                </div>
              </div>
              <a
                href={COMPANY_INFO.telHref}
                className="btn-gold-metallic inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition sm:w-auto sm:py-2"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call {COMPANY_INFO.mobileDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
