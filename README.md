# 🏔 Summit — 3D Mountaineering Globe Explorer

An interactive, high-performance 3D globe built with React and Three.js. It features procedural weather patterns, actual Earth topology displacement, a real-world database of over 70 iconic mountains, and a fully gamified climbing leaderboard ecosystem.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Three.js](https://img.shields.io/badge/Three.js-r163-black?logo=three.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)

---

## 🔥 Features

### 🌍 Real-World Geography & Terrain
- **Icosahedron Geometry** with dynamically adjustable subdivision (40–150 detail levels) via the UI for a stylized low-poly look or high-fidelity smooth surface.
- **Topological Displacement** powered by NASA's blue-marble heightmaps pushing vertices outward to create 3D mountain ranges, softened by custom blur filters.
- **Per-Face Satellite Coloring**: Each polygon samples real satellite imagery to render a flat-shaded, video game aesthetic while preserving exact geographic coloration.

### 📍 Interactive Mountain Markers
- **70+ Real Peaks:** From the towering 8,000m death-zone giants of the Himalayas (Everest, K2) to the volcanic Seven Summits (Kilimanjaro, Elbrus).
- **Elevation Filtering:** Instantly filter mountains via the floating UI dashboard.
- **Dynamic Occlusion:** Markers utilize ultra-fast Vector3 dot-product mathematics to seamlessly hide behind the globe as it rotates—bypassing heavy 3D raycasting overhead to maintain butter-smooth 60 FPS.

### 🏆 Gamification & Leaderboards
- **Summit Tracker:** Mark peaks as "Summited" to earn badges and track your progress through the mountain database.
- **Global Hall of Fame:** A worldwide leaderboard modal tracking the greatest climbers across categories like *Most Peaks Summited*, *Fastest Seven Summits*, *Winter Ascents (8000m+)*, and *Volcanic Seven Summits*.
- **Mountain-Specific Records:** Every mountain features its own uniquely seeded mock-database for Fastest Known Times (FKT) and Most Lifetime Ascents, complete with country flags, climber avatars, and verified checkmarks.

### ☁️ Procedural Atmospheric Clouds
- **3D Simplex Noise:** The atmosphere is powered by real-time 3D Fractional Brownian Motion (FBM) noise. By mapping 2D equirectangular textures into 3D sphere positions, the clouds seamlessly wrap the poles without distortion.
- **Interactive Weather Controls:** Adjust the **Opacity** and **Density** (noise frequency) right from the Atmosphere panel to morph the weather from scattered popcorn cumulus to massive, continent-sized storm fronts in real-time.
- **Multi-Layer Drift:** Independent cloud layers rotate at different speeds with Brownian randomizers, creating a dynamic, living weather system driven mathematically without any image assets.

### 🎥 Cinematic Camera System
- **Auto-Rotation** idle loop for a living-globe feel.
- **Mountain-Locked Orbit:** Clicking a peak smoothly flies the camera to the destination and pivots the orbital controls purely around the mountain itself.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 18 + TypeScript 5 |
| **3D Engine** | Three.js r163 via `@react-three/fiber` |
| **3D Utilities** | `@react-three/drei` |
| **Procedural Generation** | `simplex-noise` |
| **Styling** | Tailwind CSS 4 |
| **Icons** | Lucide React |
| **Build Tool** | Vite 5 |

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start dev server (hot-reloading)
npm run dev

# Type-check + production build
npm run build
```

---

## 🧠 Architecture Deep Dive

### Face Coloring Pipeline
1. The NASA Blue Marble satellite photo and Topology Bump maps are loaded and processed through an offscreen `<canvas>` for Gaussian blurring.
2. For each triangle face on the `IcosahedronGeometry`, the center UV coordinate is computed.
3. The processed satellite image is sampled at that UV to extract one RGB color per face.
4. `flatShading: true` alongside `vertexColors: true` ensures the globe retains a beautiful geometric aesthetic despite extreme vertex counts.

### Coordinate System & Occlusion
The `latLngToVector3` function maps exact GPS coordinates identically to Three.js's internal UV formula. To prevent massive CPU lag from three.js Raycasting (`<Html occlude>`), we built a custom occlusion hook using `Vector3.dot()`. It calculates the dot product between the camera's direction and the marker's localized world position, updating opacity directly on the DOM node to guarantee 60 FPS even with hundreds of DOM elements on screen.

---

## Update

Summit has grown beyond a globe prototype into a more complete mountain exploration experience with progression, discovery, and mobile-focused interaction improvements.

- **Progression systems:** Profiles, favorites, recent views, collections, weekly challenges, recap surfaces, and active titles now give users clearer long-term goals.
- **Summit detail flow:** Mountain cards now include route/story content, journals, local image-backed memories, compact leaderboard summaries, and cleaner collapsible sections.
- **Grouped summit interaction:** Nearby peaks can cluster, expand into stacked selections, and temporarily hide conflicting nearby markers during group selection.
- **Search and discovery:** Search now supports compact elevation filters, set filters, saved peaks, recently viewed mountains, and next-step discovery flows.
- **Graphics controls:** Brightness, cloud speed, cloud density, cloud opacity, geometry blend, and related view settings now persist across sessions.
- **Sets and achievements:** Collection exploration, set detail panels, expanded badge tracking, and leaderboard-themed accomplishment surfaces are now part of the app experience.
- **Mobile polish:** The mobile layout now uses lighter sheets, a cleaner dock, right-aligned top controls, and less obstruction of the globe.
- **Refactor pass:** Shared UI helpers, leaderboard logic, badge-tracker derivation, and large modal/detail flows have been split into reusable modules and components, and the project now includes a working ESLint configuration.

### Refactor Sprint Summary

- **Sprint 1 - Foundations:** Added shared UI/domain utilities, extracted leaderboard and badge-tracker derivation helpers, and introduced ESLint configuration.
- **Sprint 2 - UI Extraction:** Moved the badge tracker and selected mountain detail experience into dedicated component files.
- **Sprint 3 - Logic Cleanup:** Reduced `App.tsx` responsibility by moving dense derived state into focused utility modules.
- **Sprint 4 - Verification:** Brought both `npx tsc --noEmit` and `npm run lint` to a clean pass.

---

## What's Next

The next phase is focused on polish, readability, and deeper mountain content.

- **Badge refinement:** Replace placeholder accomplishment states with cleaner earned/locked badge presentation and richer detail views.
- **Collection depth:** Keep improving set progress storytelling, completion moments, and set-to-mountain navigation.
- **Marker readability:** Continue tuning clustering, label behavior, and highlight rules so the globe stays legible from the default zoomed-out view.
- **Mountain content:** Expand route, hazard, and story content so each summit feels more distinct and worth revisiting.
- **Mobile cleanup:** Keep simplifying the collapsed mountain card, search flow, and sheet behavior on phones.
- **Atmosphere polish:** Continue refining cloud occlusion and nearby cloud motion around mountain selection for a cleaner cinematic effect.
