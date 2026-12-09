-- =============================================================================
-- RATHORE SURGICAL — Official Catalogue Seed (Migration 003)
-- =============================================================================
-- Source of truth: Rathore_Surgical_Full_Catalogue.pdf (Pages 01-08)
-- Zero invented product specifications or markings.
-- =============================================================================

INSERT INTO public.product_categories (slug, name, description, display_order)
VALUES
  ('graspers-needle-holders', 'Graspers & Needle Holders', 'Primary laparoscopic graspers and needle holders from Pages 02-03.', 1),
  ('bipolar-shearers', 'Bipolar & Shearers', 'Bipolar cutters, forceps, and Shalya-type bipolar shearers from Pages 03-04.', 2),
  ('trocars', 'Trocars', 'Reusable 3 mm, 5 mm, and 10 mm laparoscopic trocars from Pages 02, 05, and 06.', 3),
  ('suction-irrigation', 'Suction & Irrigation', 'Trumpet suction-irrigation cannulas from Page 05.', 4),
  ('scissors-graspers', 'Scissors & Graspers', '32 laparoscopic tip insert configurations from Catalogue Page 07.', 5),
  ('three-mm-inserts', '3 mm Inserts', 'Dedicated 3 mm Inserts from Catalogue Page 08.', 6)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  display_order = EXCLUDED.display_order;

