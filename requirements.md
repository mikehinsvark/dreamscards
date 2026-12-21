# Dreams AI Cards — Product Requirements

## 1. Brand & Visual Standard
- Apply the Dreams Website Design Standard inspired by `renewalsforlifestyle.com/AA0233/`, `dreams.tax/index.html`, and `renewalsforlifestyle.com/`.
- Re-themed per user direction to a luxury **Christmas Evergreen Green, Crimson Red & Champagne Gold** palette: deep evergreen velvet (`#04120c`, `#0a2417`), vibrant Christmas crimson red (`#dc2626`, `#ef4444`, `#b91c1c`), holly emerald green (`#22c55e`, `#34d399`, `#14532d`), and champagne gold (`#ffdd76` / `#f3c96c`), paired with a crimson-gold-emerald top luminous accent bar and refined serif display headlines with italic gold or crimson accents.
- Alternate deep evergreen velvet sections with crisp, bright high-contrast snowy ivory and winter pine-mist light sections.
- Restrained mouse-following spotlight glows and illuminated borders on showcase, format, and workflow cards (behind readable text, keyboard focusable, touch-safe, reduced-motion safe).
- Compact floating desktop Section Navigation Rail (`↑`/`↓`, section dots, current index `01`, collapsible) and compact mobile dock accurately tracking the visible section.
- **Light & Dark Website Modes**: User-switchable Light (Snowy Winter Ivory, Crimson Red & Holly Evergreen) and Dark (Deep Evergreen Velvet, Crimson Red & Champagne Gold) editions persisted in `localStorage` and accessible from the top navigation bar (plus `?theme=light` / `?theme=dark` deep links).
- **Clean Dreams Branding**: Zero "Made by Manus" branding in application code and platform Manus badge disabled via project branding settings (`hideManusBadge: true`).

## 2. Core Features
1. **3D Interactive Hero Card Carousel**:
   - Smooth 3D perspective rotating carousel featuring bespoke generated card artwork across Christmas 2026, New Year's 2027, Birthdays, Anniversaries, and Other Occasions.
   - Drag/swipe rotation, previous/next buttons, play/pause auto-rotation, one-click live preview, and "Customize This Card" loader.
2. **Dedicated Occasion Sections (3 Distinct Selectable Card Formats Each)**:
   - **Christmas 2026** (3 distinct formats: Two-Sided Keepsake Collage, Cinematic Full-Screen Photo & Video Slideshow, Luxury Gold Foil Portrait).
   - **New Year's 2027** (3 distinct formats).
   - **Birthdays** (3 distinct formats).
   - **Anniversaries** (3 distinct formats).
   - **Other Occasions** (Thank You, Graduation, New Baby, Congratulations, Thinking of You — 3 distinct formats + sub-occasion selector).
   - Clicking any sample card opens a live preview or loads its occasion, format, theme, and curated song straight into the AI Card Builder Studio.
3. **Simple 3-Step AI Card Builder Studio**:
   - Streamlined single-screen studio (no multi-tab maze or excessive font/border/ambient/format dropdowns):
     1. **Who & What**: Occasion, Headline, To, From, Greeting with **Quick Suggestions** (3–4 instant one-tap writing starters per occasion), 4-tone AI selector (`Heartfelt`, `Family`, `Upbeat`, `Business`) with **AI Write Greeting / AI Polish Note** (`gpt-6-luna`), and an inline **DREAMS Templates (11)** picker with one-click shareable template links (`dreamscards.com/<CODE>?template=<id>#builder`), plus optional Email & Mobile fields.
     2. **Photos & Short Videos**: Always-visible drag-and-drop & local file picker instructions ("Drag & drop photos or short videos here, or click Choose Local Files"), multi-file cloud upload, and compact reorder/remove controls.
     3. **Song & Look**: 3 curated holiday looks (Evergreen, Crimson, Snowy Ivory — auto-pairing typography, border & subtle motion) and 5 playable festive songs + silent option.
   - **Live Two-Sided & Full-Screen Slideshow Preview**: Interactive real-time preview inside the studio before publishing, with clickable `https://` links rendered directly inside flipped card messages.
   - **Optional Creator Contact Fields**: Optional email and phone fields so card creators' names and contact info are logged in the originating rep's **Viral Sharing** directory and automatically added to the connected **Google Drive spreadsheet**.
   - **One-Click "Create Card" → Permanent Shareable Link**: Saves card, media slides, theme, music, message, creator contact, viral source card slug, and rep attribution to MySQL, automatically appends the creator's name and contact details to the Google Drive spreadsheet, and immediately returns a clean link (`/c/:slug` or `/:repId/c/:slug`) with Copy Link, Web Share, QR code, and ready-to-paste text/social share options.
