export type InstrumentCategory =
  | 'Graspers & Needle Holders'
  | 'Bipolar & Shearers'
  | 'Trocars'
  | 'Suction & Irrigation';

export interface PrimaryProduct {
  id: string;
  code: string;
  name: string;
  size: string;
  length: string;
  cataloguePage: string;
  category: InstrumentCategory;
  diameterTags: ('3 mm' | '5 mm' | '10 mm')[];
  image: string;
  /**
   * Optional path to a real GLB/GLTF 3D model inside /public/models/.
   * When null, the 3D viewer transparently displays the actual 2D catalogue
   * photograph inside a calibrated 3D studio inspection stage.
   */
  modelUrl: string | null;
  aspect: 'portrait' | 'landscape';
  observedMarkings: string[];
  visualOverview: string;
}

export interface TipInsertItem {
  id: string;
  name: string;
  group: 'Scissors' | 'Graspers & Dissectors' | 'Clamps & Specialty';
  image: string;
  cataloguePage: string;
  diameterNote: string;
}

export interface ThreeMmInsertItem {
  id: string;
  name: string;
  size: string;
  image: string;
  cataloguePage: string;
  compatibleCodes: string[];
}

export const COMPANY_INFO = {
  brandName: 'RATHORE SURGICAL',
  catalogueTitle: 'INSTRUMENTS CATALOGUE',
  subtitle: 'LAPAROSCOPIC & SURGICAL INSTRUMENTS',
  tagline: 'PRECISION IN EVERY DETAIL',
  subTagline: 'Product range and technical specifications',
  contactPerson: 'Kalpnath Singh',
  addressLines: [
    'Gala No. 4, Narayan Industry, Building No. 2',
    'Near Blue Bell Industrial, Chinchpada',
    'Vasai (East), Maharashtra - 401208',
  ],
  mobileDisplay: '9272607119',
  telHref: 'tel:+919272607119',
  whatsappNumber: '919272607119',
  verifiedMarkings: ['RATHORE SURGICAL', 'AUTOCLAVABLE 125', 'MADE IN INDIA'],
  assets: {
    logo: '/assets/catalogue/logo_rs.png',
    heroHandle: '/assets/catalogue/hero_handle.png',
    page7Plate: '/assets/catalogue/page07_scissors_graspers_range.png',
    page8Plate: '/assets/catalogue/page08_3mm_inserts_range.png',
  },
} as const;

