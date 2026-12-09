import { useMemo, useState } from 'react';
import { Maximize2, MessageCircle, Plus, Search } from 'lucide-react';
import { COMPANY_INFO, SCISSORS_AND_GRASPERS, TipInsertItem } from '../../data/catalogue';
import { buildSingleProductWhatsAppMessage, getWhatsAppUrl } from '../../utils/whatsapp';
import { Tilt3DCard } from '../common/Tilt3DCard';
import { useInView } from '../../hooks/useInView';

interface ScissorsGraspersSectionProps {
  items?: TipInsertItem[];
  onAddInsertEnquiry: (name: string, spec: string, id: string) => void;
  onOpenPlate: (title: string, subtitle: string, image: string) => void;
}

type GroupFilter = 'All' | TipInsertItem['group'];

const GROUPS: GroupFilter[] = ['All', 'Scissors', 'Graspers & Dissectors', 'Clamps & Specialty'];

export function ScissorsGraspersSection({
  items = SCISSORS_AND_GRASPERS,
  onAddInsertEnquiry,
  onOpenPlate,
}: ScissorsGraspersSectionProps) {
  const { ref, visible } = useInView();
  const [group, setGroup] = useState<GroupFilter>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (group !== 'All' && item.group !== group) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, group, query]);

  return (
    <section
      id="scissors-graspers"
      ref={ref}
      className="bg-luxury-grid border-b border-zinc-800/80 bg-[#050507] py-16 text-white sm:py-24"
    >
      <div
        className={`mx-auto max-w-7xl px-4 transition-all duration-700 sm:px-6 lg:px-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
              Catalogue Page 07 · Scissors &amp; Graspers Range
            </span>
            <h2 className="font-display bg-silver-sheen text-3xl font-bold tracking-tight sm:text-4xl">
              Scissors &amp; Graspers Collection
            </h2>
            <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
              All 32 surgical tip configurations reproduced directly from Page 07 of the Rathore
              Surgical Instruments Catalogue.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenPlate(
                'Rathore Surgical — Scissors & Graspers Range',
                'Official Catalogue Reference Plate (Page 07)',
                COMPANY_INFO.assets.page7Plate,
              )
            }
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border border-[#D4AF37]/45 bg-[#0b0c10] px-5 py-2.5 text-xs font-semibold text-[#F3D578] transition hover:border-[#F3D578] hover:bg-[#D4AF37]/15 lg:self-auto"
          >
            <Maximize2 className="h-4 w-4 text-[#D4AF37]" />
            <span>View Full Page 07 Catalogue Plate</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-[#0b0c10] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {GROUPS.map((g) => {
              const count =
                g === 'All'
                  ? items.length
                  : items.filter((item) => item.group === g).length;
              const active = group === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroup(g)}
                  className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:min-h-0 ${
                    active
                      ? 'btn-gold-metallic'
                      : 'border border-zinc-700/80 bg-[#060609] text-zinc-300 hover:border-[#D4AF37]/50 hover:text-white'
                  }`}
                >
                  {g} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Maryland, Allis, Hook..."
              aria-label="Search Scissors and Graspers"
              className="min-h-[44px] w-full rounded-full border border-zinc-700 bg-[#060609] py-2 pr-4 pl-10 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:min-h-0 sm:text-xs"
            />
          </div>
        </div>

        {/* Grid of all 32 actual cutouts inside 3D tilt frames: 2 per row at 360px+ */}
        <div className="mt-6 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:mt-8 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((tip) => {
            const waUrl = getWhatsAppUrl(
              buildSingleProductWhatsAppMessage(tip.name, `${tip.group} · Page 07`),
            );

            return (
              <Tilt3DCard key={tip.id} className="rounded-2xl" maxTilt={5}>
                <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-b from-[#11131a] to-[#0a0b0f] transition-colors hover:border-[#D4AF37]/60 hover:shadow-xl">
                  <div className="m-2.5 mb-0 flex h-28 items-center justify-center rounded-xl bg-white p-2.5 sm:m-3 sm:mb-0 sm:h-36 sm:p-3">
                    <img
                      src={tip.image}
                      alt={tip.name}
                      loading="lazy"
                      className="max-h-full w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                    <div>
                      <span className="font-mono-tech block truncate text-[9px] font-semibold tracking-wider text-[#D4AF37] uppercase sm:text-[10px]">
                        {tip.group}
                      </span>
                      <h3 className="font-display mt-0.5 line-clamp-2 text-xs font-bold text-white sm:text-sm">
                        {tip.name}
                      </h3>
                      <p className="mt-0.5 hidden text-[11px] text-zinc-400 sm:block">
                        {tip.diameterNote}
                      </p>
                    </div>

                    <div className="mt-2.5 grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2 sm:mt-3 sm:gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onAddInsertEnquiry(tip.name, `${tip.group} (Page 07)`, tip.id)
                        }
                        className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border border-zinc-700 bg-[#07080c] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-200 transition hover:border-[#D4AF37]/60 hover:text-[#F3D578]"
                      >
                        <Plus className="h-3 w-3 text-[#D4AF37]" />
                        <span>Add</span>
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-gold-metallic inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>Enquire</span>
                      </a>
                    </div>
                  </div>
                </article>
              </Tilt3DCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
