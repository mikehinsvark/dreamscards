export type OccasionId =
  | "christmas-2026"
  | "new-years-2027"
  | "birthday"
  | "anniversary"
  | "thank-you"
  | "graduation"
  | "new-baby"
  | "congratulations"
  | "thinking-of-you";

export type OccasionGroupId =
  | "christmas-2026"
  | "new-years-2027"
  | "birthday"
  | "anniversary"
  | "other-occasions";

export type CardFormatId =
  | "two-sided-keepsake"
  | "cinematic-slideshow"
  | "luxury-gold-foil";

export type ThemeId =
  | "cosmic-gold"
  | "emerald-hearth"
  | "champagne-gala"
  | "ivory-atelier"
  | "rose-twilight"
  | "royal-sapphire";

export type FontStyleId = "editorial-serif" | "modern-sans" | "classic-script";

export type BorderStyleId =
  | "gold-foil"
  | "luminous-cyan"
  | "double-heirloom"
  | "minimal-hairline";

export type AmbientEffectId =
  | "snowfall"
  | "gold-sparkles"
  | "confetti"
  | "soft-bokeh"
  | "none";

export type MusicTrackId =
  | "starlight-hearth"
  | "midnight-champagne"
  | "golden-candles"
  | "forever-golden-hour"
  | "moments-that-matter"
  | "none";

export type RepAccentThemeId =
  | "cyan-gold"
  | "emerald-gold"
  | "royal-cyan"
  | "champagne";

export const BRAND_ICON_URL =
  "/manus-storage/public/icon_046c65c7.png";

export const FEATURED_DEMO_REP_CODE = "AA0233";

const RESERVED_REP_SLUGS = new Set([
  "404",
  "api",
  "reps",
  "rep",
  "c",
  "card",
  "cards",
  "builder",
  "admin",
  "login",
  "logout",
  "oauth",
  "manus-storage",
  "manus-routes.json",
  "assets",
  "static",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

/**
 * Normalize and validate a Rep Replication ID (e.g. "aa0233" -> "AA0233").
 * Returns null if invalid or reserved.
 */
export function normalizeRepCode(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, "").toUpperCase();
  if (!cleaned) return null;
  if (!/^[A-Z0-9][A-Z0-9_-]{1,23}$/.test(cleaned)) return null;
  if (RESERVED_REP_SLUGS.has(cleaned.toLowerCase())) return null;
  return cleaned;
}

/**
 * Strict Rep Hub Access Gate validation: accepts "AA" followed by exactly 4 digits
 * (case-insensitive, e.g. "aa0000" -> "AA0000", "AA0233" -> "AA0233").
 */
export function normalizeRepHubGateCode(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase();
  if (!/^AA\d{4}$/.test(cleaned)) return null;
  return cleaned;
}

/**
 * Build a rep's replicated Explore Dreams (renewalsforlife.info) URL.
 */
export function buildRenewalsForLifeUrl(repCode: string): string {
  return `https://renewalsforlife.info/?refid=${encodeURIComponent(repCode)}`;
}

/**
 * Build the permanent recipient URL path for a published card.
 */
export function buildCardSharePath(slug: string, repCode?: string | null): string {
  const normalized = normalizeRepCode(repCode);
  return normalized ? `/${normalized}/c/${slug}` : `/c/${slug}`;
}

/**
 * Build the viral "Build Your Own AI Card" link for a card recipient,
 * preserving the originating rep attribution.
 */
export function buildViralBuilderPath(
  repCode?: string | null,
  sourceCardSlug?: string | null,
): string {
  const normalized = normalizeRepCode(repCode);
  const cleanSource = sourceCardSlug
    ?.trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "");
  const query = cleanSource ? `?from=${encodeURIComponent(cleanSource)}` : "";
  return normalized ? `/${normalized}${query}#builder` : `/${query}#builder`;
}

/**
 * Build a rep's replicated landing page path (e.g. /AA0000 or /AA0233).
 */
export function buildRepReplicatedPath(repCode: string): string {
  const normalized = normalizeRepCode(repCode);
  return normalized ? `/${normalized}` : "/";
}

