# Plan Sketch: 3D Pipeline v2

Konzept und API-Recherche für die erweiterte 3D Asset Pipeline.

---

## Konzept-Übersicht

### Vision

Eine vollständige Pipeline zur Erstellung von 3D-Assets aus Text oder Bildern:

```
Text/Upload → Bild → Edit (iterativ) → 4 Ansichten → 3D Modell → Optimierung → Parts → Asset DB
```

### Kernprinzipien

1. **Weißer Hintergrund**: Alle generierten Bilder haben einen sauberen weißen Hintergrund für optimale 3D-Reconstruction
2. **Iteratives Editing**: Bilder können vor der 3D-Generierung verfeinert werden
3. **Multi-View für Qualität**: 4 Ansichten (Front, Links, Rechts, Back) verbessern die 3D-Qualität signifikant
4. **Part Segmentation**: 3D-Modelle werden in semantische Parts zerlegt
5. **Asset Persistenz**: Alle Zwischenschritte werden gespeichert und sind wiederverwendbar

### Design-Entscheidungen

| Entscheidung | Gewählt | Alternativen | Begründung |
|--------------|---------|--------------|------------|
| Bildmodell | GPT-Image 1.5 | FLUX, DALL-E | Beste Qualität für Produktbilder, Edit-Funktion |
| Multi-View | Qwen Rotation Chain | Dedicated Multi-View Models | Verfügbar auf fal.ai, konsistente Ergebnisse |
| Back-View | 2x +90° Rotation | Direkt 180° | Qwen limitiert auf ±90°, Chain liefert gute Ergebnisse |
| Storage | Lokales Filesystem | SQLite, Supabase | Einfach, kein Setup, ausreichend für MVP |
| UI | 6-Step Workflow | Wizard, Tabs | Klare Visualisierung des Prozesses |

---

## API-Recherche: fal.ai Modelle

### 1. GPT-Image 1.5 (Generation)

**Endpoint**: `fal-ai/gpt-image-1.5`

**Dokumentation**: https://fal.ai/models/fal-ai/gpt-image-1.5

#### Input Parameter

```typescript
interface GPTImageInput {
  // Required
  prompt: string;                    // Text description

  // Optional
  image_size?: '1024x1024' | '1536x1024' | '1024x1536';  // Default: 1024x1024
  quality?: 'low' | 'medium' | 'high';                   // Default: medium
  background?: 'auto' | 'transparent' | 'opaque';        // Default: auto
  num_images?: 1 | 2 | 3 | 4;                            // Default: 1
  output_format?: 'JPEG' | 'PNG' | 'WebP';               // Default: PNG
  sync_mode?: boolean;                                    // Return data URI
}
```

#### Output

```typescript
interface GPTImageOutput {
  images: {
    url: string;
    content_type: string;
    width: number;
    height: number;
  }[];
}
```

#### Pricing

| Quality | 1024x1024 | 1536x1024 |
|---------|-----------|-----------|
| Low | $0.009 | $0.013 |
| Medium | $0.034 | $0.051 |
| High | $0.133 | $0.200 |

#### Best Practices für weißen Hintergrund

```typescript
// Empfohlene Konfiguration
const input = {
  prompt: `${userPrompt}, isolated object on pure white background, product photography style, clean studio lighting`,
  image_size: '1024x1024',
  quality: 'medium',
  background: 'opaque',  // Wichtig: solider Hintergrund
  output_format: 'PNG'
};
```

---

### 2. GPT-Image 1.5 Edit

**Endpoint**: `fal-ai/gpt-image-1.5/edit`

**Dokumentation**: https://fal.ai/models/fal-ai/gpt-image-1.5/edit

#### Input Parameter

