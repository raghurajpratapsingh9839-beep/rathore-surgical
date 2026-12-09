import { useEffect, useRef, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  MessageCircle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PRIMARY_PRODUCTS, PrimaryProduct } from '../../data/catalogue';
import { Product3DStage, Product3DStageHandle } from '../three/Product3DStage';
import { buildSingleProductWhatsAppMessage, getWhatsAppUrl } from '../../utils/whatsapp';

interface ProductDetailModalProps {
  products?: PrimaryProduct[];
  product: PrimaryProduct | null;
  onClose: () => void;
  onSelectProduct: (product: PrimaryProduct) => void;
  onAddEnquiry: (product: PrimaryProduct) => void;
}

export function ProductDetailModal({
  products = PRIMARY_PRODUCTS,
  product,
  onClose,
  onSelectProduct,
  onAddEnquiry,
}: ProductDetailModalProps) {
  const stageRef = useRef<Product3DStageHandle>(null);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [autoRotate, setAutoRotate] = useState(true);
  const [studioTheme, setStudioTheme] = useState<'obsidian' | 'silver'>('obsidian');

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const idx = products.findIndex((p) => p.id === product.id);
  const safeIdx = idx >= 0 ? idx : 0;
  const prevProduct = products[(safeIdx - 1 + products.length) % products.length];
  const nextProduct = products[(safeIdx + 1) % products.length];

  const waHref = getWhatsAppUrl(
    buildSingleProductWhatsAppMessage(
      product.name,
      `Size: ${product.size}, Length: ${product.length}`,
      product.code,
    ),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-[#0b0c10] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-800 px-4 py-3 sm:gap-3 sm:px-5 sm:py-4">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <span className="btn-gold-metallic font-mono-tech shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold sm:px-3 sm:py-1 sm:text-xs">
              {product.code}
            </span>
            <div className="min-w-0">
              <h2 id="modal-product-title" className="font-display truncate text-base font-bold text-white sm:text-xl">
                {product.name}
              </h2>
              <p className="truncate text-[11px] text-zinc-400 sm:text-xs">
                {product.category} · Catalogue Page {product.cataloguePage}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => onSelectProduct(prevProduct)}
              aria-label="Previous product"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-zinc-700 bg-[#12141c] p-2 text-zinc-200 hover:border-[#D4AF37]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectProduct(nextProduct)}
              aria-label="Next product"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-zinc-700 bg-[#12141c] p-2 text-zinc-200 hover:border-[#D4AF37]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product modal"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-zinc-700 bg-[#12141c] p-2 text-zinc-200 hover:border-rose-400 hover:text-rose-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-12">
          {/* Left Viewer */}
          <div className="flex flex-col border-b border-zinc-800 lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-[#07080c] px-3 py-2.5 sm:px-4">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                    viewMode === '3d'
                      ? 'btn-gold-metallic'
                      : 'bg-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>360° 3D Stage</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                    viewMode === 'photo'
                      ? 'btn-gold-metallic'
                      : 'bg-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>High-Res Photo</span>
                </button>
              </div>

              {viewMode === '3d' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAutoRotate((v) => !v)}
                    aria-label={autoRotate ? 'Pause 360 rotation' : 'Play 360 rotation'}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-[#F3D578]"
                  >
                    {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => stageRef.current?.zoomIn()}
                    aria-label="Zoom in"
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-zinc-800 p-1.5 text-zinc-200"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stageRef.current?.zoomOut()}
                    aria-label="Zoom out"
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-zinc-800 p-1.5 text-zinc-200"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stageRef.current?.resetView()}
                    aria-label="Reset view"
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-zinc-800 p-1.5 text-zinc-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudioTheme((t) => (t === 'obsidian' ? 'silver' : 'obsidian'))}
                    className="min-h-[36px] rounded-lg bg-zinc-800 px-2.5 py-1 text-[11px] text-zinc-200"
                  >
                    {studioTheme === 'obsidian' ? 'Silver White' : 'Obsidian Gold'}
                  </button>
                </div>
              )}
            </div>

            <div className="relative h-[260px] w-full min-[375px]:h-[310px] sm:h-[420px]">
              {viewMode === '3d' ? (
                <Product3DStage
                  ref={stageRef}
                  product={product}
                  autoRotate={autoRotate}
                  zoomEnabled
                  studioTheme={studioTheme}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-white p-6">
                  <img
                    src={product.image}
                    alt={`${product.code} ${product.name}`}
                    className="max-h-full w-auto max-w-full object-contain"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Specifications */}
          <div className="flex flex-col justify-between p-4 sm:p-6 lg:col-span-5">
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-[#F3D578] uppercase">
                  Catalogue Specifications
                </h3>
                <dl className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-zinc-800 bg-[#060609] p-4">
                  <div>
                    <dt className="text-[10px] font-semibold text-zinc-400 uppercase">Product Code</dt>
                    <dd className="font-mono-tech mt-1 text-base font-bold text-[#F3D578]">
                      {product.code}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold text-zinc-400 uppercase">
                      Catalogue Page
                    </dt>
                    <dd className="font-mono-tech mt-1 text-base font-bold text-white">
                      Page {product.cataloguePage}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold text-zinc-400 uppercase">Size</dt>
                    <dd className="font-mono-tech mt-1 text-base font-bold text-white">
                      {product.size}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold text-zinc-400 uppercase">Length</dt>
                    <dd className="font-mono-tech mt-1 text-base font-bold text-white">
                      {product.length}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                  Visual &amp; Structural Overview
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                  {product.visualOverview}
                </p>
              </div>

              <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#060609]/90 p-3.5 text-[11px] leading-relaxed text-zinc-300">
                <strong className="text-[#F3D578]">Viewer Status:</strong>{' '}
                {product.modelUrl
                  ? 'Displaying 3D GLB/GLTF mesh.'
                  : 'Displaying actual 2D catalogue photograph on a 3D studio stage. Ready for future .glb/.gltf CAD files.'}
              </div>
            </div>

            <div className="mt-6 grid gap-2.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold-metallic inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Enquiry on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => onAddEnquiry(product)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-[#07080c] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#D4AF37]"
              >
                <Plus className="h-4 w-4 text-[#D4AF37]" />
                <span>Add to Multi-Item Enquiry List</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