export interface CardTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  bgGradient: string;
  surfaceBg: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  secondaryAccent: string;
  badgeBg: string;
  swatch: [string, string, string];
  isLight: boolean;
}

export const CARD_THEMES: CardTheme[] = [
  {
    id: "cosmic-gold",
    name: "Evergreen & Gold Foil",
    tagline: "Deep Christmas pine velvet with champagne gold and ruby red",
    bgGradient: "linear-gradient(145deg, #04120c 0%, #0b291a 52%, #133c27 100%)",
    surfaceBg: "rgba(9, 34, 21, 0.9)",
    textColor: "#f7fbf8",
    mutedColor: "#b8d9c6",
    accentColor: "#f3c96c",
    secondaryAccent: "#ef4444",
    badgeBg: "rgba(243, 201, 108, 0.14)",
    swatch: ["#082315", "#dc2626", "#f3c96c"],
    isLight: false,
  },
  {
    id: "emerald-hearth",
    name: "Holly Pine & Hearth",
    tagline: "Rich evergreen velvet warmed by soft candlelit gold",
    bgGradient: "linear-gradient(145deg, #041b11 0%, #0c3823 55%, #082416 100%)",
    surfaceBg: "rgba(8, 38, 24, 0.92)",
    textColor: "#f5fbf8",
    mutedColor: "#b9dfd2",
    accentColor: "#ffdd76",
    secondaryAccent: "#4ade80",
    badgeBg: "rgba(74, 222, 128, 0.15)",
    swatch: ["#082d1c", "#ffdd76", "#22c55e"],
    isLight: false,
  },
  {
    id: "champagne-gala",
    name: "Crimson Velvet Gala",
    tagline: "Holiday berry crimson and sparkling celebratory gold",
    bgGradient: "linear-gradient(145deg, #24060c 0%, #470d18 55%, #2b0810 100%)",
    surfaceBg: "rgba(52, 10, 19, 0.92)",
    textColor: "#fdfbf7",
    mutedColor: "#f2c6ce",
    accentColor: "#ffd97d",
    secondaryAccent: "#fb7185",
    badgeBg: "rgba(239, 68, 68, 0.2)",
    swatch: ["#470d18", "#ffd97d", "#ef4444"],
    isLight: false,
  },
  {
    id: "ivory-atelier",
    name: "Snowfall Ivory & Red",
    tagline: "Luminous cotton stationery with evergreen ink and crimson trim",
    bgGradient: "linear-gradient(145deg, #fcfaf5 0%, #f3eee3 58%, #ece7db 100%)",
    surfaceBg: "rgba(255, 253, 248, 0.94)",
    textColor: "#092116",
    mutedColor: "#466153",
    accentColor: "#b91c1c",
    secondaryAccent: "#166534",
    badgeBg: "rgba(185, 28, 28, 0.12)",
    swatch: ["#fcfaf5", "#b91c1c", "#166534"],
    isLight: true,
  },
  {
    id: "rose-twilight",
    name: "Cranberry & Gold",
    tagline: "Romantic winter cranberry with warm gilded highlights",
    bgGradient: "linear-gradient(145deg, #21080f 0%, #3d0f1d 52%, #240a12 100%)",
    surfaceBg: "rgba(46, 12, 22, 0.9)",
    textColor: "#fdf7fa",
    mutedColor: "#ebc2cd",
    accentColor: "#f7c77e",
    secondaryAccent: "#fda4af",
    badgeBg: "rgba(247, 199, 126, 0.15)",
    swatch: ["#3d0f1d", "#f7c77e", "#f43f5e"],
    isLight: false,
  },
  {
    id: "royal-sapphire",
    name: "Yuletide Pine & Ruby",
    tagline: "Crisp evergreen forest with bright holly green and ruby accents",
    bgGradient: "linear-gradient(145deg, #062113 0%, #103b24 54%, #380b14 100%)",
    surfaceBg: "rgba(12, 44, 27, 0.9)",
    textColor: "#f4fbf6",
    mutedColor: "#b7dec8",
    accentColor: "#4ade80",
    secondaryAccent: "#f87171",
    badgeBg: "rgba(239, 68, 68, 0.18)",
    swatch: ["#0f3b24", "#dc2626", "#4ade80"],
    isLight: false,
  },
];

