import { Eye, Maximize2, MessageCircle, Plus } from 'lucide-react';
import {
  COMPANY_INFO,
  PRIMARY_PRODUCTS,
  PrimaryProduct,
  THREE_MM_INSERTS,
} from '../../data/catalogue';
import { buildSingleProductWhatsAppMessage, getWhatsAppUrl } from '../../utils/whatsapp';
import { Tilt3DCard } from '../common/Tilt3DCard';
import { useInView } from '../../hooks/useInView';

interface ThreeMmInsertsSectionProps {
  products?: PrimaryProduct[];
  inserts?: typeof THREE_MM_INSERTS;
  onAddInsertEnquiry: (name: string, spec: string, id: string, code?: string) => void;
  onViewProduct: (product: PrimaryProduct) => void;
  onOpenPlate: (title: string, subtitle: string, image: string) => void;
}

export function ThreeMmInsertsSection({
  products = PRIMARY_PRODUCTS,
  inserts = THREE_MM_INSERTS,
  onAddInsertEnquiry,
  onViewProduct,
  onOpenPlate,
}: ThreeMmInsertsSectionProps) {
  const { ref, visible } = useInView();
  const compatiblePrimary = products.filter((p) => p.diameterTags.includes('3 mm'));

  return (
    <section
      id="three-mm-inserts"
      ref={ref}
      className="border-b border-zinc-800/80 bg-[#08090d] py-16 text-zinc-100 sm:py-24"
    >
      <div
        className={`mx-auto max-w-7xl px-4 transition-all duration-700 sm:px-6 lg:px-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
              Catalogue Page 08 · Pediatric &amp; Micro-Laparoscopic 3 mm
            </span>
            <h2 className="font-display bg-silver-sheen text-3xl font-bold tracking-tight sm:text-4xl">
              3 mm Inserts Collection
            </h2>
            <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
              Dedicated 3 mm Inserts featured on Page 08 of the Rathore Surgical catalogue, paired
              with our primary 3 mm instruments (RS-03 and RS-10).
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenPlate(
                'Rathore Surgical — 3 mm Inserts Range',
                'Official Catalogue Reference Plate (Page 08)',
                COMPANY_INFO.assets.page8Plate,
              )
            }
            className="btn-silver-metallic inline-flex min-h-[42px] items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs font-bold shadow-sm transition lg:self-auto"
          >
            <Maximize2 className="h-4 w-4" />
            <span>View Full Page 08 Catalogue Plate</span>
          </button>
        </div>

        {/* Dedicated 3 mm Inserts Cards — 2-per-row on 375px+, 3-per-row on md+ */}
        <div className="mt-8 grid grid-cols-1 gap-4 min-[375px]:grid-cols-2 sm:gap-6 md:grid-cols-3">
          {inserts.map((insert) => {
            const waUrl = getWhatsAppUrl(
              buildSingleProductWhatsAppMessage(
                `${insert.name} (3 mm Insert)`,
                `Size: ${insert.size} · Catalogue Page ${insert.cataloguePage}`,
              ),
            );
            return (
              <Tilt3DCard key={insert.id} className="rounded-2xl sm:rounded-3xl" maxTilt={6}>
                <article className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#11131a] to-[#0a0b0f] shadow-xl transition-colors hover:border-[#D4AF37] sm:rounded-3xl">
                  <div className="flex items-center justify-between border-b border-zinc-800 bg-[#07080c] px-3.5 py-2.5 text-white sm:px-5 sm:py-3">
                    <span className="font-mono-tech text-[10px] font-bold tracking-wider text-[#F3D578] sm:text-xs">
                      3 mm INSERT
                    </span>
                    <span className="font-mono-tech text-[10px] text-zinc-400 sm:text-[11px]">
                      PG {insert.cataloguePage}
                    </span>
                  </div>

                  <div className="m-3 mb-0 flex h-32 items-center justify-center rounded-xl bg-white p-3 sm:m-4 sm:mb-0 sm:h-44 sm:rounded-2xl sm:p-4">
                    <img
                      src={insert.image}
                      alt={`${insert.name} 3 mm Insert`}
                      className="max-h-full w-auto max-w-full object-contain"
                    />
                  </div>

                  <div className="p-3.5 sm:p-5">
                    <h3 className="font-display text-sm font-bold text-white min-[390px]:text-base sm:text-xl">
                      {insert.name}
                    </h3>
                    <div className="mt-2.5 flex items-center justify-between rounded-xl border border-zinc-800 bg-[#060609] px-3 py-2 text-xs sm:mt-3 sm:px-3.5 sm:py-2.5">
                      <span className="font-semibold text-zinc-400 uppercase">Size</span>
                      <span className="font-mono-tech font-bold text-[#F3D578]">{insert.size}</span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-1.5 sm:mt-4 sm:gap-2 lg:grid-cols-2">
                      <button
                        type="button"
                        onClick={() =>
                          onAddInsertEnquiry(
                            `${insert.name} (3 mm Insert)`,
                            `Size: ${insert.size} (Page 08)`,
                            insert.id,
                          )
                        }
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-[#07080c] px-3 py-2 text-[11px] font-semibold whitespace-nowrap text-zinc-200 transition hover:border-[#D4AF37]/60 hover:text-[#F3D578] sm:py-2.5 sm:text-xs"
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                        <span>Add to List</span>
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-gold-metallic inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold whitespace-nowrap transition sm:py-2.5 sm:text-xs"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Send Enquiry</span>
                      </a>
                    </div>
                  </div>
                </article>
              </Tilt3DCard>
            );
          })}
        </div>

        {/* Companion 3 mm Primary Instruments */}
        <div className="mt-10 rounded-2xl border border-zinc-800 bg-[#0b0c10] p-4 sm:rounded-3xl sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Matching 3 mm Catalogue Instruments
              </h3>
              <p className="text-xs text-zinc-400">
                Primary 3 mm laparoscopic instruments from Pages 03 and 06 of the catalogue.
              </p>
            </div>
            <span className="font-mono-tech rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/15 px-3 py-1 text-xs font-bold text-[#F3D578]">
              RS-03 &amp; RS-10
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {compatiblePrimary.map((prod) => (
              <div
                key={prod.id}
                className="flex flex-col gap-3.5 rounded-2xl border border-zinc-800 bg-[#07080c] p-3.5 sm:flex-row sm:items-center sm:gap-4 sm:p-4"
              >
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="mx-auto h-20 w-20 shrink-0 rounded-xl border border-zinc-700 bg-white object-contain p-1.5 sm:mx-0 sm:h-24 sm:w-24"
                />
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <span className="font-mono-tech text-xs font-bold text-[#F3D578]">
                    {prod.code} · PAGE {prod.cataloguePage}
                  </span>
                  <h4 className="font-display text-sm font-bold text-white sm:text-base">{prod.name}</h4>
                  <p className="font-mono-tech mt-1 text-xs text-zinc-400">
                    Size: {prod.size} · Length: {prod.length}
                  </p>
                </div>
                <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:flex-col">
                  <button
                    type="button"
                    onClick={() => onViewProduct(prod)}
                    className="btn-silver-metallic inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View Product</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAddInsertEnquiry(
                        prod.name,
                        `Size: ${prod.size}, Length: ${prod.length}`,
                        prod.id,
                        prod.code,
                      )
                    }
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-zinc-700 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:border-[#D4AF37]/60 hover:text-[#F3D578]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>Enquire</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