```typescript
interface GPTImageEditInput {
  // Required
  prompt: string;                    // Edit description
  image_urls: string[];              // Reference images (1-4)

  // Optional
  image_size?: 'auto' | '1024x1024' | '1536x1024' | '1024x1536';
  quality?: 'low' | 'medium' | 'high';
  input_fidelity?: 'low' | 'high';   // Adherence to reference
  num_images?: 1 | 2 | 3 | 4;
  output_format?: 'PNG' | 'JPEG' | 'WebP';
  mask_image_url?: string;           // Optional: specific edit region
}
```

#### Best Practices

```typescript
// Hintergrund erhalten beim Editieren
const input = {
  prompt: `${editPrompt}, maintain white background`,
  image_urls: [originalImageUrl],
  image_size: '1024x1024',
  quality: 'medium',
  input_fidelity: 'high',  // Wichtig: Original erhalten
  output_format: 'PNG'
};
```

#### Use Cases

1. **Styling ändern**: "Make it more cartoon-like"
2. **Details hinzufügen**: "Add a red bow on top"
3. **Farbe ändern**: "Change the color to blue"
4. **Vereinfachen**: "Simplify the shape, remove small details"

---

### 3. Qwen Rotation (Multiple Angles)

**Endpoint**: `fal-ai/qwen-image-edit-2509-lora-gallery/multiple-angles`

**Dokumentation**: https://fal.ai/models/fal-ai/qwen-image-edit-2509-lora-gallery/multiple-angles

#### Input Parameter

```typescript
interface QwenRotationInput {
  // Required
  image_urls: string[];              // Source image

  // Camera Control
  rotate_right_left?: number;        // -90 to +90 degrees
  move_forward?: number;             // 0-10 (zoom)
  vertical_angle?: number;           // -1 to +1 (bird/worm eye)
  wide_angle_lens?: boolean;         // Fish-eye effect

  // Output
  image_size?: string;
  num_images?: 1 | 2 | 3 | 4;
  output_format?: 'PNG' | 'JPEG' | 'WebP';
  lora_scale?: number;               // 0-4, default: 1.25
}
```

#### Rotation Chain Strategy

Da Qwen auf ±90° limitiert ist, nutzen wir eine Chain für 360°:

```typescript
async function generateMultiViews(frontImageUrl: string): Promise<MultiViewUrls> {
  // Front ist bereits vorhanden
  const front = frontImageUrl;

  // Parallel: Left (+90°) und Right (-90°)
  const [leftResult, rightResult] = await Promise.all([
    rotateImage(frontImageUrl, 90),   // Left view
    rotateImage(frontImageUrl, -90),  // Right view
  ]);

  // Back: Rotate Left nochmal +90° = 180° total
  const backResult = await rotateImage(leftResult.url, 90);

  return {
    front,
    left: leftResult.url,
    right: rightResult.url,
    back: backResult.url
  };
}
```

#### Kosten

- $0.035 pro Megapixel Output
- Für 1024x1024: ~$0.035 pro Rotation
- 3 Rotationen = **~$0.105** für alle Views

---

### 4. Hunyuan3D v3 (Image-to-3D)

**Endpoint**: `fal-ai/hunyuan3d-v3/image-to-3d`

**Dokumentation**: https://fal.ai/models/fal-ai/hunyuan3d-v3/image-to-3d

#### Input Parameter

```typescript
interface Hunyuan3DInput {
  // Required
  input_image_url: string;           // Main/front image

  // Optional Multi-View (NEW!)
  back_image_url?: string;           // Back view
  left_image_url?: string;           // Left view
  right_image_url?: string;          // Right view

  // Generation Settings
  generate_type?: 'Normal' | 'LowPoly' | 'Geometry';
  enable_pbr?: boolean;              // PBR materials (default: true)
  face_count?: number;               // 40,000 - 1,500,000
  polygon_type?: 'triangle' | 'quadrilateral';
}
```

#### Output