export interface MusicTrack {
  id: MusicTrackId;
  title: string;
  composerNote: string;
  occasionLabel: string;
  durationLabel: string;
  bpm: number;
  url: string | null;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: "starlight-hearth",
    title: "Starlight Hearth",
    composerNote: "Chamber strings, celesta & warm sleigh bells",
    occasionLabel: "Christmas 2026",
    durationLabel: "0:40",
    bpm: 96,
    url: "/manus-storage/public/dreams-music-christmas_449725b8.mp3",
  },
  {
    id: "midnight-champagne",
    title: "Midnight Champagne",
    composerNote: "Shimmering Rhodes, crystal bells & gala groove",
    occasionLabel: "New Year's 2027",
    durationLabel: "0:40",
    bpm: 118,
    url: "/manus-storage/public/dreams-music-newyear_d09c2a30.mp3",
  },
  {
    id: "golden-candles",
    title: "Golden Candles",
    composerNote: "Upbeat acoustic guitar, upright piano & glockenspiel",
    occasionLabel: "Birthdays",
    durationLabel: "0:40",
    bpm: 114,
    url: "/manus-storage/public/dreams-music-birthday_6a9b0f76.mp3",
  },
  {
    id: "forever-golden-hour",
    title: "Forever Golden Hour",
    composerNote: "Expressive grand piano, solo cello & harp",
    occasionLabel: "Anniversaries",
    durationLabel: "0:40",
    bpm: 76,
    url: "/manus-storage/public/dreams-music-anniversary_ccbca904.mp3",
  },
  {
    id: "moments-that-matter",
    title: "Moments That Matter",
    composerNote: "Inspiring piano, warm strings & bright celebration pulse",
    occasionLabel: "All Occasions",
    durationLabel: "0:40",
    bpm: 108,
    url: "/manus-storage/public/dreams-music-celebration_66f131e2.mp3",
  },
  {
    id: "none",
    title: "Silent Elegance",
    composerNote: "No background music",
    occasionLabel: "Any Occasion",
    durationLabel: "—",
    bpm: 0,
    url: null,
  },
];

export interface CardTemplate {
  id: string;
  occasionGroup: OccasionGroupId;
  occasion: OccasionId;
  format: CardFormatId;
  formatBadge: string;
  name: string;
  description: string;
  coverImage: string;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultRecipient: string;
  defaultSender: string;
  defaultMessage: string;
  defaultThemeId: ThemeId;
  defaultFontStyle: FontStyleId;
  defaultBorderStyle: BorderStyleId;
  defaultAmbientEffect: AmbientEffectId;
  defaultMusicTrackId: MusicTrackId;
  featuredInHero?: boolean;
  sampleCaption: string;
}

