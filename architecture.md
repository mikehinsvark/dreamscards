# Dreams AI Cards — Architecture & Design

## 1. Visual Design System

This project implements the user's **Dreams Website Design Standard** alongside the visual language of `renewalsforlifestyle.com/AA0233/`, `dreams.tax/index.html`, and `renewalsforlifestyle.com/`.

- **Design Movement**: *Evergreen & Crimson Holiday Atelier meets Precision Fintech Clarity* — pairing deep evergreen velvet surfaces, festive crimson-red, holly-emerald, and champagne-gold accents, and editorial serif display typography with bright snowy-ivory alternating sections and clean, scannable clarity.
- **Core Principles**:
  1. **Dramatic Dark-to-Light Section Rhythm**: Every adjacent showcase section alternates between deep evergreen velvet (`#04120c` / `#0a2417`) and crisp, luminous snowy-ivory and winter pine-mist surfaces (`#fdfbf7` / `#f2faf4`) so card artwork pops effortlessly.
  2. **Restrained Tactile Illumination**: Showcase, format, and workflow cards respond to pointer motion with a localized spotlight and illuminated hairline edge strictly behind readable content, with full keyboard focus rings and reduced-motion safety.
  3. **Editorial Restraint, Never Carnival Clutter**: Celebratory warmth is carried by bespoke editorial photography, gold foil accents, and optional subtle ambient particle effects—never loud clipart or busy rainbow backgrounds.
  4. **Frictionless Studio-to-Viral-Share Flow**: Every sample card can either preview live or load straight into the full-stack Builder Studio with occasion, format, theme, and curated song pre-selected.
- **Color Philosophy**:
  - **Signature Brand Color**: Festive Christmas Crimson Red (`#dc2626` / `#ef4444` / `#b91c1c`) and Holly Emerald Green (`#22c55e` / `#34d399` / `#14532d`) paired with Champagne Gold (`#f3c96c` / `#ffdd76`) over Deep Evergreen Velvet (`#04120c`, `#0a2417`).
  - Light sections use warm snowy ivory (`#fdfbf7`) and crisp pine-mist (`#f2faf4`) with deep evergreen ink (`#081f14`) and alternating evergreen/crimson illuminated showcase cards for WCAG AAA legibility.
- **Layout Paradigm**: Compact, laptop-friendly boxed containers (`max-w-7xl`), top 3px full-bleed luminous holiday accent bar (`#dc2626 → #ffdd76 → #22c55e → #dc2626`), hero split with interactive 3D perspective card carousel, 3-column format grids per occasion, two-column split live studio (controls left, sticky interactive card preview right), and a compact floating desktop Section Navigation Rail (`01`–`08`) with a mobile compact dock.
- **Signature Elements**:
  1. Top 3px luminous crimson-gold-emerald accent bar across the viewport header.
  2. Editorial serif headlines with champagne-gold italic focal phrases (e.g., *"Every milestone, exquisitely shared."*).
  3. Rep attribution telemetry pill (`◈ REP AA0233`) persisted from URL through card creation and recipient viral footer links.
- **Interaction Philosophy**: Immediate tactile feedback on every action—drag/swipe 3D carousel physics, instant audio preview toggles, pointer-following card spotlights, live two-sided card flip transitions, and one-click share/QR generation.
- **Animation**: Smooth GPU-composited transforms (`rotateY`, `translateZ`, Ken Burns subtle zoom, gentle canvas/CSS ambient snowfall/sparkles/confetti/bokeh) that honor `prefers-reduced-motion: reduce` by freezing decorative loops and switching smooth scrolls to immediate jumps.
- **Typography System**:
  - Display Headlines: **Cormorant Garamond** (600/700 + 600 italic for champagne-gold accents).
  - UI & Body Copy: **Plus Jakarta Sans** (400/500/600/700) for crisp fintech clarity.
  - Telemetry / Index / Codes: **JetBrains Mono** (500/600) for section indices (`01`), Rep IDs (`AA0233`), and shareable slugs.
- **Brand Essence**: *Dreams AI Cards is an AI-powered all-occasions multimedia card studio with built-in rep replication and viral recipient-to-builder attribution, built for families, professionals, and Dreams partners.* Personality: **Refined, Effortless, Unforgettable.**
- **Brand Voice**: Confident, warm, and crisp—never generic filler.
  - Example headline: *"One link. Every photo, video, and song in motion."*
  - Example CTA: *"Customize This Format"* / *"Publish Permanent Card Link"*