export const PRIMARY_PRODUCTS: PrimaryProduct[] = [
  {
    id: 'rs-01',
    code: 'RS-01',
    name: 'KAL STORZ GRASPAR',
    size: '5 mm',
    length: '360 mm',
    cataloguePage: '02',
    category: 'Graspers & Needle Holders',
    diameterTags: ['5 mm'],
    image: '/assets/catalogue/rs01_kal_storz_graspar.png',
    modelUrl: null,
    aspect: 'portrait',
    observedMarkings: ['RATHORE SURGICAL', 'AUTOCLAVABLE 125'],
    visualOverview:
      'Insulated 5 mm shaft laparoscopic grasper with dual-ring handle, flush port connector, and ribbed rotation collar.',
  },
  {
    id: 'rs-02',
    code: 'RS-02',
    name: 'KAL STORZ TYPE TROCAR',
    size: '10 mm, 5 mm',
    length: '100 mm',
    cataloguePage: '02',
    category: 'Trocars',
    diameterTags: ['10 mm', '5 mm'],
    image: '/assets/catalogue/rs02_kal_storz_type_trocar.png',
    modelUrl: null,
    aspect: 'landscape',
    observedMarkings: ['Stainless Steel Sleeve', 'Insufflation Stopcock'],
    visualOverview:
      'Dual-size trocar set (10 mm & 5 mm) featuring polished metallic cannulas, conical/pyramidal tips, and side stopcock valves.',
  },
  {
    id: 'rs-03',
    code: 'RS-03',
    name: 'BIPOLAR CUTTER',
    size: '3 mm',
    length: '360 mm',
    cataloguePage: '03',
    category: 'Bipolar & Shearers',
    diameterTags: ['3 mm'],
    image: '/assets/catalogue/rs03_bipolar_cutter.png',
    modelUrl: null,
    aspect: 'landscape',
    observedMarkings: ['RATHORE SURGICAL'],
    visualOverview:
      'Slim 3 mm diameter bipolar cutter lineup with insulated dark shafts and RATHORE SURGICAL engraved ring handles.',
  },
  {
    id: 'rs-04',
    code: 'RS-04',
    name: 'NEEDLE HOLDER EIGHT CVD',
    size: '5 mm',
    length: '360 mm',
    cataloguePage: '03',
    category: 'Graspers & Needle Holders',
    diameterTags: ['5 mm'],
    image: '/assets/catalogue/rs04_needle_holder_eight_cvd.png',
    modelUrl: null,
    aspect: 'landscape',
    observedMarkings: ['RATHORE SURGICAL', 'MADE IN INDIA'],
    visualOverview:
      'All-metal surgical stainless steel needle holder with scalloped inline handle, ratchet lock, and curved tip.',
  },
  {
    id: 'rs-05',
    code: 'RS-05',
    name: 'BIPOLAR',
    size: '5 mm',
    length: '360 mm',
    cataloguePage: '04',
    category: 'Bipolar & Shearers',
    diameterTags: ['5 mm'],
    image: '/assets/catalogue/rs05_bipolar.png',
    modelUrl: null,
    aspect: 'landscape',
    observedMarkings: ['RATHORE SURGICAL'],
    visualOverview:
      '5 mm bipolar instrument with ergonomic dual-ring handle, angled bipolar connector post, and insulated 360 mm shaft.',
  },
  {
    id: 'rs-06',
    code: 'RS-06',
    name: 'SHALYA TYPE BIPOLAR SHEARER',
    size: '5 mm',
    length: '360 mm',
    cataloguePage: '04',
    category: 'Bipolar & Shearers',
    diameterTags: ['5 mm'],
    image: '/assets/catalogue/rs06_shalya_type_bipolar_shearer.png',
    modelUrl: null,
    aspect: 'landscape',
    observedMarkings: ['RATHORE SURGICAL'],
    visualOverview:
      'Shalya-style pistol-grip bipolar shearer with contoured handle, insulated 5 mm shaft, and brass-finished tip assembly.',
  },
  {
    id: 'rs-07',
    code: 'RS-07',
    name: 'MAGNETIC TROCAR',
    size: '10 mm & 5 mm',
    length: '100 mm',
    cataloguePage: '05',
    category: 'Trocars',
    diameterTags: ['10 mm', '5 mm'],
    image: '/assets/catalogue/rs07_magnetic_trocar.png',
    modelUrl: null,
    aspect: 'portrait',
    observedMarkings: ['10 mm & 5 mm', '100 mm'],
    visualOverview:
      'Precision-machined stainless steel magnetic trocar pair in 10 mm and 5 mm diameters with 100 mm working length.',
  },
  {
    id: 'rs-08',
    code: 'RS-08',
    name: 'TRUMPET SUCTION',
    size: '5 mm',
    length: '360 mm',
    cataloguePage: '05',
    category: 'Suction & Irrigation',
    diameterTags: ['5 mm'],
    image: '/assets/catalogue/rs08_trumpet_suction.png',
    modelUrl: null,
    aspect: 'landscape',
    observedMarkings: ['5 mm', '360 mm'],
    visualOverview:
      'Stainless steel trumpet suction-irrigation cannula assembly with dual knurled valve stems, barbed tubing port, and inner probe.',
  },
  {
    id: 'rs-09',
    code: 'RS-09',
    name: 'TROCAR SPRAIL',
    size: '5 mm',
    length: '100 mm',
    cataloguePage: '06',
    category: 'Trocars',
    diameterTags: ['5 mm'],
    image: '/assets/catalogue/rs09_trocar_sprail.png',
    modelUrl: null,
    aspect: 'portrait',
    observedMarkings: ['5 mm', '100 mm'],
    visualOverview:
      'Spiral-threaded 5 mm reusable trocar cannula assembly designed with ribbed outer sleeve, stopcock valve, and sealing cap.',
  },
  {
    id: 'rs-10',
    code: 'RS-10',
    name: 'KARL STORZ FLOWER TYPE REUSABLE TROCAR',
    size: '3 mm',
    length: '100 mm',
    cataloguePage: '06',
    category: 'Trocars',
    diameterTags: ['3 mm'],
    image: '/assets/catalogue/rs10_karl_storz_flower_trocar.png',
    modelUrl: null,
    aspect: 'portrait',
    observedMarkings: ['3 mm', '100 mm'],
    visualOverview:
      'Compact 3 mm reusable flower-valve trocar featuring fluted matte-black head, knurled side port screw, and 100 mm cannula.',
  },
];