export const CARD_TEMPLATES: CardTemplate[] = [
  // ================= CHRISTMAS 2026 (3 formats) =================
  {
    id: "xmas-keepsake",
    occasionGroup: "christmas-2026",
    occasion: "christmas-2026",
    format: "two-sided-keepsake",
    formatBadge: "Two-Sided Keepsake Collage",
    name: "Hearthside Family Keepsake",
    description:
      "Front portrait cover that flips open to your heartfelt holiday letter and multi-photo family collage.",
    coverImage:
      "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-1.webp",
    defaultTitle: "Merry Christmas 2026",
    defaultSubtitle: "Peace, warmth & unforgettable memories",
    defaultRecipient: "Dear Friends & Family",
    defaultSender: "With love from our home to yours",
    defaultMessage:
      "Wishing you a Christmas filled with cozy gatherings, laughter around the tree, and quiet moments of gratitude. Thank you for being such a bright part of our year—may 2027 bring you health, joy, and new adventures.",
    defaultThemeId: "emerald-hearth",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "snowfall",
    defaultMusicTrackId: "starlight-hearth",
    featuredInHero: true,
    sampleCaption: "Gathered by the tree for Christmas 2026",
  },
  {
    id: "xmas-slideshow",
    occasionGroup: "christmas-2026",
    occasion: "christmas-2026",
    format: "cinematic-slideshow",
    formatBadge: "Cinematic Photo & Video Slideshow",
    name: "Alpine Twilight Cinema",
    description:
      "Full-screen auto-playing winter story pairing your photos and short video clips with gentle falling snow.",
    coverImage:
      "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-2.webp",
    defaultTitle: "Season's Greetings 2026",
    defaultSubtitle: "Our favorite moments from a remarkable year",
    defaultRecipient: "Everyone We Cherish",
    defaultSender: "Warmest Holiday Wishes",
    defaultMessage:
      "Press play and step inside our favorite memories of the season. From snowy mornings to candlelit dinners, we are grateful for every moment shared with you this year.",
    defaultThemeId: "cosmic-gold",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "luminous-cyan",
    defaultAmbientEffect: "snowfall",
    defaultMusicTrackId: "starlight-hearth",
    featuredInHero: false,
    sampleCaption: "Winter twilight magic under fresh snow",
  },
  {
    id: "xmas-goldfoil",
    occasionGroup: "christmas-2026",
    occasion: "christmas-2026",
    format: "luxury-gold-foil",
    formatBadge: "Luxury Gold Foil Portrait",
    name: "Obsidian & Cedar Foil Crest",
    description:
      "Refined executive and family stationery framed in champagne gold foil with crisp editorial typography.",
    coverImage:
      "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-3.webp",
    defaultTitle: "Joyous Holidays",
    defaultSubtitle: "Christmas 2026 · Limited Keepsake Edition",
    defaultRecipient: "Valued Friends & Partners",
    defaultSender: "With Sincere Appreciation",
    defaultMessage:
      "As the holiday season arrives, we pause to thank you for your friendship, trust, and partnership throughout the year. Wishing you and your loved ones a luminous Christmas and a prosperous year ahead.",
    defaultThemeId: "cosmic-gold",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "double-heirloom",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "starlight-hearth",
    featuredInHero: true,
    sampleCaption: "Evergreen & champagne gold holiday edition",
  },

  // ================= NEW YEAR'S 2027 (3 formats) =================
  {
    id: "ny-keepsake",
    occasionGroup: "new-years-2027",
    occasion: "new-years-2027",
    format: "two-sided-keepsake",
    formatBadge: "Two-Sided Keepsake Collage",
    name: "Midnight Terrace Countdown",
    description:
      "Celebrate the year ahead with a sleek two-sided rooftop toast card and curated highlights gallery.",
    coverImage:
      "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-4.webp",
    defaultTitle: "Happy New Year 2027",
    defaultSubtitle: "Here is to bold chapters & brilliant nights",
    defaultRecipient: "To Our Favorite People",
    defaultSender: "Cheers to 2027!",
    defaultMessage:
      "Raising a glass to everything we built together and every breakthrough waiting in 2027. May your new year overflow with clarity, courage, laughter, and unforgettable milestones.",
    defaultThemeId: "champagne-gala",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "midnight-champagne",
    featuredInHero: true,
    sampleCaption: "Clinking glasses as 2027 lights up the skyline",
  },
  {
    id: "ny-slideshow",
    occasionGroup: "new-years-2027",
    occasion: "new-years-2027",
    format: "cinematic-slideshow",
    formatBadge: "Cinematic Photo & Video Slideshow",
    name: "Harbor Fireworks Gala",
    description:
      "Widescreen celebratory reel designed for year-in-review photos, highlight clips, and upbeat lounge audio.",
    coverImage:
      "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-5.webp",
    defaultTitle: "Welcome 2027",
    defaultSubtitle: "A year-in-review celebration reel",
    defaultRecipient: "Friends, Family & Clients",
    defaultSender: "Looking Forward Together",
    defaultMessage:
      "What a journey it has been! Watch our favorite highlights unfold and step into 2027 knowing the best moments are still ahead.",
    defaultThemeId: "royal-sapphire",
    defaultFontStyle: "modern-sans",
    defaultBorderStyle: "luminous-cyan",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "midnight-champagne",
    featuredInHero: false,
    sampleCaption: "Golden fireworks over midnight waters",
  },
  {
    id: "ny-goldfoil",
    occasionGroup: "new-years-2027",
    occasion: "new-years-2027",
    format: "luxury-gold-foil",
    formatBadge: "Luxury Gold Foil Portrait",
    name: "Champagne Effervescence Crest",
    description:
      "Minimalist obsidian-marble portrait framed in double champagne borders for timeless client & family greetings.",
    coverImage:
      "/manus-storage/public/async-images/bT273RseX9n74Uf7ChmGQo/image-1.webp",
    defaultTitle: "Cheers to 2027",
    defaultSubtitle: "Wishing you brilliance in every season",
    defaultRecipient: "Dear Friend",
    defaultSender: "Warmest New Year Wishes",
    defaultMessage:
      "May 2027 reward your vision with abundance, peaceful mornings, and meaningful time with the people who matter most. Happy New Year!",
    defaultThemeId: "cosmic-gold",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "double-heirloom",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "midnight-champagne",
    featuredInHero: false,
    sampleCaption: "A champagne toast to new possibilities",
  },

  // ================= BIRTHDAYS (3 formats) =================
  {
    id: "bday-keepsake",
    occasionGroup: "birthday",
    occasion: "birthday",
    format: "two-sided-keepsake",
    formatBadge: "Two-Sided Keepsake Collage",
    name: "Golden Wish Keepsake",
    description:
      "Warm candid portrait cover paired with a flip-open personal tribute and favorite snapshot strip.",
    coverImage:
      "/manus-storage/public/async-images/bT273RseX9n74Uf7ChmGQo/image-2.webp",
    defaultTitle: "Happy Birthday!",
    defaultSubtitle: "Celebrating another radiant year of you",
    defaultRecipient: "To Someone Truly Special",
    defaultSender: "With all our love",
    defaultMessage:
      "Happy Birthday! Today is all about celebrating your kindness, energy, and the joy you bring to everyone around you. Make a huge wish—you deserve every good thing coming your way.",
    defaultThemeId: "ivory-atelier",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "confetti",
    defaultMusicTrackId: "golden-candles",
    featuredInHero: true,
    sampleCaption: "Make a golden birthday wish",
  },
  {
    id: "bday-slideshow",
    occasionGroup: "birthday",
    occasion: "birthday",
    format: "cinematic-slideshow",
    formatBadge: "Cinematic Photo & Video Slideshow",
    name: "Garden Lights Celebration",
    description:
      "Vibrant auto-playing photo and video tribute with celebratory confetti and acoustic indie-pop soundtrack.",
    coverImage:
      "/manus-storage/public/async-images/bT273RseX9n74Uf7ChmGQo/image-3.webp",
    defaultTitle: "Celebrate Today",
    defaultSubtitle: "Moments, laughter & milestone memories",
    defaultRecipient: "Birthday Star",
    defaultSender: "Your Biggest Fans",
    defaultMessage:
      "From unforgettable adventures to everyday laughs, we put together a few of our favorite memories to celebrate you today. Have the happiest birthday ever!",
    defaultThemeId: "emerald-hearth",
    defaultFontStyle: "modern-sans",
    defaultBorderStyle: "luminous-cyan",
    defaultAmbientEffect: "confetti",
    defaultMusicTrackId: "golden-candles",
    featuredInHero: false,
    sampleCaption: "Celebrating under warm evening lights",
  },
  {
    id: "bday-goldfoil",
    occasionGroup: "birthday",
    occasion: "birthday",
    format: "luxury-gold-foil",
    formatBadge: "Luxury Gold Foil Portrait",
    name: "Atelier Gold Leaf Portrait",
    description:
      "Gallery-grade minimalist birthday portrait accented with brushed brass borders and editorial serif poise.",
    coverImage:
      "/manus-storage/public/async-images/bT273RseX9n74Uf7ChmGQo/image-4.webp",
    defaultTitle: "A Milestone Year",
    defaultSubtitle: "Wishing you joy, elegance & adventure",
    defaultRecipient: "Dear Friend",
    defaultSender: "Warmest Birthday Wishes",
    defaultMessage:
      "Here is to another year of bold dreams, meaningful moments, and celebrations worth remembering. Wishing you a truly extraordinary birthday.",
    defaultThemeId: "cosmic-gold",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "double-heirloom",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "golden-candles",
    featuredInHero: false,
    sampleCaption: "Crafted for a milestone birthday",
  },

  // ================= ANNIVERSARIES (3 formats) =================
  {
    id: "anniv-keepsake",
    occasionGroup: "anniversary",
    occasion: "anniversary",
    format: "two-sided-keepsake",
    formatBadge: "Two-Sided Keepsake Collage",
    name: "Golden Hour Love Story",
    description:
      "Two-sided coastal romance keepsake capturing your favorite chapters together with tender neoclassical piano.",
    coverImage:
      "/manus-storage/public/async-images/bT273RseX9n74Uf7ChmGQo/image-5.webp",
    defaultTitle: "Happy Anniversary",
    defaultSubtitle: "Every chapter better than the last",
    defaultRecipient: "My Forever Partner",
    defaultSender: "Always Yours",
    defaultMessage:
      "Thank you for every shared sunrise, every quiet conversation, and every dream we have built side by side. Loving you remains my favorite adventure—happy anniversary.",
    defaultThemeId: "rose-twilight",
    defaultFontStyle: "classic-script",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "forever-golden-hour",
    featuredInHero: true,
    sampleCaption: "Golden hour memories by the sea",
  },
  {
    id: "anniv-slideshow",
    occasionGroup: "anniversary",
    occasion: "anniversary",
    format: "cinematic-slideshow",
    formatBadge: "Cinematic Photo & Video Slideshow",
    name: "Candlelit Terrace Cinema",
    description:
      "Full-screen romantic slideshow blending couple photos and video clips with soft bokeh and solo cello.",
    coverImage:
      "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-1.webp",
    defaultTitle: "Our Story in Motion",
    defaultSubtitle: "Celebrating love, laughter & years together",
    defaultRecipient: "To Us",
    defaultSender: "Forever Grateful",
    defaultMessage:
      "Reliving our favorite moments together reminds me how lucky I am to walk through life with you. Here is to many more candlelit evenings and adventures ahead.",
    defaultThemeId: "champagne-gala",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "forever-golden-hour",
    featuredInHero: false,
    sampleCaption: "An evening toast to our journey",
  },
  {
    id: "anniv-goldfoil",
    occasionGroup: "anniversary",
    occasion: "anniversary",
    format: "luxury-gold-foil",
    formatBadge: "Luxury Gold Foil Portrait",
    name: "Heirloom Roses & Gold Foil",
    description:
      "Museum-lit botanical stationery crafted for milestone wedding anniversaries and timeless keepsakes.",
    coverImage:
      "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-2.webp",
    defaultTitle: "Timeless Love",
    defaultSubtitle: "Celebrating an extraordinary milestone",
    defaultRecipient: "Dearest Couple",
    defaultSender: "With Warmest Congratulations",
    defaultMessage:
      "Your devotion and warmth inspire everyone fortunate enough to know you. Wishing you a joyful anniversary and countless radiant years ahead.",
    defaultThemeId: "ivory-atelier",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "double-heirloom",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "forever-golden-hour",
    featuredInHero: false,
    sampleCaption: "Heirloom ivory roses & brushed gold",
  },

  // ================= OTHER OCCASIONS (3 formats) =================
  {
    id: "other-thankyou",
    occasionGroup: "other-occasions",
    occasion: "thank-you",
    format: "two-sided-keepsake",
    formatBadge: "Two-Sided Keepsake Collage",
    name: "Wax-Seal Gratitude Keepsake",
    description:
      "Clean, heartfelt appreciation card tailored for Thank You notes, client gratitude, and Thinking of You.",
    coverImage:
      "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-3.webp",
    defaultTitle: "With Sincere Thanks",
    defaultSubtitle: "Your kindness made all the difference",
    defaultRecipient: "Dear Friend",
    defaultSender: "Truly Grateful",
    defaultMessage:
      "Thank you for going above and beyond with such thoughtfulness and generosity. We genuinely appreciate everything you have done and wanted to share a lasting note of gratitude.",
    defaultThemeId: "ivory-atelier",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "moments-that-matter",
    featuredInHero: true,
    sampleCaption: "A lasting note of appreciation",
  },
  {
    id: "other-graduation",
    occasionGroup: "other-occasions",
    occasion: "graduation",
    format: "cinematic-slideshow",
    formatBadge: "Cinematic Photo & Video Slideshow",
    name: "Milestone Triumph Slideshow",
    description:
      "Uplifting multimedia highlight reel built for Graduations, Promotions, and major Congratulations.",
    coverImage:
      "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-4.webp",
    defaultTitle: "Congratulations!",
    defaultSubtitle: "Celebrating hard work & brilliant horizons",
    defaultRecipient: "Graduate & Achiever",
    defaultSender: "So Proud of You",
    defaultMessage:
      "Every late night, bold step, and moment of perseverance led to today. Congratulations on this remarkable achievement—we cannot wait to cheer on everything you accomplish next!",
    defaultThemeId: "royal-sapphire",
    defaultFontStyle: "modern-sans",
    defaultBorderStyle: "luminous-cyan",
    defaultAmbientEffect: "confetti",
    defaultMusicTrackId: "moments-that-matter",
    featuredInHero: false,
    sampleCaption: "Celebrating a milestone triumph",
  },
  {
    id: "other-newbaby",
    occasionGroup: "other-occasions",
    occasion: "new-baby",
    format: "luxury-gold-foil",
    formatBadge: "Luxury Gold Foil Portrait",
    name: "Heirloom Welcome Portrait",
    description:
      "Serene, luminous keepsake portrait for New Baby welcomes, family announcements, and Thinking of You.",
    coverImage:
      "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-5.webp",
    defaultTitle: "Welcome, Little One",
    defaultSubtitle: "Celebrating the sweetest new beginning",
    defaultRecipient: "To the New Family",
    defaultSender: "With So Much Love",
    defaultMessage:
      "Welcome to the world! Wishing your growing family endless wonder, peaceful cuddles, and a lifetime of joy together.",
    defaultThemeId: "ivory-atelier",
    defaultFontStyle: "classic-script",
    defaultBorderStyle: "double-heirloom",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "forever-golden-hour",
    featuredInHero: false,
    sampleCaption: "A precious new beginning",
  },
];

