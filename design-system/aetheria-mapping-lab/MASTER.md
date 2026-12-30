# MoonGroup — Mapping Project | Architectural Exhibition Design System (MASTER)

## 1. Art Direction
- **Theme:** Museum-Grade Architectural Technology Exhibition (Dark Graphite & Neutral Metallic).
- **Visual Principle:** The 3D exhibition hall occupies 100% of the viewport as the hero; UI chrome stays frameless, ultra-low-profile, and restrained — zero nested box-inside-box SaaS cards, zero neon rainbow borders.

## 2. Semantic Color Tokens (Dark Mode Only)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--bg-obsidian` | `#08090C` | Exhibition viewport & base backdrop |
| `--surface-graphite` | `rgba(12, 14, 19, 0.78)` | Floating architectural glass panels & scrims |
| `--border-hairline` | `rgba(255, 255, 255, 0.11)` | Subtle 1px structural dividers |
| `--text-primary` | `#F4F4F5` | Headings & active states (contrast > 15:1) |
| `--text-secondary` | `#A1A1AA` | Concise editorial descriptions (contrast > 6.5:1) |
| `--text-muted` | `#71717A` | Secondary captions & inactive indicators |
| `--accent-champagne` | `#D4B07A` | Primary architectural warm metallic accent |
| `--accent-optical` | `#7DD3FC` | Subtle projector beam / laser technical telemetry |
| `--accent-sensor` | `#34D399` | Live sensor pulse / active signal indicator only |

## 3. Typography Hierarchy
- **Display / Headings:** `Space Grotesk` (500–700, tight tracking `-0.02em`)
- **Body / Vietnamese Copy:** `Be Vietnam Pro` (300–500, crisp legibility, `text-wrap: balance`)
- **Technical Telemetry / Codes:** `JetBrains Mono` (400–600, uppercase tracking `0.14em`, `10px–11px`)

## 4. Spatial UI Rules
- **Top Header:** Frameless editorial strip (`h-14`), left wordmark + right borderless toggle buttons (`Hotspots`, `360° Orbit`, `5/5 Active`). Single scene indicator lives on the right vertical index rail + bottom strip (never duplicated 3×).
- **Bottom Exhibition Bar:** Low-profile horizontal editorial bar along bottom edge (max height `~128px`, subtle dark bottom gradient scrim so 3D monitors & touch kiosk remain 100% unobstructed).
- **3D Hotspots:** Fixed screen-space pixel size (NEVER use `distanceFactor`), minimal architectural crosshair pin (`10px` reticle + `2–4` char code badge); full technical drawer appears cleanly on hover/click only.
- **Controls:** Unified monochrome segmented buttons (active = `#F4F4F5` fill + `#08090C` text, inactive = `transparent` + `#A1A1AA` text) — zero multi-colored outline soup.