```typescript
interface Hunyuan3DOutput {
  model_glb: {
    url: string;
    file_size: number;
    file_name: string;
    content_type: string;
  };

  thumbnail: {
    url: string;
    content_type: string;
  };

  model_urls: {
    glb: ModelFile;
    fbx?: ModelFile;
    obj?: ModelFile;
    usdz?: ModelFile;
  };

  seed?: number;
}
```

#### Pricing

| Feature | Price |
|---------|-------|
| Base (single image) | $0.375 |
| Additional views (each) | +$0.15 |
| PBR materials | +$0.15 |
| Custom polycount | +$0.15 |
| **Full config (4 views + PBR)** | **~$0.825** |

#### Best Practices

1. **Multi-View nutzen**: Deutlich bessere Qualität als Single-Image
2. **Konsistente Beleuchtung**: Alle Views sollten ähnliches Lighting haben
3. **Weißer Hintergrund**: Erleichtert die Silhouetten-Erkennung
4. **face_count**: 500K als Balance zwischen Detail und Performance

---

### 5. Hunyuan-Part (3D Segmentation)

**Endpoint**: `fal-ai/hunyuan-part`

**Dokumentation**: https://fal.ai/models/fal-ai/hunyuan-part

**Paper**: https://arxiv.org/html/2509.08643v2

**GitHub**: https://github.com/Tencent-Hunyuan/Hunyuan3D-Part

#### Input Parameter

```typescript
interface HunyuanPartInput {
  // Required
  model_file_url: string;            // GLB/OBJ/FBX URL

  // Optional
  point_prompt_x?: number;           // -1.0 to 1.0
  point_prompt_y?: number;           // -1.0 to 1.0
  point_prompt_z?: number;           // -1.0 to 1.0
  point_num?: number;                // 10,000 - 500,000 (default: 100,000)
  use_normal?: boolean;              // Surface normals (default: true)
  noise_std?: number;                // 0 - 0.02 (robustness)
  seed?: number;                     // Reproducibility
}
```

#### Output

```typescript
interface HunyuanPartOutput {
  segmented_mesh: Mesh;              // Processed mesh
  mask_1_mesh: Mesh;                 // Alternative 1
  mask_2_mesh: Mesh;                 // Alternative 2
  mask_3_mesh: Mesh;                 // Alternative 3
  best_mask_index: number;           // 1, 2, or 3
  iou_scores: number[];              // Quality scores
  seed: number;
}

interface Mesh {
  url: string;
  file_size: number;
  file_name: string;
  content_type: string;
}
```

#### Pricing

- **$0.04** pro Segmentation

#### Konzept

Hunyuan-Part verwendet:
- **P3-SAM**: Point-Prompt Semantic Segmentation für 3D
- **X-Part**: Shape Decomposition für semantisch sinnvolle Parts

Das Modell liefert 3 alternative Segmentierungen mit IoU-Scores. Der `best_mask_index` zeigt die beste Variante.

---

### 6. Meshy v5 Remesh (bestehend)

**Endpoint**: `fal-ai/meshy/v5/remesh`

Bereits implementiert, keine Änderungen nötig.

```typescript
interface RemeshInput {
  model_url: string;
  target_polycount?: number;         // 10,000 - 500,000
  topology?: 'triangle' | 'quad';
  output_format?: 'glb' | 'fbx' | 'obj' | 'usdz';
}
```

---

## Prompt Engineering

### Base Prompts für 3D-geeignete Bilder

```typescript
// src/lib/config/prompts.ts

export const STYLE_PROMPTS = {
  // 3D Illustration Style (vereinfacht, grafisch)
  base: "3D illustration style, simplified geometric forms, matte surfaces, graphic design aesthetic, minimal intricate details, clean shapes",

  // Produktfotografie Style
  product: "product photography, professional studio lighting, sharp focus, commercial quality",

  // Hintergrund (immer anhängen)
  background: "isolated object on pure white background, no shadows, clean cutout",

  // Für Charaktere/Figuren
  character: "stylized character design, solid colors, low-poly friendly, game asset style",

  // Für Objekte/Props
  prop: "simple prop design, clean topology friendly, reduced surface detail"
};

export function buildPrompt(
  userPrompt: string,
  style: 'base' | 'product' | 'character' | 'prop' = 'base'
): string {
  return `${userPrompt}, ${STYLE_PROMPTS[style]}, ${STYLE_PROMPTS.background}`;
}

// Edit Prompts
export const EDIT_PROMPTS = {
  simplify: "simplify the shape, reduce small details, maintain overall form",
  stylize: "make more stylized, cartoon-like, simplified",
  cleanup: "clean up edges, remove artifacts, sharpen silhouette"
};
```