export interface OccasionOption {
  id: OccasionId;
  label: string;
  group: OccasionGroupId;
  defaultHeadline: string;
  defaultSubtitle: string;
}

export const OCCASION_OPTIONS: OccasionOption[] = [
  {
    id: "christmas-2026",
    label: "Christmas 2026",
    group: "christmas-2026",
    defaultHeadline: "Merry Christmas 2026",
    defaultSubtitle: "Peace, warmth & unforgettable memories",
  },
  {
    id: "new-years-2027",
    label: "New Year's 2027",
    group: "new-years-2027",
    defaultHeadline: "Happy New Year 2027",
    defaultSubtitle: "Here is to bold chapters & brilliant nights",
  },
  {
    id: "birthday",
    label: "Birthday",
    group: "birthday",
    defaultHeadline: "Happy Birthday!",
    defaultSubtitle: "Celebrating another radiant year of you",
  },
  {
    id: "anniversary",
    label: "Anniversary",
    group: "anniversary",
    defaultHeadline: "Happy Anniversary",
    defaultSubtitle: "Every chapter better than the last",
  },
  {
    id: "thank-you",
    label: "Thank You",
    group: "other-occasions",
    defaultHeadline: "With Sincere Thanks",
    defaultSubtitle: "Your kindness made all the difference",
  },
  {
    id: "graduation",
    label: "Graduation",
    group: "other-occasions",
    defaultHeadline: "Congratulations, Graduate!",
    defaultSubtitle: "Celebrating dedication & bright horizons",
  },
  {
    id: "new-baby",
    label: "New Baby",
    group: "other-occasions",
    defaultHeadline: "Welcome, Little One",
    defaultSubtitle: "Celebrating the sweetest new beginning",
  },
  {
    id: "congratulations",
    label: "Congratulations",
    group: "other-occasions",
    defaultHeadline: "Congratulations!",
    defaultSubtitle: "Celebrating an unforgettable achievement",
  },
  {
    id: "thinking-of-you",
    label: "Thinking of You",
    group: "other-occasions",
    defaultHeadline: "Thinking of You",
    defaultSubtitle: "Sending warmth and light your way",
  },
];