4. **Full-Screen Auto-Playing Recipient Card View & Viral Footer**:
   - Opens any card link into a bright, responsive full-screen automatic slideshow supporting both photos and videos, chosen background music with iPhone-friendly tap-to-play audio banner, touch swipe navigation, and two-sided card toggle.
   - **Mandatory Viral Footer Bar ("Send a Free Card")**: Every delivered card—alongside the header, hero, and Rep Hub—prominently features **"Send a Free Card"** so any recipient can immediately build their own free card while passing `?from=<slug>` to track multi-generation viral chains under the exact same rep.
5. **Rep Replication Engine, Viral Sharing & DREAMS Ecosystem Hub**:
   - Supports replicated URLs via clean custom-domain path (`https://dreamscards.com/AA0000`, `https://dreamscards.com/AA0233`, trailing-slash `/:repId/` compatible), query parameters (`https://dreamscards.com/?rep=AA0233` or `?refid=AA0233`), and shareable template deep-links (`https://dreamscards.com/AA0233?template=wave-of-opportunity#builder`).
   - All permanent card share links, QR codes, CSV exports, and Google Drive spreadsheet Card URLs use the canonical custom domain `https://dreamscards.com` (hosted via GitHub Pages at `https://github.com/mikehinsvark/dreamscards.git` backed by the live cloud API with CORS enabled).
   - Displays subtle, professional rep attribution when viewing a rep's replicated site—including an **Explore Dreams** button to the left of **Partner Portal** linking dynamically to `https://renewalsforlife.info/?refid=<CODE>`—and persists the rep code through card creation and recipient viral links.
   - **Rep Hub Partner Access Gate (`AA####`)**: Clicking **Rep Hub** (or visiting `/reps`) opens a luxury access gate requiring an `AA` + 4-digit partner code (`AA0000`–`AA9999`) to unlock the Rep Hub for that partner code, with **Explore Dreams** (`https://renewalsforlife.info/?refid=<CODE>`) links surfaced directly on the page.
   - **Shareable DREAMS Card Templates Library (11 Templates)**: Inside the Rep Hub and Studio, partners can preview, load into Studio, copy text, or share rep-attributed deep links for all 11 updated DREAMS templates converted from SendOutCards—headlined by **The Wave of Opportunity** (incorporating all 6 core pillars from the 19-page DREAMS Partner Advantage PDF) and **POWER · 2027 DREAMS Business Plan** (rebuilt around `https://renewalsforlifestyle.com/<CODE>/`), plus 9 follow-up, leadership, recruiting, thank-you, referral, great-service, and wedding anniversary templates.
   - Working **Rep Replication Hub (`/reps`)**: Create/update any `AA0000`-style rep profile (`AA0233`, name, tagline, optional contact/website URL), copy personal replicated link + QR code, inspect the **Viral Sharing Directory** (with search, Gen 2+ filter, direct **Open Google Sheet** link, **Sync to Google Sheet** button with deduplicated automatic Google Drive spreadsheet appends, optional custom Google Sheet / Apps Script webhook settings, Copy Sharing Summary, and 1-click CSV backup), and explore the **Official DREAMS Ecosystem Information Center** (`https://renewalsforlife.info/?refid=<CODE>`, `https://aileveragelab.pro/`, and `https://renewalsforlifestyle.com/<CODE>/`).
   - **Strict Constraint**: Never use referral code `AA003` anywhere in demo data, seeds, tests, or UI examples. Always feature `AA0233`.

## 3. Technical & Verification Requirements
- Full-stack Webdev application (`server: true`, `database: true`).
- Serve `/manus-routes.json` accurately listing all page routes.
- Set `app.config.ts` with committed local `logoUrl`.
- Automated backend tests verifying rep attribution propagation, card creation/retrieval, media attachment ordering, viral link generation, and Google Drive spreadsheet row formatting/syncing against an isolated test database.
- Zero TypeScript errors (`pnpm check`), clean production build (`pnpm build`), responsive desktop and mobile visual verification, and saved checkpoint ready for preview and publishing.
