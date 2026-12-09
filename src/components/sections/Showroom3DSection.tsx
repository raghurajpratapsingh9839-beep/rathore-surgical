import { useRef, useState } from 'react';
import {
  Info,
  Lock,
  MessageCircle,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sun,
  Unlock,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PRIMARY_PRODUCTS, PrimaryProduct } from '../../data/catalogue';
import { Product3DStage, Product3DStageHandle } from '../three/Product3DStage';
import { buildSingleProductWhatsAppMessage, getWhatsAppUrl } from '../../utils/whatsapp';
import { useInView } from '../../hooks/useInView';

interface Showroom3DSectionProps {
  products?: PrimaryProduct[];
  selectedProduct: PrimaryProduct;
  onSelectProduct: (product: PrimaryProduct) => void;
  onAddEnquiry: (product: PrimaryProduct) => void;
}

export function Showroom3DSection({
  products = PRIMARY_PRODUCTS,
  selectedProduct,
  onSelectProduct,
  onAddEnquiry,
}: Showroom3DSectionProps) {
  const stageRef = useRef<Product3DStageHandle>(null);
  const { ref, visible } = useInView();
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoomEnabled, setZoomEnabled] = useState(true);
  const [studioTheme, setStudioTheme] = useState<'obsidian' | 'silver'>('obsidian');
  const [showArchitectureNote, setShowArchitectureNote] = useState(false);

  const whatsappUrl = getWhatsAppUrl(
    buildSingleProductWhatsAppMessage(
      selectedProduct.name,
      `Size: ${selectedProduct.size}, Length: ${selectedProduct.length}`,
      selectedProduct.code,
    ),
  );

  return (
    <section
      id="showroom"
      ref={ref}
      className="bg-luxury-grid relative border-b border-[#D4AF37]/20 bg-[#050507] py-16 text-white sm:py-24"
    >
      <div
        className={`mx-auto max-w-7xl px-4 transition-all duration-700 sm:px-6 lg:px-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
              Interactive 360° Product Showroom
            </span>
            <h2 className="font-display bg-silver-sheen text-3xl font-bold tracking-tight sm:text-4xl">
              3D Studio Inspection Stage
            </h2>
            <p className="max-w-2xl text-sm text-zinc-300">
              Drag 360° to inspect front catalogue photography and rear gold calibration specs,
              scroll or use +/- to zoom, and switch instruments smoothly.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowArchitectureNote((v) => !v)}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#D4AF37]/30 bg-[#0b0c10] px-4 py-2 text-xs font-medium text-[#F3D578] transition hover:border-[#D4AF37] sm:self-auto"
          >
            <Info className="h-4 w-4 text-[#D4AF37]" />
            <span>GLB / Photo Stage Architecture</span>
          </button>
        </div>

        {showArchitectureNote && (
          <div className="mt-4 rounded-2xl border border-[#D4AF37]/35 bg-[#0b0c10] p-4 text-xs leading-relaxed text-zinc-300">
            <strong className="text-[#F3D578]">Transparent 3D Viewer Notice:</strong> Only 2D
            photographs are provided in the current Rathore Surgical catalogue PDF. Rather than
            inventing fake 3D instrument geometry, this viewer mounts each actual photograph inside a
            3D calibrated brushed-metal &amp; gold studio vitrine. The viewer supports direct{' '}
            <code className="font-mono-tech text-[#F3D578]">.glb/.gltf</code> mesh loading via{' '}
            <code className="font-mono-tech text-[#F3D578]">modelUrl</code> as soon as CAD models
            are added to <code className="font-mono-tech text-[#F3D578]">/public/models/</code>.
          </div>
        )}

        {/* Main Split Showroom */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Left 3D Stage */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#090a0e] shadow-2xl shadow-black/80">
              {/* Top Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-800 bg-[#0c0d12] px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                  <span className="btn-gold-metallic font-mono-tech shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold">
                    {selectedProduct.code}
                  </span>
                  <span className="font-display truncate text-xs font-bold text-white sm:text-sm">
                    {selectedProduct.name}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAutoRotate((v) => !v)}
                    title={autoRotate ? 'Pause 360° rotation' : 'Start 360° rotation'}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      autoRotate
                        ? 'bg-[#D4AF37]/20 text-[#F3D578] ring-1 ring-[#D4AF37]/45'
                        : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>360° Spin</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => stageRef.current?.zoomIn()}
                    aria-label="Zoom in"
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg bg-zinc-800/80 p-1.5 text-zinc-200 transition hover:bg-zinc-700"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stageRef.current?.zoomOut()}
                    aria-label="Zoom out"
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg bg-zinc-800/80 p-1.5 text-zinc-200 transition hover:bg-zinc-700"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stageRef.current?.resetView()}
                    aria-label="Reset 3D camera"
                    title="Reset camera view"
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg bg-zinc-800/80 p-1.5 text-zinc-200 transition hover:bg-zinc-700"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setZoomEnabled((v) => !v)}
                    title={zoomEnabled ? 'Scroll zoom enabled' : 'Scroll zoom locked'}
                    className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      zoomEnabled
                        ? 'bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700'
                        : 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    }`}
                  >
                    {zoomEnabled ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">Scroll Zoom</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStudioTheme((t) => (t === 'obsidian' ? 'silver' : 'obsidian'))}
                    title="Switch studio lighting environment"
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center gap-1 rounded-lg bg-zinc-800/80 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-700"
                  >
                    {studioTheme === 'obsidian' ? (
                      <Sun className="h-3.5 w-3.5 text-[#F3D578]" />
                    ) : (
                      <Moon className="h-3.5 w-3.5 text-zinc-300" />
                    )}
                    <span className="hidden sm:inline">
                      {studioTheme === 'obsidian' ? 'Silver White' : 'Obsidian Gold'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Three.js Canvas */}
              <div className="relative h-[300px] w-full min-[375px]:h-[340px] sm:h-[470px]">
                <Product3DStage
                  ref={stageRef}
                  product={selectedProduct}
                  autoRotate={autoRotate}
                  zoomEnabled={zoomEnabled}
                  studioTheme={studioTheme}
                />

                <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="rounded-full border border-[#D4AF37]/35 bg-[#050507]/85 px-2.5 py-1 text-[10px] font-medium text-[#F3D578] backdrop-blur sm:px-3 sm:text-[11px]">
                    Drag 360° · {zoomEnabled ? 'Scroll/Pinch Zoom' : 'Use +/- to Zoom'}
                  </span>
                  <span className="hidden rounded-full border border-zinc-700 bg-[#050507]/85 px-3 py-1 text-[11px] font-medium text-zinc-300 backdrop-blur sm:inline-flex">
                    {selectedProduct.modelUrl ? '3D GLB Mesh' : '2D Catalogue Photo Stage'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Spec & Selector Panel */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-4">
            <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#0b0c10] p-4 shadow-xl sm:rounded-3xl sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-xs font-bold tracking-wider text-[#F3D578]">
                  {selectedProduct.code} · PAGE {selectedProduct.cataloguePage}
                </span>
                <span className="rounded-full border border-zinc-700 bg-[#14161f] px-2.5 py-0.5 text-[11px] text-zinc-300">
                  {selectedProduct.category}
                </span>
              </div>

              <h3 className="font-display mt-2 text-xl font-bold text-white sm:text-2xl">
                {selectedProduct.name}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {selectedProduct.visualOverview}
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-zinc-800 bg-[#060609] p-4">
                <div>
                  <dt className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                    Size
                  </dt>
                  <dd className="font-mono-tech mt-1 text-base font-bold text-[#F3D578]">
                    {selectedProduct.size}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                    Length
                  </dt>
                  <dd className="font-mono-tech mt-1 text-base font-bold text-zinc-100">
                    {selectedProduct.length}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {selectedProduct.observedMarkings.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono-tech rounded-md border border-zinc-700/80 bg-[#13151e] px-2.5 py-1 text-[10px] text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 grid gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold-metallic inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Enquire {selectedProduct.code} on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onAddEnquiry(selectedProduct)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-[#12141c] px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-[#D4AF37]/60 hover:text-[#F3D578]"
                >
                  <Plus className="h-4 w-4 text-[#D4AF37]" />
                  <span>Add to Enquiry List</span>
                </button>
              </div>
            </div>

            {/* Instrument Selector Strip */}
            <div className="rounded-2xl border border-zinc-800 bg-[#0b0c10] p-3.5 sm:rounded-3xl sm:p-4">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                  Switch Instrument (RS-01 – RS-10)
                </span>
                <span className="font-mono-tech text-[11px] text-[#F3D578]">{products.length} items</span>
              </div>
              <div className="grid max-h-[240px] grid-cols-1 gap-2 overflow-y-auto pr-1 min-[375px]:grid-cols-2">
                {products.map((item) => {
                  const active = item.id === selectedProduct.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className={`flex items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                        active
                          ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-white'
                          : 'border-zinc-800 bg-[#07080c] text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain p-0.5"
                      />
                      <div className="min-w-0">
                        <div className="font-mono-tech text-[10px] font-bold text-[#F3D578]">
                          {item.code}
                        </div>
                        <div className="truncate text-[11px] font-semibold">{item.name}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
