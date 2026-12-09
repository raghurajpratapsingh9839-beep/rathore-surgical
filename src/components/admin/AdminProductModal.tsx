import { FormEvent, useState } from 'react';
import { AlertCircle, Loader2, Upload, X } from 'lucide-react';
import { api, ApiCategory, ApiError, ApiProduct, ProductType } from '../../lib/api';

interface AdminProductModalProps {
  open: boolean;
  categories: ApiCategory[];
  editingProduct: ApiProduct | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const CATALOGUE_IMAGE_PRESETS = [
  '/assets/catalogue/rs01_kal_storz_graspar.png',
  '/assets/catalogue/rs02_kal_storz_type_trocar.png',
  '/assets/catalogue/rs03_bipolar_cutter.png',
  '/assets/catalogue/rs04_needle_holder_eight_cvd.png',
  '/assets/catalogue/rs05_bipolar.png',
  '/assets/catalogue/rs06_shalya_type_bipolar_shearer.png',
  '/assets/catalogue/rs07_magnetic_trocar.png',
  '/assets/catalogue/rs08_trumpet_suction.png',
  '/assets/catalogue/rs09_trocar_sprail.png',
  '/assets/catalogue/rs10_karl_storz_flower_trocar.png',
];

export function AdminProductModal({
  open,
  categories,
  editingProduct,
  onClose,
  onSaved,
}: AdminProductModalProps) {
  const [code, setCode] = useState(editingProduct?.code || '');
  const [name, setName] = useState(editingProduct?.name || '');
  const [categoryId, setCategoryId] = useState(
    editingProduct?.categoryId || categories[0]?.id || '',
  );
  const [productType, setProductType] = useState<ProductType>(
    editingProduct?.productType || 'primary',
  );
  const [size, setSize] = useState(editingProduct?.size || '5 mm');
  const [length, setLength] = useState(editingProduct?.length || '360 mm');
  const [cataloguePage, setCataloguePage] = useState(editingProduct?.cataloguePage || '02');
  const [diameterTagsText, setDiameterTagsText] = useState(
    (editingProduct?.diameterTags || ['5 mm']).join(', '),
  );
  const [imageUrl, setImageUrl] = useState(
    editingProduct?.imageUrl || '/assets/catalogue/rs01_kal_storz_graspar.png',
  );
  const [modelUrl, setModelUrl] = useState(editingProduct?.modelUrl || '');
  const [aspect, setAspect] = useState<'portrait' | 'landscape'>(
    editingProduct?.aspect || 'landscape',
  );
  const [markingsText, setMarkingsText] = useState(
    (editingProduct?.observedMarkings || ['RATHORE SURGICAL']).join(', '),
  );
  const [visualOverview, setVisualOverview] = useState(editingProduct?.visualOverview || '');
  const [sortOrder, setSortOrder] = useState(editingProduct?.sortOrder ?? 20);
  const [isActive, setIsActive] = useState(editingProduct?.isActive ?? true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const res = await api.uploadProductImage(file);
      setImageUrl(res.imageUrl);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to upload image to Supabase Storage.',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const diameterTags = diameterTagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const observedMarkings = markingsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      code: code.trim() || null,
      name: name.trim(),
      categoryId,
      productType,
      size: size.trim(),
      length: length.trim() || '—',
      cataloguePage: cataloguePage.trim() || '02',
      diameterTags,
      imageUrl: imageUrl.trim(),
      modelUrl: modelUrl.trim() || null,
      aspect,
      observedMarkings,
      visualOverview: visualOverview.trim(),
      isActive,
      sortOrder: Number(sortOrder) || 0,
    };

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }
      await onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? 'Edit Product' : 'Add New Product'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#0b0c10] text-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-zinc-800 px-4 py-3 sm:px-6 sm:py-4">
          <h3 className="font-display truncate text-base font-bold text-white sm:text-lg">
            {editingProduct ? `Edit Product (${editingProduct.code || editingProduct.name})` : 'Add Catalogue Product'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl border border-zinc-700 bg-[#12141c] p-2 text-zinc-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-4 text-xs sm:p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Product Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. RS-11"
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-semibold text-zinc-400">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Instrument name"
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Category *</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Catalogue Type</label>
              <select
                value={productType}
                onChange={(e) => setProductType(e.target.value as ProductType)}
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              >
                <option value="primary">Primary Catalogue</option>
                <option value="three_mm_insert">3 mm Insert</option>
                <option value="scissors_graspers_tip">Scissors &amp; Graspers Tip</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Catalogue Page</label>
              <input
                type="text"
                required
                value={cataloguePage}
                onChange={(e) => setCataloguePage(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Size *</label>
              <input
                type="text"
                required
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="5 mm"
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Length *</label>
              <input
                type="text"
                required
                value={length}
                onChange={(e) => setLength(e.target.value)}
                placeholder="360 mm"
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Diameter Filter Tags</label>
              <input
                type="text"
                value={diameterTagsText}
                onChange={(e) => setDiameterTagsText(e.target.value)}
                placeholder="5 mm, 10 mm"
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </div>
          </div>

          {/* Product Image Management */}
          <div className="rounded-2xl border border-zinc-800 bg-[#07080c] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#F3D578]">Product Photograph Management</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-3 py-1 text-[11px] font-semibold text-[#F3D578] hover:bg-[#D4AF37]/25">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{uploading ? 'Uploading...' : 'Upload to Supabase Storage'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => void handleImageFile(e.target.files?.[0])}
                />
              </label>
            </div>

            <div className="grid items-center gap-3 sm:grid-cols-12">
              <div className="sm:col-span-8 space-y-2">
                <input
                  type="text"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/assets/catalogue/rs01_kal_storz_graspar.png"
                  className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                />
                <select
                  aria-label="Pick existing catalogue photograph"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setImageUrl(e.target.value);
                  }}
                  className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-zinc-300 focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                >
                  <option value="">Select an extracted PDF photograph...</option>
                  {CATALOGUE_IMAGE_PRESETS.map((p) => (
                    <option key={p} value={p}>
                      {p.replace('/assets/catalogue/', '')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex h-24 items-center justify-center rounded-xl bg-white p-2 sm:col-span-4">
                {imageUrl ? (
                  <img src={imageUrl} alt="Preview" className="max-h-full w-auto object-contain" />
                ) : (
                  <span className="text-[10px] text-zinc-500">No image</span>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">GLB/GLTF Model URL (optional)</label>
              <input
                type="text"
                value={modelUrl}
                onChange={(e) => setModelUrl(e.target.value)}
                placeholder="/models/rs-01.glb"
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Image Aspect</label>
              <select
                value={aspect}
                onChange={(e) => setAspect(e.target.value as 'portrait' | 'landscape')}
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              >
                <option value="landscape">Landscape</option>
                <option value="portrait">Portrait</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-zinc-400">Sort Order</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-zinc-400">Observed Markings (comma separated)</label>
            <input
              type="text"
              value={markingsText}
              onChange={(e) => setMarkingsText(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-zinc-400">Visual &amp; Technical Overview *</label>
            <textarea
              rows={2}
              required
              value={visualOverview}
              onChange={(e) => setVisualOverview(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-zinc-200">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#D4AF37]"
            />
            <span>Active on public storefront</span>
          </label>

          <div className="flex justify-end gap-2 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-zinc-700 bg-[#07080c] px-4 py-2 font-semibold text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-gold-metallic inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2 font-bold disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingProduct ? 'Save Changes' : 'Create Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
