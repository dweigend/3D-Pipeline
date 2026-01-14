# 3D Asset Pipeline

> AI-powered 3D asset generation — from text or image to game-ready GLB

## About

This pipeline simplifies 3D asset creation by combining multiple AI models into a streamlined workflow. No need to wrestle with ComfyUI node graphs or complex toolchains — just describe what you want or upload a reference image, and get consistent, production-ready assets.

**Current status:** Cloud-based version using [fal.ai](https://fal.ai) APIs. The pipeline handles image generation, multi-view synthesis, 3D conversion, mesh segmentation, and optimization — all from a single interface with WebXR preview.

**Why?** Creating 3D assets for games, VR, and AR typically requires juggling multiple tools, inconsistent outputs, and steep learning curves. This project aims to make the process as simple as "prompt → asset" while maintaining quality and consistency across your entire asset library.

## Features

- 🖼️ **Text-to-Image** — Generate concept art (GPT-Image 1.5)
- 🎨 **Image Editing** — Refine with inpainting (GPT-Image 1.5 Edit)
- 🔧 **Prompt Builder** — Morphological box for structured prompts (Style, Lighting, Detail, Colors)
- 🔄 **Multi-View Generation** — Generate back/left/right views (Qwen or Nano Banana selectable)
- 🧊 **Image-to-3D** — Convert to 3D mesh with multi-view support (Hunyuan3D v3)
- ✂️ **3D Segmentation** — Split models into parts with IoU scoring (Hunyuan-Part)
- ⚡ **Mesh Optimization** — Remesh & optimize polycount (Meshy v5)
- 🥽 **WebXR Preview** — View models in VR (Meta Quest)

## Tech Stack

| | |
|---|---|
| 🧡 **SvelteKit 5** | Frontend framework |
| 🎨 **Tailwind v4** | OKLCH-based styling |
| 🔷 **Three.js + Threlte** | 3D rendering & WebXR |
| ☁️ **fal.ai** | AI model inference |
| 🏃 **Bun** | Runtime & package manager |

## Quick Start

**Prerequisites:** [Bun](https://bun.sh) ≥1.0, [fal.ai API Key](https://fal.ai/dashboard/keys)

```bash
git clone https://github.com/dweigend/3D-Pipeline.git
cd 3D-Pipeline/bun_pipeline
cp .env.example .env       # Add your FAL_KEY
bun install
bun dev                    # → localhost:5173
```

## Project Structure

```
src/
├── lib/
│   ├── api/            # fal.ai SDK wrapper
│   ├── components/     # UI + 3D viewers
│   ├── config/         # Prompt builder config
│   └── stores/         # State management (Svelte 5 runes)
├── routes/
│   ├── api/            # Server endpoints (FAL_KEY protected)
│   └── vr/             # WebXR viewer
└── app.css             # Global styles (OKLCH theme)
```

## Roadmap

- 🖥️ **Local GPU Mode** — Run inference on your own hardware
- 🎛️ **Model Selection** — Choose models per generation step
- 📚 **Asset Library** — Organize, tag, and search your assets
- 🔄 **Workflow Manager** — Save and reuse custom pipelines
- 🤖 **Batch Automation** — Generate multiple assets from a single theme
- 🎮 **Asset Sets** — Create complete asset collections for games
- 🧠 **Multimodal AI** — Smart prompt generation & output analysis

## License

MIT