export const SCISSORS_AND_GRASPERS: TipInsertItem[] = [
  // Left Column (Page 07)
  { id: 'sg-claw-2x3', name: 'Claw 2 x 3', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-claw-2x3.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-claw-2x4', name: 'Claw 2 x 4', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-claw-2x4.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-allis', name: 'Allis', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-allis.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-allis-toothed', name: 'Allis Toothed', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-allis-toothed.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-da-curved-scissor', name: 'D/A Curved Scissor', group: 'Scissors', image: '/assets/inserts/sg-da-curved-scissor.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-da-straight-scissor', name: 'D/A Straight Scissor', group: 'Scissors', image: '/assets/inserts/sg-da-straight-scissor.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-da-short-scissor', name: 'D/A Short Scissor', group: 'Scissors', image: '/assets/inserts/sg-da-short-scissor.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-micro-scissor', name: 'Micro Scissor', group: 'Scissors', image: '/assets/inserts/sg-micro-scissor.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-sa-scissor', name: 'S/A Scissor', group: 'Scissors', image: '/assets/inserts/sg-sa-scissor.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-hook-scissor', name: 'Hook Scissor', group: 'Scissors', image: '/assets/inserts/sg-hook-scissor.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },

  // Center Column (Page 07)
  { id: 'sg-tinaculum', name: 'Tinaculum', group: 'Clamps & Specialty', image: '/assets/inserts/sg-tinaculum.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-debeky', name: 'Debeky', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-debeky.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-endo-clinch-long', name: 'Endo Clinch Long', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-endo-clinch-long.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-endo-clinch-short', name: 'Endo Clinch Short', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-endo-clinch-short.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-maryland-medium', name: 'Maryland Medium', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-maryland-medium.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-maryland-short', name: 'Maryland Short', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-maryland-short.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-babcock-long', name: 'Babcock Long', group: 'Clamps & Specialty', image: '/assets/inserts/sg-babcock-long.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-babcock-short', name: 'Babcock Short', group: 'Clamps & Specialty', image: '/assets/inserts/sg-babcock-short.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-oval-bowl-long', name: 'Oval Bowl Long', group: 'Clamps & Specialty', image: '/assets/inserts/sg-oval-bowl-long.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-1x2-tooth-a', name: '1 x 2 Tooth (Serrated Jaw)', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-1x2-tooth-a.png', cataloguePage: '07', diameterNote: 'Labeled "1 x 2 Tooth" in Catalogue' },
  { id: 'sg-1x2-tooth-b', name: '1 x 2 Tooth (Fenestrated)', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-1x2-tooth-b.png', cataloguePage: '07', diameterNote: 'Labeled "1 x 2 Tooth" in Catalogue' },

  // Right Column (Page 07)
  { id: 'sg-mixer-90-deg', name: 'Mixer 90 deg', group: 'Clamps & Specialty', image: '/assets/inserts/sg-mixer-90-deg.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-mixer-45-deg', name: 'Mixer 45 deg', group: 'Clamps & Specialty', image: '/assets/inserts/sg-mixer-45-deg.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-biopsy', name: 'Biopsy', group: 'Clamps & Specialty', image: '/assets/inserts/sg-biopsy.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-alligator', name: 'Alligator', group: 'Clamps & Specialty', image: '/assets/inserts/sg-alligator.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-str-grasping', name: 'Str Grasping', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-str-grasping.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-fundus', name: 'Fundus', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-fundus.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-dolphin', name: 'Dolphin', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-dolphin.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-oval-bowl-medium', name: 'Oval Bowl Medium', group: 'Clamps & Specialty', image: '/assets/inserts/sg-oval-bowl-medium.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-1x2-tooth-c', name: '1 x 2 Tooth (Straight Jaw)', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-1x2-tooth-c.png', cataloguePage: '07', diameterNote: 'Labeled "1 x 2 Tooth" in Catalogue' },
  { id: 'sg-universal', name: 'Universal', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-universal.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
  { id: 'sg-serrated-short', name: 'Serrated Short', group: 'Graspers & Dissectors', image: '/assets/inserts/sg-serrated-short.png', cataloguePage: '07', diameterNote: 'Scissors & Graspers Range' },
];

export const THREE_MM_INSERTS: ThreeMmInsertItem[] = [
  {
    id: '3mm-mixer-90-deg',
    name: 'Mixer 90 deg',
    size: '3 mm',
    image: '/assets/inserts/3mm-mixer-90-deg.png',
    cataloguePage: '08',
    compatibleCodes: ['RS-03', 'RS-10'],
  },
  {
    id: '3mm-oval-bowl',
    name: 'Oval Bowl',
    size: '3 mm',
    image: '/assets/inserts/3mm-oval-bowl.png',
    cataloguePage: '08',
    compatibleCodes: ['RS-03', 'RS-10'],
  },
  {
    id: '3mm-curved-scissor',
    name: 'Curved Scissor',
    size: '3 mm',
    image: '/assets/inserts/3mm-curved-scissor.png',
    cataloguePage: '08',
    compatibleCodes: ['RS-03', 'RS-10'],
  },
];
