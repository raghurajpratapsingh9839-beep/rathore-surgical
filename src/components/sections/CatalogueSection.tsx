import { useMemo, useState } from 'react';
import { Eye, MessageCircle, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { InstrumentCategory, PRIMARY_PRODUCTS, PrimaryProduct } from '../../data/catalogue';
import { buildSingleProductWhatsAppMessage, getWhatsAppUrl } from '../../utils/whatsapp';
import { Tilt3DCard } from '../common/Tilt3DCard';
import { useInView } from '../../hooks/useInView';

interface CatalogueSectionProps {
  products?: PrimaryProduct[];
  onViewProduct: (product: PrimaryProduct) => void;
  onAddEnquiry: (product: PrimaryProduct) => void;
}

type CategoryFilter = 'All' | InstrumentCategory;
type DiameterFilter = 'All' | '3 mm' | '5 mm' | '10 mm';

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Graspers & Needle Holders',
  'Bipolar & Shearers',
  'Trocars',
  'Suction & Irrigation',
];

const DIAMETERS: DiameterFilter[] = ['All', '3 mm', '5 mm', '10 mm'];

export function CatalogueSection({
  products = PRIMARY_PRODUCTS,
  onViewProduct,
  onAddEnquiry,
}: CatalogueSectionProps) {
  const { ref, visible } = useInView();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [diameter, setDiameter] = useState<DiameterFilter>('All');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (diameter !== 'All' && !item.diameterTags.includes(diameter)) return false;
      if (
        q &&
        !item.code.toLowerCase().includes(q) &&
        !item.name.toLowerCase().includes(q) &&
        !item.size.toLowerCase().includes(q) &&
        !item.length.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, search, category, diameter]);

  return (
    <section
      id="catalogue"
      ref={ref}
      className="border-b border-zinc-800/80 bg-[#08090d] py-16 text-zinc-100 sm:py-24"
    >
      <div
        className={`mx-auto max-w-7xl px-4 transition-all duration-700 sm:px-6 lg:px-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
              Pages 02–06 · Primary Range
            </span>
            <h2 className="font-display bg-silver-sheen text-3xl font-bold tracking-tight sm:text-4xl">
              Laparoscopic Product Catalogue
            </h2>
            <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
              Actual catalogue photographs, official product codes (RS-01 to RS-10), and verified
              size and length specifications in interactive 3D showcase cards.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search RS-01, Trocar, 3 mm..."
              aria-label="Search laparoscopic catalogue"
              className="min-h-[44px] w-full rounded-full border border-zinc-700 bg-[#0d0f15] py-2.5 pr-4 pl-10 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 sm:min-h-0 sm:text-sm"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-[#0d0e14] p-3.5 sm:mt-8 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400 uppercase sm:text-xs">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#D4AF37]" />
              Category:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] rounded-full px-3 py-1.5 text-[11px] font-semibold transition sm:min-h-0 sm:px-3.5 sm:text-xs ${
                  category === cat
                    ? 'btn-silver-metallic shadow-sm'
                    : 'border border-zinc-700/80 bg-[#07080c] text-zinc-300 hover:border-[#D4AF37]/50 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold text-zinc-400 uppercase sm:text-xs">
              Size:
            </span>
            {DIAMETERS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiameter(d)}
                className={`font-mono-tech min-h-[36px] rounded-full px-3 py-1 text-[11px] font-semibold transition sm:min-h-0 sm:text-xs ${
                  diameter === d
                    ? 'btn-gold-metallic'
                    : 'border border-zinc-700/80 bg-[#07080c] text-zinc-300 hover:border-[#D4AF37]/50'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Tilt Cards Grid: 1-col at 320px, 2-per-row at 375px-767px, 2/3-col on tablet/desktop */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-zinc-700 bg-[#0b0c10] p-8 text-center sm:mt-10 sm:p-12">
            <p className="font-display text-lg font-semibold text-white">
              No matching catalogue instruments found.
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              Reset your filters to inspect all 10 coded instruments (RS-01 through RS-10).
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setDiameter('All');
              }}
              className="btn-gold-metallic mt-4 min-h-[42px] rounded-full px-5 py-2 text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-3.5 min-[375px]:grid-cols-2 sm:mt-8 sm:gap-6 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const whatsappHref = getWhatsAppUrl(
                buildSingleProductWhatsAppMessage(
                  product.name,
                  `Size: ${product.size}, Length: ${product.length}`,
                  product.code,
                ),
              );

              return (
                <Tilt3DCard
                  key={product.id}
                  className="rounded-2xl sm:rounded-3xl"
                  maxTilt={6}
                >
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#11131b] to-[#0a0b0f] shadow-xl shadow-black/50 transition-colors duration-300 hover:border-[#D4AF37]/65 sm:rounded-3xl">
                    {/* Top Metallic Header */}
                    <div className="flex items-center justify-between border-b border-zinc-800/80 px-3 pt-3 pb-2.5 sm:px-5 sm:pt-4 sm:pb-3">
                      <span className="btn-gold-metallic font-mono-tech rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider sm:px-3 sm:py-1 sm:text-xs">
                        {product.code}
                      </span>
                      <span className="font-mono-tech text-[10px] font-medium text-zinc-400 sm:text-[11px]">
                        PG {product.cataloguePage}
                      </span>
                    </div>

                    {/* Actual Catalogue Photo Specimen Recess */}
                    <div className="relative mx-2.5 mt-2.5 flex h-36 items-center justify-center overflow-hidden rounded-xl border border-zinc-300/20 bg-white p-2.5 shadow-inner sm:mx-4 sm:mt-4 sm:h-60 sm:rounded-2xl sm:p-4">
                      <img
                        src={product.image}
                        alt={`${product.code} ${product.name}`}
                        loading="lazy"
                        className="max-h-full w-auto max-w-full rounded-lg object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
                      <div>
                        <div className="truncate text-[10px] font-semibold tracking-wider text-[#D4AF37] uppercase sm:text-[11px]">
                          {product.category}
                        </div>
                        <h3 className="font-display mt-1 line-clamp-2 text-xs leading-snug font-bold tracking-tight text-white min-[390px]:text-sm sm:line-clamp-none sm:text-lg">
                          {product.name}
                        </h3>

                        {/* Exact Size & Length Spec Block */}
                        <dl className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl border border-zinc-800 bg-[#060609] p-2 sm:mt-4 sm:gap-3 sm:rounded-2xl sm:p-3">
                          <div className="min-w-0">
                            <dt className="text-[9px] font-semibold tracking-wider text-zinc-400 uppercase sm:text-[10px]">
                              Size
                            </dt>
                            <dd className="font-mono-tech mt-0.5 truncate text-[11px] font-bold text-[#F3D578] sm:text-sm">
                              {product.size}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-[9px] font-semibold tracking-wider text-zinc-400 uppercase sm:text-[10px]">
                              Length
                            </dt>
                            <dd className="font-mono-tech mt-0.5 truncate text-[11px] font-bold text-zinc-100 sm:text-sm">
                              {product.length}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {/* Required Action Buttons — stacked full-width on 2-up phones, side-by-side on sm+ */}
                      <div className="mt-3 flex flex-col gap-1.5 sm:mt-5 sm:gap-2">
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => onViewProduct(product)}
                            className="btn-silver-metallic inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-bold whitespace-nowrap transition sm:min-h-[42px] xl:px-3 sm:py-2.5 sm:text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 shrink-0" />
                            <span>View Product</span>
                          </button>

                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-gold-metallic inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-bold whitespace-nowrap transition sm:min-h-[42px] xl:px-3 sm:py-2.5 sm:text-xs"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>Send Enquiry</span>
                          </a>
                        </div>

                        <button
                          type="button"
                          onClick={() => onAddEnquiry(product)}
                          className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-zinc-800 bg-[#07080c] px-2.5 py-1.5 text-[10px] font-semibold text-zinc-300 transition hover:border-[#D4AF37]/60 hover:text-[#F3D578] sm:min-h-[38px] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[11px]"
                        >
                          <Plus className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                          <span className="truncate">Add to Enquiry</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </Tilt3DCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