export const OTHER_SUB_OCCASIONS: OccasionId[] = [
  "thank-you",
  "graduation",
  "new-baby",
  "congratulations",
  "thinking-of-you",
];

export const CARD_FORMATS: {
  id: CardFormatId;
  label: string;
  shortDesc: string;
}[] = [
  {
    id: "two-sided-keepsake",
    label: "Two-Sided Keepsake Collage",
    shortDesc: "Front cover flips cleanly to inside letter & gallery",
  },
  {
    id: "cinematic-slideshow",
    label: "Cinematic Photo & Video Slideshow",
    shortDesc: "Full-screen auto-playing motion reel with captions",
  },
  {
    id: "luxury-gold-foil",
    label: "Luxury Gold Foil Portrait",
    shortDesc: "Heirloom framed editorial stationery with foil trim",
  },
];

export const FONT_STYLES: { id: FontStyleId; label: string; cssFamily: string }[] = [
  {
    id: "editorial-serif",
    label: "Editorial Serif",
    cssFamily: "'Cormorant Garamond', Georgia, serif",
  },
  {
    id: "modern-sans",
    label: "Precision Sans",
    cssFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    id: "classic-script",
    label: "Heirloom Italic",
    cssFamily: "'Cormorant Garamond', Georgia, serif",
  },
];

