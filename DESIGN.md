# STAXIS Design System

The single source of truth for the STAXIS visual language, extracted from the
approved reference designs (`design-reference/*.html`) and the founder's
adjustments. Every new screen — web or the Expo mobile app — composes from this.

> **Aesthetic in one line:** warm editorial, not generic SaaS. Cream paper, deep
> signal red, a gold accent, a serif display face used with italic for emphasis,
> and monospace for labels and numeric data. If a screen starts to look like a
> default shadcn/blue-gray dashboard, something has been lost.

---

## 1. Color

Tokens are the same across web and mobile. Hex is authoritative.

### Ink / neutral (dark surfaces & text)
| Token | Value | Use |
|---|---|---|
| `ink` | `#0A0A0F` | Primary dark surface, primary text on light |
| `ink-2` | `#14141B` | Raised dark panels (ops feed, hero cards) |
| `slate` | `#22222C` | Borders on dark, tertiary dark surface |

### Bone / cream (light surfaces)
| Token | Value | Use |
|---|---|---|
| `bone` | `#F5F2EC` | App/page background, text on dark |
| `bone-2` | `#EFEBE3` | Alternating section bg, cards on light |
| `ash` | `#E2DDD3` | Table category rows, hover on light |

### Brand
| Token | Value | Use |
|---|---|---|
| `signal` | `#B01E28` | Brand red — primary buttons, accents, italic display word |
| `signal-2` | `#8B1720` | Hover/darker red, gradient end |
| `signal-tint` | `#FBEEEF` | Red wash background |
| `signal-glow` | `rgba(176,30,40,.14)` | Red glow / soft shadow |
| `ember` | `#E8B547` | Gold accent — eyebrows on dark, units, badges |
| `ember-tint` | `#FBF3DD` | Gold wash background |

### Status
| Token | Value | Tint |
|---|---|---|
| `success` | `#1F7A4A` | `#E4F3EA` |
| `warn` | `#B87A00` | `#FBF0D8` |
| `info` | `#1E5FB0` | `#E4EEF9` |
| positive-live | `#7ADB8F` | (live dots, "nominal") |
| danger-icon | `#E56370` | (feed danger icon) |

### Lines & text opacity
- On **light** surfaces: `--line-dark: rgba(10,10,15,.10)` hairline, `--line-strong: rgba(10,10,15,.14)`. Text: `text` `#0A0A0F`, `text-2` `rgba(10,10,15,.65)`, `text-3` `rgba(10,10,15,.48)`.
- On **dark** surfaces: `--line: rgba(255,255,255,.08)` hairline. Muted text: `rgba(245,242,236,.62)`.

> **Two-surface rule (critical).** `--line` means a *white* hairline on dark
> and a *dark* hairline on light — they are different tokens (`line` vs
> `line-dark`), not one. Marketing has both dark and light sections; the app is
> light throughout. Never merge them into one `--line`.

---

## 2. Type

Three families, loaded via `next/font/google` (see `app/fonts.ts`). Variable
fonts; the `opsz` axis on Fraunces is required and must be requested explicitly.

| Role | Family | Weights used | CSS var |
|---|---|---|---|
| Display | **Fraunces** (opsz 9–144, italic) | 400, **500**, 600 | `--font-display` |
| Body / UI | **Inter** | 300–700 | `--font-body` |
| Data / labels | **JetBrains Mono** | 400, 500, 600 | `--font-mono` |

### Display scale (heavier than the reference, per founder)
The reference read too light; display weight was lifted 400→500 and sizes ~+8%.

| Class | font-size | weight | line-height | letter-spacing | opsz |
|---|---|---|---|---|---|
| `display-xl` | `clamp(52px, 7.5vw, 112px)` | 500 | 0.98 | -0.03em | 144 |
| `display-lg` | `clamp(44px, 6vw, 78px)` | 500 | 1.02 | -0.025em | 144 |
| `display-md` | `clamp(30px, 3.8vw, 48px)` | 500 | 1.08 | -0.02em | 144 |
| `display-sm` | `clamp(24px, 2.6vw, 30px)` | 500 | 1.15 | -0.01em | — |

**The signature italic treatment:** the colored "accent" word in a heading
(e.g. *without the*, *Four disciplines.*) is Fraunces **italic, weight 400,
opsz 144**, colored `signal` (or `ember` on dark). This is the brand's most
recognizable type move — reproduce it exactly, never substitute a bold roman.

```css
.italic-hl { font-style: italic; font-weight: 400; font-variation-settings: "opsz" 144; }
```

### Body & labels
- `body-lg`: `clamp(16px, 1.2vw, 19px)` / 1.6, muted color.
- `body-md`: `15px` / 1.6, muted color.
- `eyebrow`: JetBrains Mono, `11px`, weight 500, `letter-spacing: .14em`, uppercase, `signal` (or `ember` on dark).
- `mono`: JetBrains Mono, `12px`, `letter-spacing: .02em` — codes, timestamps, prices, units.
- Units inside numbers (`%`, `hr`, `x`) render smaller + `ember` + italic.

---

## 3. Shape, elevation, motion

| Token | Value |
|---|---|
| `radius-sm` | 8px |
| `radius-md` | 12px |
| `radius-lg` | 20px (16px on app-only surfaces) |
| `radius-pill` | 999px |
| `shadow-sm` | `0 1px 2px rgba(10,10,15,.04)` |
| `shadow-md` | `0 6px 20px rgba(10,10,15,.06)` |
| `shadow-lg` | `0 24px 60px rgba(10,10,15,.10)` |
| card hover | `translateY(-4px)` + `0 24px 60px rgba(10,10,15,.08)` |

