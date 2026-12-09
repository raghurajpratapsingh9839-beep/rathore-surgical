import { useCallback, useEffect, useState } from 'react';
import {
  InstrumentCategory,
  PRIMARY_PRODUCTS,
  PrimaryProduct,
  SCISSORS_AND_GRASPERS,
  THREE_MM_INSERTS,
  ThreeMmInsertItem,
  TipInsertItem,
} from '../data/catalogue';
import { api, ApiProduct } from '../lib/api';

function toPrimaryProduct(p: ApiProduct): PrimaryProduct {
  const validCategories: InstrumentCategory[] = [
    'Graspers & Needle Holders',
    'Bipolar & Shearers',
    'Trocars',
    'Suction & Irrigation',
  ];
  const category = validCategories.includes(p.categoryName as InstrumentCategory)
    ? (p.categoryName as InstrumentCategory)
    : 'Graspers & Needle Holders';

  return {
    id: p.id,
    code: p.code || p.slug.toUpperCase(),
    name: p.name,
    size: p.size,
    length: p.length,
    cataloguePage: p.cataloguePage,
    category,
    diameterTags: p.diameterTags.filter(
      (d): d is '3 mm' | '5 mm' | '10 mm' => d === '3 mm' || d === '5 mm' || d === '10 mm',
    ),
    image: p.imageUrl,
    modelUrl: p.modelUrl,
    aspect: p.aspect,
    observedMarkings: p.observedMarkings,
    visualOverview: p.visualOverview,
  };
}

function toTipInsert(p: ApiProduct): TipInsertItem {
  const marking = p.observedMarkings[0];
  const group: TipInsertItem['group'] =
    marking === 'Scissors' || marking === 'Clamps & Specialty'
      ? marking
      : 'Graspers & Dissectors';
  return {
    id: p.id,
    name: p.name,
    group,
    image: p.imageUrl,
    cataloguePage: p.cataloguePage,
    diameterNote: p.visualOverview || 'Scissors & Graspers Range',
  };
}

function toThreeMmInsert(p: ApiProduct): ThreeMmInsertItem {
  return {
    id: p.id,
    name: p.name.replace(/\s*\(3 mm Insert\)$/i, ''),
    size: p.size,
    image: p.imageUrl,
    cataloguePage: p.cataloguePage,
    compatibleCodes: ['RS-03', 'RS-10'],
  };
}

export function useCatalogueData() {
  const [primaryProducts, setPrimaryProducts] = useState<PrimaryProduct[]>(PRIMARY_PRODUCTS);
  const [scissorsGraspers, setScissorsGraspers] = useState<TipInsertItem[]>(SCISSORS_AND_GRASPERS);
  const [threeMmInserts, setThreeMmInserts] = useState<ThreeMmInsertItem[]>(THREE_MM_INSERTS);
  const [isSyncedFromBackend, setIsSyncedFromBackend] = useState(false);

  const reload = useCallback(async () => {
    try {
      const res = await api.listPublicProducts('all');
      if (!res.products || res.products.length === 0) return;

      const primary = res.products
        .filter((p) => p.productType === 'primary')
        .map(toPrimaryProduct);
      const tips = res.products
        .filter((p) => p.productType === 'scissors_graspers_tip')
        .map(toTipInsert);
      const threeMm = res.products
        .filter((p) => p.productType === 'three_mm_insert')
        .map(toThreeMmInsert);

      if (primary.length > 0) setPrimaryProducts(primary);
      if (tips.length > 0) setScissorsGraspers(tips);
      if (threeMm.length > 0) setThreeMmInserts(threeMm);
      setIsSyncedFromBackend(true);
    } catch {
      // Backend / Supabase not running or unconfigured — keep verified static PDF catalogue seamlessly
      setIsSyncedFromBackend(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    primaryProducts,
    scissorsGraspers,
    threeMmInserts,
    isSyncedFromBackend,
    reloadCatalogue: reload,
  };
}