- **Wordmark & Logo**: Custom geometric layered greeting cards + four-point holiday star emblem in Christmas crimson red, evergreen pine, holly emerald, and champagne gold (`assets/images/icon.png`), paired with **DREAMS** (tracked geometric sans) + *AI Cards* (gold italic serif accent).

## 2. Full-Stack Architecture

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, Wouter routing, tRPC React Query client, Framer Motion / CSS 3D transforms, `qrcode` SVG rendering, Lucide icons.
- **Backend**: Express + tRPC (`server/routers.ts`), Drizzle ORM over managed MySQL (`drizzle/schema.ts`, `server/db.ts`), binary media upload endpoint (`POST /api/media/upload`) backed by Manus V2 public object storage (`storagePutPublic` → `/manus-storage/public/...`), and built-in Manus LLM (`invokeLLM` using `gpt-6-luna` from live catalog) for AI greeting generation and polishing.
- **Database Tables**:
  - `users` — starter OAuth table (preserved)
  - `reps` — rep replication profiles (`repCode`, `name`, `tagline`, `contactUrl`, `contactEmail`, `accentTheme`)
  - `cards` — published cards (`slug`, `occasion`, `cardFormat`, `title`, `subtitle`, `recipientName`, `senderName`, `senderEmail`, `senderPhone`, `sourceCardSlug`, `viralGeneration`, `message`, `themeId`, `fontStyle`, `borderStyle`, `ambientEffect`, `musicTrackId`, `repCode`, `viewCount`, `viralClickCount`, `isSample`)
  - `cardMedia` — ordered uploaded photos & videos per card (`cardId`, `mediaType`, `storageKey`, `url`, `mimeType`, `caption`, `sortOrder`)
  - `repEvents` — attribution analytics ledger (`repCode`, `cardId`, `eventType`)
- **Light & Dark Theme Switcher**: `ThemeContext.tsx` manages switchable `"dark"` (Christmas Evergreen Velvet) and `"light"` (Snowy Winter Ivory) modes persisted in `localStorage` (`dreams_theme`) with optional `?theme=light|dark` deep-link overrides, toggling `html[data-theme="light"]` CSS overrides and React component tokens consistently across all sections and pages.
- **Routing Structure**:
  - `/` — Main landing page, 3D Hero Carousel, 5 Occasion Showcases, AI Card Builder Studio, and Rep Engine overview (supports `?rep=` / `?refid=`)
  - `/reps` — Rep Replication Hub (profile setup, replicated URL copier, live referral analytics)
  - `/c/:slug` — Full-screen auto-playing recipient card viewer + mandatory viral footer
  - `/:repId/c/:slug` — Rep-attributed recipient card viewer + viral footer
  - `/:repId` & `/:repId/` — Replicated Rep Landing & Builder experience (e.g., `/AA0233/`)
  - `/404` — Standard not-found page
- **Project Structure**:
  - `shared/catalog.ts` — Single source of truth for occasions, 15 card formats, visual themes, typography/border/ambient presets, curated music tracks, and rep-code normalization helpers
  - `server/domain/cards.ts` — Core business logic for rep normalization, slug generation, viral link construction, card creation/retrieval, and analytics
  - `server/routes/mediaUpload.ts` — Validated photo/video binary upload endpoint writing to `public/cards/uploads/...`
  - `server/seed.ts` — Idempotent seeding for featured demo rep `AA0233` and sample showcase cards (never overwrites edits, never uses `AA003`)
  - `server/cards.test.ts` — Automated Vitest suite verifying rep attribution propagation, card creation/retrieval, media attachment ordering, and viral link generation using an isolated test database (`manus-webdev-test`)
  - `client/src/components/` — `GlowCard`, `SectionNavRail`, `Hero3DCarousel`, `OccasionShowcase`, `CardBuilderStudio`, `CardExperiencePlayer`, `ShareCardModal`, `SiteHeader`, `AmbientParticles`
  - `client/src/pages/` — `Home`, `CardViewer`, `RepHub`, `NotFound`
