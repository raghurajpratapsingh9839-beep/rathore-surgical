import { Eye, MessageCircle, Printer } from 'lucide-react';
import { PRIMARY_PRODUCTS, PrimaryProduct } from '../../data/catalogue';
import { buildSingleProductWhatsAppMessage, getWhatsAppUrl } from '../../utils/whatsapp';
import { useInView } from '../../hooks/useInView';

interface SpecificationsSectionProps {
  products?: PrimaryProduct[];
  onInspectProduct: (product: PrimaryProduct) => void;
}

export function SpecificationsSection({
  products = PRIMARY_PRODUCTS,
  onInspectProduct,
}: SpecificationsSectionProps) {
  const { ref, visible } = useInView();

  return (
    <section
      id="specifications"
      ref={ref}
      className="border-b border-zinc-800/80 bg-[#08090d] py-16 text-zinc-100 sm:py-24"
    >
      <div
        className={`mx-auto max-w-7xl px-4 transition-all duration-700 sm:px-6 lg:px-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
              Technical Specification Matrix
            </span>
            <h2 className="font-display bg-silver-sheen text-3xl font-bold tracking-tight sm:text-4xl">
              Product Specifications (RS-01 – RS-10)
            </h2>
            <p className="max-w-2xl text-sm text-zinc-400">
              Complete dimensional summary reproducing exact product codes, names, sizes, and
              working lengths from pages 02–06 of the Rathore Surgical catalogue.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border border-zinc-700 bg-[#0e1017] px-4 py-2 text-xs font-semibold text-zinc-200 shadow-sm transition hover:border-[#D4AF37] hover:text-[#F3D578] sm:self-auto"
          >
            <Printer className="h-4 w-4 text-[#D4AF37]" />
            <span>Print Spec Sheet</span>
          </button>
        </div>

        {/* Mobile-First Stacked Specification Cards (< 768px — zero horizontal scroll) */}
        <div className="mt-6 grid gap-3 md:hidden">
          {products.map((product) => {
            const waHref = getWhatsAppUrl(
              buildSingleProductWhatsAppMessage(
                product.name,
                `Size: ${product.size}, Length: ${product.length}`,
                product.code,
              ),
            );
            return (
              <div
                key={product.id}
                className="rounded-2xl border border-zinc-800 bg-[#0b0c10] p-4 shadow-md"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-14 w-14 shrink-0 rounded-xl border border-zinc-700 bg-white object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="btn-gold-metallic font-mono-tech rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                        {product.code}
                      </span>
                      <span className="font-mono-tech text-[10px] text-zinc-400">
                        PAGE {product.cataloguePage}
                      </span>
                    </div>
                    <h3 className="font-display mt-1 text-sm font-bold text-white">
                      {product.name}
                    </h3>
                    <div className="text-[11px] text-zinc-400">{product.category}</div>
                  </div>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-zinc-800 bg-[#060609] p-2.5 text-xs">
                  <div>
                    <dt className="text-[9px] font-semibold text-zinc-400 uppercase">Size</dt>
                    <dd className="font-mono-tech font-bold text-[#F3D578]">{product.size}</dd>
                  </div>
                  <div>
                    <dt className="text-[9px] font-semibold text-zinc-400 uppercase">Length</dt>
                    <dd className="font-mono-tech font-bold text-zinc-100">{product.length}</dd>
                  </div>
                </dl>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectProduct(product)}
                    className="btn-silver-metallic inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Inspect 3D</span>
                  </button>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-2 text-xs font-semibold text-[#F3D578]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Enquire</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tablet & Desktop Table (768px+ unchanged) */}
        <div className="mt-8 hidden overflow-hidden rounded-3xl border border-[#D4AF37]/25 bg-[#0b0c10] shadow-2xl md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-[#060609] text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
                  <th className="px-5 py-4">Code</th>
                  <th className="px-5 py-4">Instrument Name</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Size</th>
                  <th className="px-5 py-4">Length</th>
                  <th className="px-5 py-4">Page</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {products.map((product) => {
                  const waHref = getWhatsAppUrl(
                    buildSingleProductWhatsAppMessage(
                      product.name,
                      `Size: ${product.size}, Length: ${product.length}`,
                      product.code,
                    ),
                  );
                  return (
                    <tr key={product.id} className="transition hover:bg-[#13151e]">
                      <td className="px-5 py-4">
                        <span className="btn-gold-metallic font-mono-tech rounded-full px-2.5 py-1 text-xs font-bold">
                          {product.code}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-10 w-10 rounded-lg border border-zinc-700 bg-white object-contain p-0.5"
                          />
                          <span className="font-display font-bold text-white">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs font-medium text-zinc-400">
                        {product.category}
                      </td>
                      <td className="font-mono-tech px-5 py-4 font-semibold text-[#F3D578]">
                        {product.size}
                      </td>
                      <td className="font-mono-tech px-5 py-4 font-semibold text-zinc-200">
                        {product.length}
                      </td>
                      <td className="font-mono-tech px-5 py-4 text-xs text-zinc-400">
                        {product.cataloguePage}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onInspectProduct(product)}
                            className="btn-silver-metallic inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Inspect</span>
                          </button>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1.5 text-xs font-semibold text-[#F3D578] transition hover:bg-[#D4AF37]/25"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>Enquire</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