-- Primary Products RS-01 through RS-10 (Pages 02-06)
INSERT INTO public.products (
  code, slug, name, category_id, product_type, size, length, catalogue_page,
  diameter_tags, image_url, model_url, aspect, observed_markings, visual_overview, sort_order
)
VALUES
  (
    'RS-01', 'rs-01', 'KAL STORZ GRASPAR',
    (SELECT id FROM public.product_categories WHERE slug = 'graspers-needle-holders'),
    'primary', '5 mm', '360 mm', '02', ARRAY['5 mm'],
    '/assets/catalogue/rs01_kal_storz_graspar.png', NULL, 'portrait',
    ARRAY['RATHORE SURGICAL', 'AUTOCLAVABLE 125'],
    'Insulated 5 mm shaft laparoscopic grasper with dual-ring handle, flush port connector, and ribbed rotation collar.',
    1
  ),
  (
    'RS-02', 'rs-02', 'KAL STORZ TYPE TROCAR',
    (SELECT id FROM public.product_categories WHERE slug = 'trocars'),
    'primary', '10 mm, 5 mm', '100 mm', '02', ARRAY['10 mm', '5 mm'],
    '/assets/catalogue/rs02_kal_storz_type_trocar.png', NULL, 'landscape',
    ARRAY['Stainless Steel Sleeve', 'Insufflation Stopcock'],
    'Dual-size trocar set (10 mm & 5 mm) featuring polished metallic cannulas, conical/pyramidal tips, and side stopcock valves.',
    2
  ),
  (
    'RS-03', 'rs-03', 'BIPOLAR CUTTER',
    (SELECT id FROM public.product_categories WHERE slug = 'bipolar-shearers'),
    'primary', '3 mm', '360 mm', '03', ARRAY['3 mm'],
    '/assets/catalogue/rs03_bipolar_cutter.png', NULL, 'landscape',
    ARRAY['RATHORE SURGICAL'],
    'Slim 3 mm diameter bipolar cutter lineup with insulated dark shafts and RATHORE SURGICAL engraved ring handles.',
    3
  ),
  (
    'RS-04', 'rs-04', 'NEEDLE HOLDER EIGHT CVD',
    (SELECT id FROM public.product_categories WHERE slug = 'graspers-needle-holders'),
    'primary', '5 mm', '360 mm', '03', ARRAY['5 mm'],
    '/assets/catalogue/rs04_needle_holder_eight_cvd.png', NULL, 'landscape',
    ARRAY['RATHORE SURGICAL', 'MADE IN INDIA'],
    'All-metal surgical stainless steel needle holder with scalloped inline handle, ratchet lock, and curved tip.',
    4
  ),
  (
    'RS-05', 'rs-05', 'BIPOLAR',
    (SELECT id FROM public.product_categories WHERE slug = 'bipolar-shearers'),
    'primary', '5 mm', '360 mm', '04', ARRAY['5 mm'],
    '/assets/catalogue/rs05_bipolar.png', NULL, 'landscape',
    ARRAY['RATHORE SURGICAL'],
    '5 mm bipolar instrument with ergonomic dual-ring handle, angled bipolar connector post, and insulated 360 mm shaft.',
    5
  ),
  (
    'RS-06', 'rs-06', 'SHALYA TYPE BIPOLAR SHEARER',
    (SELECT id FROM public.product_categories WHERE slug = 'bipolar-shearers'),
    'primary', '5 mm', '360 mm', '04', ARRAY['5 mm'],
    '/assets/catalogue/rs06_shalya_type_bipolar_shearer.png', NULL, 'landscape',
    ARRAY['RATHORE SURGICAL'],
    'Shalya-style pistol-grip bipolar shearer with contoured handle, insulated 5 mm shaft, and brass-finished tip assembly.',
    6
  ),
  (
    'RS-07', 'rs-07', 'MAGNETIC TROCAR',
    (SELECT id FROM public.product_categories WHERE slug = 'trocars'),
    'primary', '10 mm & 5 mm', '100 mm', '05', ARRAY['10 mm', '5 mm'],
    '/assets/catalogue/rs07_magnetic_trocar.png', NULL, 'portrait',
    ARRAY['10 mm & 5 mm', '100 mm'],
    'Precision-machined stainless steel magnetic trocar pair in 10 mm and 5 mm diameters with 100 mm working length.',
    7
  ),
  (
    'RS-08', 'rs-08', 'TRUMPET SUCTION',
    (SELECT id FROM public.product_categories WHERE slug = 'suction-irrigation'),
    'primary', '5 mm', '360 mm', '05', ARRAY['5 mm'],
    '/assets/catalogue/rs08_trumpet_suction.png', NULL, 'landscape',
    ARRAY['5 mm', '360 mm'],
    'Stainless steel trumpet suction-irrigation cannula assembly with dual knurled valve stems, barbed tubing port, and inner probe.',
    8
  ),
  (
    'RS-09', 'rs-09', 'TROCAR SPRAIL',
    (SELECT id FROM public.product_categories WHERE slug = 'trocars'),
    'primary', '5 mm', '100 mm', '06', ARRAY['5 mm'],
    '/assets/catalogue/rs09_trocar_sprail.png', NULL, 'portrait',
    ARRAY['5 mm', '100 mm'],
    'Spiral-threaded 5 mm reusable trocar cannula assembly designed with ribbed outer sleeve, stopcock valve, and sealing cap.',
    9
  ),
  (
    'RS-10', 'rs-10', 'KARL STORZ FLOWER TYPE REUSABLE TROCAR',
    (SELECT id FROM public.product_categories WHERE slug = 'trocars'),
    'primary', '3 mm', '100 mm', '06', ARRAY['3 mm'],
    '/assets/catalogue/rs10_karl_storz_flower_trocar.png', NULL, 'portrait',
    ARRAY['3 mm', '100 mm'],
    'Compact 3 mm reusable flower-valve trocar featuring fluted matte-black head, knurled side port screw, and 100 mm cannula.',
    10
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  size = EXCLUDED.size,
  length = EXCLUDED.length,
  catalogue_page = EXCLUDED.catalogue_page,
  image_url = EXCLUDED.image_url,
  visual_overview = EXCLUDED.visual_overview;

-- Page 08: Dedicated 3 mm Inserts
INSERT INTO public.products (
  code, slug, name, category_id, product_type, size, length, catalogue_page,
  diameter_tags, image_url, model_url, aspect, observed_markings, visual_overview, sort_order
)
VALUES
  (NULL, '3mm-mixer-90-deg', 'Mixer 90 deg (3 mm Insert)', (SELECT id FROM public.product_categories WHERE slug = 'three-mm-inserts'), 'three_mm_insert', '3 mm', '—', '08', ARRAY['3 mm'], '/assets/inserts/3mm-mixer-90-deg.png', NULL, 'landscape', ARRAY['3 mm Inserts'], '3 mm Insert — Mixer 90 deg from Catalogue Page 08.', 101),
  (NULL, '3mm-oval-bowl', 'Oval Bowl (3 mm Insert)', (SELECT id FROM public.product_categories WHERE slug = 'three-mm-inserts'), 'three_mm_insert', '3 mm', '—', '08', ARRAY['3 mm'], '/assets/inserts/3mm-oval-bowl.png', NULL, 'landscape', ARRAY['3 mm Inserts'], '3 mm Insert — Oval Bowl from Catalogue Page 08.', 102),
  (NULL, '3mm-curved-scissor', 'Curved Scissor (3 mm Insert)', (SELECT id FROM public.product_categories WHERE slug = 'three-mm-inserts'), 'three_mm_insert', '3 mm', '—', '08', ARRAY['3 mm'], '/assets/inserts/3mm-curved-scissor.png', NULL, 'landscape', ARRAY['3 mm Inserts'], '3 mm Insert — Curved Scissor from Catalogue Page 08.', 103)
ON CONFLICT (slug) DO NOTHING;

-- Page 07: Scissors & Graspers Range (32 tips)
INSERT INTO public.products (
  code, slug, name, category_id, product_type, size, length, catalogue_page,
  diameter_tags, image_url, model_url, aspect, observed_markings, visual_overview, sort_order
)
VALUES
  (NULL, 'sg-claw-2x3', 'Claw 2 x 3', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-claw-2x3.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Claw 2 x 3 (Page 07).', 201),
  (NULL, 'sg-claw-2x4', 'Claw 2 x 4', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-claw-2x4.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Claw 2 x 4 (Page 07).', 202),
  (NULL, 'sg-allis', 'Allis', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-allis.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Allis (Page 07).', 203),
  (NULL, 'sg-allis-toothed', 'Allis Toothed', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-allis-toothed.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Allis Toothed (Page 07).', 204),
  (NULL, 'sg-da-curved-scissor', 'D/A Curved Scissor', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-da-curved-scissor.png', NULL, 'landscape', ARRAY['Scissors'], 'Scissors & Graspers Range — D/A Curved Scissor (Page 07).', 205),
  (NULL, 'sg-da-straight-scissor', 'D/A Straight Scissor', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-da-straight-scissor.png', NULL, 'landscape', ARRAY['Scissors'], 'Scissors & Graspers Range — D/A Straight Scissor (Page 07).', 206),
  (NULL, 'sg-da-short-scissor', 'D/A Short Scissor', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-da-short-scissor.png', NULL, 'landscape', ARRAY['Scissors'], 'Scissors & Graspers Range — D/A Short Scissor (Page 07).', 207),
  (NULL, 'sg-micro-scissor', 'Micro Scissor', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-micro-scissor.png', NULL, 'landscape', ARRAY['Scissors'], 'Scissors & Graspers Range — Micro Scissor (Page 07).', 208),
  (NULL, 'sg-sa-scissor', 'S/A Scissor', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-sa-scissor.png', NULL, 'landscape', ARRAY['Scissors'], 'Scissors & Graspers Range — S/A Scissor (Page 07).', 209),
  (NULL, 'sg-hook-scissor', 'Hook Scissor', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-hook-scissor.png', NULL, 'landscape', ARRAY['Scissors'], 'Scissors & Graspers Range — Hook Scissor (Page 07).', 210),
  (NULL, 'sg-tinaculum', 'Tinaculum', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-tinaculum.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Tinaculum (Page 07).', 211),
  (NULL, 'sg-debeky', 'Debeky', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-debeky.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Debeky (Page 07).', 212),
  (NULL, 'sg-endo-clinch-long', 'Endo Clinch Long', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-endo-clinch-long.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Endo Clinch Long (Page 07).', 213),
  (NULL, 'sg-endo-clinch-short', 'Endo Clinch Short', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-endo-clinch-short.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Endo Clinch Short (Page 07).', 214),
  (NULL, 'sg-maryland-medium', 'Maryland Medium', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-maryland-medium.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Maryland Medium (Page 07).', 215),
  (NULL, 'sg-maryland-short', 'Maryland Short', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-maryland-short.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Maryland Short (Page 07).', 216),
  (NULL, 'sg-babcock-long', 'Babcock Long', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-babcock-long.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Babcock Long (Page 07).', 217),
  (NULL, 'sg-babcock-short', 'Babcock Short', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-babcock-short.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Babcock Short (Page 07).', 218),
  (NULL, 'sg-oval-bowl-long', 'Oval Bowl Long', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-oval-bowl-long.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Oval Bowl Long (Page 07).', 219),
  (NULL, 'sg-1x2-tooth-a', '1 x 2 Tooth (Serrated Jaw)', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-1x2-tooth-a.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — 1 x 2 Tooth Serrated Jaw (Page 07).', 220),
  (NULL, 'sg-1x2-tooth-b', '1 x 2 Tooth (Fenestrated)', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-1x2-tooth-b.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — 1 x 2 Tooth Fenestrated (Page 07).', 221),
  (NULL, 'sg-mixer-90-deg', 'Mixer 90 deg', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-mixer-90-deg.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Mixer 90 deg (Page 07).', 222),
  (NULL, 'sg-mixer-45-deg', 'Mixer 45 deg', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-mixer-45-deg.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Mixer 45 deg (Page 07).', 223),
  (NULL, 'sg-biopsy', 'Biopsy', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-biopsy.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Biopsy (Page 07).', 224),
  (NULL, 'sg-alligator', 'Alligator', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-alligator.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Alligator (Page 07).', 225),
  (NULL, 'sg-str-grasping', 'Str Grasping', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-str-grasping.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Str Grasping (Page 07).', 226),
  (NULL, 'sg-fundus', 'Fundus', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-fundus.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Fundus (Page 07).', 227),
  (NULL, 'sg-dolphin', 'Dolphin', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-dolphin.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Dolphin (Page 07).', 228),
  (NULL, 'sg-oval-bowl-medium', 'Oval Bowl Medium', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-oval-bowl-medium.png', NULL, 'landscape', ARRAY['Clamps & Specialty'], 'Scissors & Graspers Range — Oval Bowl Medium (Page 07).', 229),
  (NULL, 'sg-1x2-tooth-c', '1 x 2 Tooth (Straight Jaw)', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-1x2-tooth-c.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — 1 x 2 Tooth Straight Jaw (Page 07).', 230),
  (NULL, 'sg-universal', 'Universal', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-universal.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Universal (Page 07).', 231),
  (NULL, 'sg-serrated-short', 'Serrated Short', (SELECT id FROM public.product_categories WHERE slug = 'scissors-graspers'), 'scissors_graspers_tip', 'Chart Tip', '—', '07', '{}', '/assets/inserts/sg-serrated-short.png', NULL, 'landscape', ARRAY['Graspers & Dissectors'], 'Scissors & Graspers Range — Serrated Short (Page 07).', 232)
ON CONFLICT (slug) DO NOTHING;
