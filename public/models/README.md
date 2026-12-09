# 3D Model Assets Directory (GLB / GLTF)

This directory is wired into the Rathore Surgical 3D Showroom architecture (`src/data/products.ts` and `src/components/three/Product3DStage.tsx`).

Currently, all catalogue instruments (`RS-01` through `RS-10`) render using their **actual high-resolution photographs** extracted from `Rathore_Surgical_Full_Catalogue.pdf` inside a calibrated 3D studio inspection stage.

## Adding Real 3D Instrument Models
When CAD/scanned `.glb` or `.gltf` models become available:
1. Place the `.glb` file here (for example `rs-01.glb`).
2. Set `modelUrl: '/models/rs-01.glb'` on the matching item in `src/data/products.ts`.
3. `Product3DStage` will automatically switch that instrument to full 3D mesh inspection via `useGLTF` with studio PBR lighting, shadows, and 360-degree `OrbitControls`.