export const BORDER_STYLES: { id: BorderStyleId; label: string }[] = [
  { id: "gold-foil", label: "Champagne Gold Foil" },
  { id: "luminous-cyan", label: "Festive Crimson Edge" },
  { id: "double-heirloom", label: "Double Heirloom Frame" },
  { id: "minimal-hairline", label: "Minimal Hairline" },
];

export const AMBIENT_EFFECTS: { id: AmbientEffectId; label: string }[] = [
  { id: "snowfall", label: "Winter Snowfall" },
  { id: "gold-sparkles", label: "Champagne Sparkles" },
  { id: "confetti", label: "Celebration Confetti" },
  { id: "soft-bokeh", label: "Soft Bokeh Glow" },
  { id: "none", label: "Clean (No Motion)" },
];

export const REP_ACCENT_THEMES: {
  id: RepAccentThemeId;
  label: string;
  primary: string;
  secondary: string;
}[] = [
  { id: "cyan-gold", label: "Crimson Red & Gold", primary: "#dc2626", secondary: "#ffdd76" },
  { id: "emerald-gold", label: "Holly Green & Gold", primary: "#22c55e", secondary: "#f3c96c" },
  { id: "royal-cyan", label: "Evergreen & Crimson", primary: "#16a34a", secondary: "#ef4444" },
  { id: "champagne", label: "Champagne Gold Luxe", primary: "#f3c96c", secondary: "#ffe7a3" },
];

export function getThemeById(themeId: string): CardTheme {
  return CARD_THEMES.find((t) => t.id === themeId) ?? CARD_THEMES[0];
}

export function getMusicTrackById(trackId: string): MusicTrack {
  return MUSIC_TRACKS.find((t) => t.id === trackId) ?? MUSIC_TRACKS[0];
}

export function getOccasionLabel(occasion: string): string {
  if (occasion === "christmas-2027") return "Christmas 2026";
  if (occasion === "new-years-2028") return "New Year's 2027";
  return OCCASION_OPTIONS.find((o) => o.id === occasion)?.label ?? occasion;
}

export function getFormatLabel(format: string): string {
  return CARD_FORMATS.find((f) => f.id === format)?.label ?? format;
}

export * from "./dreamsTemplates";
export * from "./customMusic";