### Prompt-Empfehlungen

| Ziel | Prompt-Zusatz |
|------|---------------|
| Vereinfachte Formen | "simplified geometric shapes, low-poly friendly" |
| Matte Oberflächen | "matte material, no reflections, flat shading" |
| Grafischer Stil | "graphic design style, vector-like, clean lines" |
| Wenig Details | "minimal surface details, clean topology" |
| 3D-optimiert | "3D game asset style, optimized for real-time rendering" |

---

## Kostenübersicht

### Pro Asset (Vollständiger Durchlauf)

| Schritt | API | Preis |
|---------|-----|-------|
| 1. Image Generation | GPT-Image 1.5 (medium) | $0.034 |
| 2. Image Edit (1x) | GPT-Image 1.5/edit | $0.034 |
| 3. Multi-View (3x) | Qwen Rotation | $0.105 |
| 4. 3D Generation | Hunyuan3D + 3 views | $0.825 |
| 5. Remeshing | Meshy v5 | $0.200 |
| 6. Segmentation | Hunyuan-Part | $0.040 |
| **Total** | | **$1.238** |

### Vergleich v1 vs v2

| Pipeline | Kosten | Features |
|----------|--------|----------|
| v1 (aktuell) | ~$0.60 | Single image, basic 3D |
| v2 (geplant) | ~$1.24 | Edit, Multi-View, Parts |

### Kostenoptimierung

- **Ohne Edit**: -$0.034
- **Ohne Segmentation**: -$0.04
- **Low Quality Image**: $0.009 statt $0.034

---

## Offene Fragen

### Geklärt

| Frage | Antwort |
|-------|---------|
| Multi-View für 360°? | 2x Rotation Chain (Front → +90° = Left → +90° = Back) |
| Asset-Storage? | Lokales Filesystem mit JSON Metadata |
| Plan-Format? | Session-basiert (wie WORKFLOW.md) |

### Offen für spätere Sessions

| Frage | Kontext | Session |
|-------|---------|---------|
| Part-Export einzeln? | GLB pro Part oder zusammen? | 7 |
| History-Tiefe? | Wie viele Versionen speichern? | 8 |
| VR-Part-Selection? | Parts in VR auswählbar? | 9+ |

---

## Referenzen

### fal.ai Dokumentation

- [GPT-Image 1.5](https://fal.ai/models/fal-ai/gpt-image-1.5)
- [GPT-Image 1.5 Edit](https://fal.ai/models/fal-ai/gpt-image-1.5/edit)
- [Qwen Multiple Angles](https://fal.ai/models/fal-ai/qwen-image-edit-2509-lora-gallery/multiple-angles)
- [Hunyuan3D v3](https://fal.ai/models/fal-ai/hunyuan3d-v3/image-to-3d)
- [Hunyuan-Part](https://fal.ai/models/fal-ai/hunyuan-part)
- [Meshy v5 Remesh](https://fal.ai/models/fal-ai/meshy/v5/remesh)

### Paper & GitHub

- [Hunyuan3D-Part Paper (X-Part)](https://arxiv.org/html/2509.08643v2)
- [Hunyuan3D-Part GitHub](https://github.com/Tencent-Hunyuan/Hunyuan3D-Part)
- [P3-SAM Paper](https://arxiv.org/abs/2509.06784)