- **Container:** `max-width: 1280px`, gutter `clamp(20px, 4vw, 48px)`.
- **Motion:** 0.2–0.25s ease for hovers; 0.35–0.4s for panel/modal entrances (`cubic-bezier(.16,1,.3,1)`). Live elements pulse on a 2s loop. Respect `prefers-reduced-motion` (all durations → 0.01ms).
- Named section rhythm: sections alternate `bone` / `bone-2` / `ink` bands; vertical padding `clamp(64px, 9vw, 120px)`.

---

## 4. Breakpoints (custom — do not remap to Tailwind defaults)

| Width | Effect |
|---|---|
| 1200px | 6-col metrics → 3-col; 4-col → 2-col |
| 1000px | 2/3-col grids → 1-col; pricing 4→2 |
| 980px | hero 2-col → 1-col |
| 900px | app sidebar → overlay drawer; nav → hamburger; cost 3→1; solutions panel stacks |
| 800px | paths 2→1; stats/feature-groups → 1 or 2 |
| 700px / 600px / 550px / 500px | progressive collapse of tables, add-on grids, footer |

---

## 5. Component catalog

Each is a named pattern in the reference CSS and should become a real React
component (web) and a styled primitive (mobile).

- **Button** — `.btn` pill; variants `primary` (signal fill, glow), `ghost` (hairline border, inverts on hover), `ghost.on-dark`; sizes sm/lg; optional trailing arrow icon; `-block`, `-icon`.
- **Card** — `.card` / `.fg-card` / `.od-card`: light `bone-2` fill, `line-dark` border, `radius-lg`, 32–40px pad. Dark variant flips to `ink`.
- **PricingTier** — `.tier` (+ `.featured` = dark, `scale(1.02)`, "Most popular" badge). Name, title, price (Fraunces 40px), setup line, ✓ list, dual CTA.
- **ComparisonTable** — `.compare-table`: sticky-ish header row with per-plan price, `.featured` column shaded, category rows in mono uppercase, ✓ / — cells, horizontal scroll under 800px.
- **Tag / Badge** — `.tag` (+ `-warn/-danger/-success/-info/-neutral`), `.uc-tag`, `.tier-badge`, `.cost-badge`. Pill, mono uppercase.
- **Metric / stat** — big Fraunces number + mono label + muted description; unit in ember italic.
- **LivePanel** — `.ops-panel` / `.mini-panel`: dark `ink-2` card, header with live dot, summary cells, an optional signature widget (feed / uptime gauge / insight+chart / workflow), masked scroll feed.
- **Modal** — `.plan-modal`: dark centered card, backdrop blur, X top-right, radial red glow, entrance animation.
- **Banner / promo bar**, **Empty state**, **Table toolbar** (search + filter select), **Sidebar / nav-link / topbar** (for app shell), **Marquee**, **Accordion (FAQ)**, **Breadcrumb**.

---

## 6. Where it lives in code (web)

- **Tokens:** `app/marketing.css` `.staxis-marketing` scope today; being promoted to Tailwind v4 `@theme` so they're usable app-wide (`bg-signal`, `text-ember`, `font-display`, `rounded-lg`).
- **Scoping:** marketing type/tokens are scoped under `.staxis-marketing`; solution-page extras under `.solution-page`. This prevents collision with the app's shadcn tokens and the `@utility container` in `globals.css` (which is why marketing uses `mk-container`).
- **Fonts:** `app/fonts.ts` — loaded in the marketing layout so they preload only on marketing routes; the app keeps Outfit.
- **Components:** `components/marketing/*` (+ `components/marketing/solution/*`). New shared primitives land in a `components/ui-staxis/*` set as they're extracted.

---

## 7. Mobile port notes (Staxis-App — React Native / Expo)

The port is a **theme translation**, not a CSS copy. RN has no cascade,
`clamp()`, `position: sticky`, `backdrop-filter`, or pseudo-elements.

- Tokens → a typed `theme` object (colors, spacing, radii, type scale). Consider **NativeWind** to reuse the Tailwind token names, or a plain `StyleSheet` theme.
- Fonts → load Fraunces (with the `opsz`/italic instances), Inter, JetBrains Mono via `expo-font`. Verify the Fraunces italic + opsz render on device; if the variable axis isn't honored, ship static instances (Fraunces 72pt display cut, italic).
- Fluid `clamp()` sizes → pick fixed sizes per breakpoint using `useWindowDimensions`.
- Elevation → RN `shadow*` / `elevation`, not box-shadow strings.
- The heavier display weights (500) and the italic-accent treatment carry over as the brand signature.

---

## 8. Rules of thumb

1. Serif (Fraunces) for display + the italic accent; Inter for body/UI; Mono for labels, codes, prices, units. Never mix these roles.
2. Eyebrow → heading → body is the standard section header stack.
3. One `signal` red accent per view carries the emphasis; don't scatter red.
4. Dark bands (`ink`) are punctuation between cream sections, not the default.
5. Numbers are typographic: Fraunces figures, mono units in ember.
6. Every interactive element has a visible hover and a `:focus-visible` ring (`2px signal`).
