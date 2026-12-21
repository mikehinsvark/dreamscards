import type {
  AmbientEffectId,
  BorderStyleId,
  CardFormatId,
  FontStyleId,
  MusicTrackId,
  OccasionId,
  ThemeId,
} from "./catalog";

export interface WritingSuggestion {
  id: string;
  label: string;
  tone: "heartfelt" | "fun" | "family" | "professional";
  title: string;
  subtitle: string;
  message: string;
}

export type DreamsTemplateCategory =
  | "flagship"
  | "followup"
  | "leadership"
  | "client-care"
  | "appreciation";

export interface DreamsShareTemplate {
  id: string;
  name: string;
  shortLabel: string;
  badge: string;
  category: DreamsTemplateCategory;
  categoryLabel: string;
  description: string;
  sourceNote: string;
  occasion: OccasionId;
  cardFormat: CardFormatId;
  coverImage: string;
  sampleCaption: string;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultRecipient: string;
  defaultSender: string;
  /** Message body supporting {{EXPLORE_DREAMS_URL}} and {{LIFESTYLE_PLAN_URL}} tokens */
  messageTemplate: string;
  defaultThemeId: ThemeId;
  defaultFontStyle: FontStyleId;
  defaultBorderStyle: BorderStyleId;
  defaultAmbientEffect: AmbientEffectId;
  defaultMusicTrackId: MusicTrackId;
  isFlagship?: boolean;
}

export const DREAMS_TEMPLATE_ART = {
  waveOfOpportunity:
    "/manus-storage/public/async-images/l1cTLdG2bXcsr9rZBOTsZp/image-1.webp",
  powerBusinessPlan:
    "/manus-storage/public/async-images/l1cTLdG2bXcsr9rZBOTsZp/image-2.webp",
  eagleLeadership:
    "/manus-storage/public/async-images/l1cTLdG2bXcsr9rZBOTsZp/image-3.webp",
  newDayBeginnings:
    "/manus-storage/public/async-images/l1cTLdG2bXcsr9rZBOTsZp/image-4.webp",
  executiveNote:
    "/manus-storage/public/async-images/l1cTLdG2bXcsr9rZBOTsZp/image-5.webp",
  waxSealGratitude:
    "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-3.webp",
  heirloomRoses:
    "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-2.webp",
} as const;

export const DREAMS_TEMPLATE_CATEGORIES: {
  id: "all" | DreamsTemplateCategory;
  label: string;
}[] = [
  { id: "all", label: "All Templates" },
  { id: "flagship", label: "Flagship DREAMS" },
  { id: "followup", label: "Prospecting & Follow-Up" },
  { id: "leadership", label: "Team & Leadership" },
  { id: "client-care", label: "Client & Referral Care" },
  { id: "appreciation", label: "Appreciation & Milestones" },
];

/**
 * One-click writing suggestions tailored for every occasion in the 3-Step Card Studio.
 * Helps anyone write a warm, authentic greeting in a single tap without staring at a blank box.
 */
export const OCCASION_WRITING_SUGGESTIONS: Record<
  OccasionId,
  WritingSuggestion[]
> = {
  "christmas-2026": [
    {
      id: "xmas-heartfelt",
      label: "Warm & Heartfelt",
      tone: "heartfelt",
      title: "Merry Christmas 2026",
      subtitle: "Peace, warmth & unforgettable memories",
      message:
        "Wishing you a Christmas filled with cozy gatherings, laughter around the tree, and quiet moments of gratitude. Thank you for being such a bright part of our year—may 2027 bring you health, peace, and abundant joy.",
    },
    {
      id: "xmas-short",
      label: "Short & Sweet",
      tone: "family",
      title: "Joyous Christmas 2026",
      subtitle: "Sending love from our home to yours",
      message:
        "Merry Christmas! Hope your home is full of warmth, good food, and your favorite people this holiday season. Wishing you every blessing now and all through 2027.",
    },
    {
      id: "xmas-client",
      label: "Client & Partner",
      tone: "professional",
      title: "Season's Greetings 2026",
      subtitle: "Grateful for your trust & partnership",
      message:
        "As the holiday season arrives, I wanted to pause and sincerely thank you for your trust, friendship, and partnership this year. Wishing you and your family a joyful Christmas and an extraordinary 2027 ahead.",
    },
    {
      id: "xmas-fun",
      label: "Festive & Bright",
      tone: "fun",
      title: "Merry & Bright 2026",
      subtitle: "Warm mugs, glowing lights & big laughs",
      message:
        "May your cocoa stay hot, your calendar stay relaxed, and your Christmas sparkle from morning till night! So grateful for every laugh we shared this year—cheers to an even brighter 2027.",
    },
  ],
  "new-years-2027": [
    {
      id: "ny-bold",
      label: "Bold 2027 Vision",
      tone: "heartfelt",
      title: "Happy New Year 2027",
      subtitle: "Here is to bold chapters & bright horizons",
      message:
        "Raising a glass to everything you built in 2026 and every breakthrough waiting in 2027. May this new year reward your vision with clarity, freedom, great health, and unforgettable memories.",
    },
    {
      id: "ny-short",
      label: "Short & Celebratory",
      tone: "fun",
      title: "Cheers to 2027!",
      subtitle: "New year, fresh momentum, best days ahead",
      message:
        "Happy New Year! Wishing you 365 days of good news, big smiles, and time spent with the people who matter most. Let's make 2027 our best year yet!",
    },
    {
      id: "ny-client",
      label: "Business & Partners",
      tone: "professional",
      title: "Prosperous New Year 2027",
      subtitle: "Thank you for an incredible year together",
      message:
        "Thank you for being part of our journey this past year. As we step into 2027, we look forward to serving you, celebrating new wins together, and helping your biggest goals come to life.",
    },
    {
      id: "ny-family",
      label: "Friends & Family",
      tone: "family",
      title: "Welcome 2027",
      subtitle: "Grateful for another year side by side",
      message:
        "Looking back on our favorite moments together makes me so thankful to have you in my life. Wishing you a peaceful, joy-filled 2027 packed with new adventures and love.",
    },
  ],
  birthday: [
    {
      id: "bday-heartfelt",
      label: "Warm & Personal",
      tone: "heartfelt",
      title: "Happy Birthday!",
      subtitle: "Celebrating another radiant year of you",
      message:
        "Happy Birthday! Today is all about celebrating your kindness, energy, and the light you bring to everyone around you. Make a big wish—you deserve every wonderful thing coming your way this year.",
    },
    {
      id: "bday-fun",
      label: "Fun & Upbeat",
      tone: "fun",
      title: "Celebrate Today!",
      subtitle: "Cake, laughter & zero chores allowed",
      message:
        "Happy Birthday! Wishing you a day full of your favorite people, great surprises, and plenty of reasons to smile. Here is to another amazing lap around the sun!",
    },
    {
      id: "bday-milestone",
      label: "Milestone Tribute",
      tone: "family",
      title: "A Milestone Year",
      subtitle: "Honoring everything you are & all ahead",
      message:
        "What a joy it is to celebrate such a special birthday with you. Thank you for the memories, wisdom, and laughter you share so freely—may this next chapter be your richest and happiest yet.",
    },
    {
      id: "bday-business",
      label: "Client / Colleague",
      tone: "professional",
      title: "Warmest Birthday Wishes",
      subtitle: "Wishing you an extraordinary year ahead",
      message:
        "Wishing you a very Happy Birthday! It is a genuine pleasure knowing and working with you. May the year ahead bring continued success, great health, and wonderful moments with the people you love.",
    },
  ],
  anniversary: [
    {
      id: "anniv-couple",
      label: "Wedding Anniversary",
      tone: "heartfelt",
      title: "Happy Wedding Anniversary!",
      subtitle: "Love & laughter, today, tomorrow and forever",
      message:
        "Best wishes to you both on your wedding anniversary! Wishing you love and laughter—today, tomorrow, and forever. It is a joy to celebrate such a wonderful milestone with you.",
    },
    {
      id: "anniv-partner",
      label: "To My Partner",
      tone: "heartfelt",
      title: "Happy Anniversary",
      subtitle: "Every chapter better than the last",
      message:
        "Thank you for every shared sunrise, every quiet conversation, and every dream we have built side by side. Loving you remains my favorite adventure—happy anniversary.",
    },
    {
      id: "anniv-milestone",
      label: "Milestone Years",
      tone: "family",
      title: "Timeless Love",
      subtitle: "Celebrating an extraordinary journey together",
      message:
        "Your devotion, humor, and warmth inspire everyone fortunate enough to know you. Congratulations on another beautiful year together—wishing you countless radiant anniversaries ahead.",
    },
    {
      id: "anniv-business",
      label: "Work / Partner Milestone",
      tone: "professional",
      title: "Happy Anniversary!",
      subtitle: "Celebrating a meaningful partnership",
      message:
        "Congratulations on this special anniversary milestone! We sincerely appreciate your dedication, trust, and friendship, and we look forward to many more rewarding years together.",
    },
  ],
  "thank-you": [
    {
      id: "ty-gratitude",
      label: "Heartfelt Thanks",
      tone: "heartfelt",
      title: "With Sincere Thanks",
      subtitle: "Your kindness made all the difference",
      message:
        "Thank you for going above and beyond with such thoughtfulness and generosity. Your kindness truly brightened our day, and we wanted to send a lasting note of appreciation.",
    },
    {
      id: "ty-service",
      label: "Great Service",
      tone: "professional",
      title: "Thank You for Great Service",
      subtitle: "Your dedication did not go unnoticed",
      message:
        "Thank you! It is gratifying to meet someone dedicated to doing a great job. Your care and effort are sincerely appreciated—if I can ever serve you in any way, please don't hesitate to reach out.",
    },
    {
      id: "ty-referral",
      label: "Referral Thank You",
      tone: "professional",
      title: "Thanks for the Referral!",
      subtitle: "Your trust means the world to us",
      message:
        "Thank you for your kind referral. You may rest assured that anyone you refer to me will receive the highest degree of care and professional service possible. Oh, by the way—I am never too busy for your referrals!",
    },
    {
      id: "ty-call",
      label: "After a Call",
      tone: "professional",
      title: "A Simple Note to Say Thanks",
      subtitle: "Appreciate your time today",
      message:
        "Thank you for talking with me today. In today's busy world, time is precious, and you can rest assured that I will always respect the time you invest as we explore how to serve your needs.",
    },
  ],
  graduation: [
    {
      id: "grad-proud",
      label: "Proud Milestone",
      tone: "heartfelt",
      title: "Congratulations, Graduate!",
      subtitle: "Every late night & bold step paid off",
      message:
        "Every bit of determination, perseverance, and hard work led to this moment. We are so proud of everything you have achieved and cannot wait to cheer on your next big chapter!",
    },
    {
      id: "grad-future",
      label: "Bright Horizons",
      tone: "fun",
      title: "You Did It!",
      subtitle: "The future is wide open ahead of you",
      message:
        "Hats off to you, Graduate! Take a moment to soak in this incredible accomplishment—you earned it. Wishing you bold doors opening and exciting adventures ahead.",
    },
    {
      id: "grad-short",
      label: "Short & Uplifting",
      tone: "family",
      title: "So Proud of You!",
      subtitle: "Celebrating your graduation day",
      message:
        "Congratulations on your graduation! Wishing you confidence, joy, and extraordinary success as you step into everything waiting for you next.",
    },
  ],
  "new-baby": [
    {
      id: "baby-sweet",
      label: "Sweet Welcome",
      tone: "heartfelt",
      title: "Welcome, Little One",
      subtitle: "Celebrating the sweetest new beginning",
      message:
        "Welcome to the world, precious little one! Wishing your growing family endless wonder, peaceful cuddles, and a lifetime of laughter and love together.",
    },
    {
      id: "baby-family",
      label: "Joy for Parents",
      tone: "family",
      title: "Congratulations!",
      subtitle: "What a joyful new chapter for your home",
      message:
        "We are overjoyed to celebrate the arrival of your new baby! May your home be filled with tiny giggles, sweet memories, and every blessing in the years ahead.",
    },
    {
      id: "baby-short",
      label: "Short & Tender",
      tone: "heartfelt",
      title: "Hello, Sweet Baby",
      subtitle: "Sending so much love to your family",
      message:
        "Congratulations on your beautiful new arrival! Sending big hugs, warm wishes, and lots of love as you soak up these precious early days.",
    },
  ],
  congratulations: [
    {
      id: "congrats-team",
      label: "Leadership & Team Win",
      tone: "professional",
      title: "Congratulations!",
      subtitle: "Celebrating your momentum & leadership",
      message:
        "Congratulations on your incredible achievement and leadership! Watching your dedication pay off is inspiring—you deserve a great future and we are excited to celebrate many more wins together.",
    },
    {
      id: "congrats-big",
      label: "Big Achievement",
      tone: "heartfelt",
      title: "Well Earned!",
      subtitle: "So thrilled to celebrate this milestone",
      message:
        "Huge congratulations on this remarkable accomplishment! You put in the heart and effort to make it happen, and it is a joy to celebrate this exciting moment with you.",
    },
    {
      id: "congrats-short",
      label: "Short & Upbeat",
      tone: "fun",
      title: "Way to Go!",
      subtitle: "Raising a toast to your big win",
      message:
        "Congratulations! Couldn't be happier for you—enjoy every second of celebrating this milestone. Here is to even bigger wins ahead!",
    },
  ],
  "thinking-of-you": [
    {
      id: "think-warm",
      label: "Just Checking In",
      tone: "heartfelt",
      title: "Thinking of You",
      subtitle: "Sending warmth and light your way",
      message:
        "Just wanted to drop a quick note to let you know you crossed my mind today. Hope life is treating you gently and bringing plenty of reasons to smile—let's catch up soon!",
    },
    {
      id: "think-encourage",
      label: "Encouragement",
      tone: "family",
      title: "In Your Corner",
      subtitle: "Wishing you strength, peace & brighter days",
      message:
        "Sending a warm reminder that you are appreciated and cheered for more than you know. Wishing you peaceful days, renewed energy, and good news right around the corner.",
    },
    {
      id: "think-short",
      label: "Short & Friendly",
      tone: "fun",
      title: "Hello, Friend!",
      subtitle: "A little brightness for your week",
      message:
        "No special occasion needed—just wanted to say hello and let you know how grateful I am to have you in my corner. Wishing you a wonderful week ahead!",
    },
  ],
};

/**
 * 11 Updated DREAMS Business Resources Shareable Card Templates
 * (Includes "The Wave of Opportunity" built from the 19-page DREAMS Partner Advantage PDF,
 *  the redone "POWER · 2027 DREAMS Business Plan" around renewalsforlifestyle.com/<CODE>,
 *  and all 9 updated SendOutCards follow-up, leadership, client care & milestone cards.)
 */
export const DREAMS_SHARE_TEMPLATES: DreamsShareTemplate[] = [
  // ================= FLAGSHIP DREAMS TEMPLATES =================
  {
    id: "wave-of-opportunity",
    name: "The Wave of Opportunity",
    shortLabel: "Wave of Opportunity",
    badge: "Flagship · All DREAMS PDF Highlights",
    category: "flagship",
    categoryLabel: "Flagship DREAMS",
    description:
      "Complete DREAMS Partner Advantage showcase covering all 6 pillars from the PDF: 7,500+ agents, $800K+ platform, recurring renewals, TruMark Health, DREAMS Tax, 220 Sandler solutions, DREAMS Score AI, training & legacy.",
    sourceNote: "Built from DREAMS Partner Advantage (19-Page National Overview PDF)",
    occasion: "congratulations",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.waveOfOpportunity,
    sampleCaption: "The DREAMS Partner Advantage — One Connected Ecosystem",
    defaultTitle: "The Wave of Opportunity",
    defaultSubtitle: "The DREAMS Partner Advantage · One Connected Ecosystem",
    defaultRecipient: "Dear Partner",
    defaultSender: "Your DREAMS Partner",
    messageTemplate: `There is a rare wave of opportunity building right now—and I wanted to share the highlights of the DREAMS Partner Advantage with you personally.

THE BIG PICTURE: More than products and more than commissions—an entire business-building ecosystem backed by 7,500+ agents in the network, $800K+ in platform investment, 220 Sandler partner solutions, and 4 years of building and refining one connected platform.

01 · INCOME PHILOSOPHY & RENEWALS: Build an asset, not just linear sales. When work stops, what keeps paying? Multiple earning pathways work together—including $18 PEPM vested Agency Partner and $30 PEPM six-generation structures (per written agreement), direct compensation through Anchor 125 on eligible Quantum 125 & Group Health business, plus Group IUL and life insurance via approved IMOs (ETHOS, Vantage & TruSolutions).

02 · HEALTH, TAX & B2B PORTFOLIO: One relationship opens multiple doors—TruMark Health (Quantum 125, Connected Care, LIFE X, CRC), DREAMS Tax Solutions (R&D Tax Credits, FICA Tip Credits, Tariff Refunds, Bank Breezy financing), 220 Sandler Partners technology solutions, and AI optimization & data licensing.

03 · DISCOVERY, NOT A PITCH: Lead narrow, discover broadly, and refer to experts. The complimentary 15-minute DREAMS Score AI assessment uncovers hidden profit, tax savings, and growth potential—then our specialists handle the heavy lifting.

04 · INFRASTRUCTURE & TRAINING: You never build alone—25 replicated websites, 40+ business websites, 25+ product & 25+ training videos, DREAMS Business Cloud CRM+++, AI Genies & Gold Mine playbooks, 12 weekly live Zoom trainings, weekly AI Leverage Lab, and a 21-Day Fast Start.

05 · LEADERSHIP & LEGACY: Built on honesty, integrity, loyalty, friendship, and legacy thinking—"Who is your beneficiary?" Don't just add another product—build the entire ecosystem.

Take 20 minutes to explore your DREAMS opportunity:
{{EXPLORE_DREAMS_URL}}
{{LIFESTYLE_PLAN_URL}}

(Organization-reported highlights; compensation, vesting, and eligibility are governed by written agreements.)`,
    defaultThemeId: "emerald-hearth",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "moments-that-matter",
    isFlagship: true,
  },
  {
    id: "power-business-plan",
    name: "POWER · 2027 DREAMS Business Plan",
    shortLabel: "POWER · 2027 Plan",
    badge: "Flagship · New 2027 Business Plan",
    category: "flagship",
    categoryLabel: "Flagship DREAMS",
    description:
      "Redone from the iconic POWER jet leadership card around renewalsforlifestyle.com — uniting team momentum with the 3 new 2027 DREAMS Business Plan priorities (Name the Number, Choose a Result, Protect the Time & Lead by Example).",
    sourceNote: "Redone from POWER card around renewalsforlifestyle.com 2027 Plan",
    occasion: "congratulations",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.powerBusinessPlan,
    sampleCaption: "Build the Income. Live the Dream. — 2027 DREAMS Plan",
    defaultTitle: "POWER · 2027 DREAMS Plan",
    defaultSubtitle: "Build the Income. Live the Dream.",
    defaultRecipient: "Dear Teammate",
    defaultSender: "Your DREAMS Leadership Partner",
    messageTemplate: `I feel the strengths we have as a team and the DREAMS systems we are using and improving on will pay off big time this year.

If we commit to the right habits and stay focused on our 2027 DREAMS Business Plan, we will emerge as the team people want to be associated with. We will respect our families, teammates, business partners, friends, and clients—and out-earn linear models by building real recurring renewals together.

We will have more fun as we live our dream lives, protect our free Fridays, take great care of our families, enjoy unforgettable gatherings, and travel the world in style. Now is your time to take massive action!

OUR 3 PRIORITIES FOR THE NEW 2027 DREAMS PLAN:

01 · NAME THE NUMBER (By December): Open your Live Income Dashboard at {{LIFESTYLE_PLAN_URL}} and compare today's monthly renewals with your 2027 target. Keep one-time linear commissions separate and run the Stop-Selling Test—when work stops, what keeps paying?

02 · CHOOSE A RESULT (Next 12 Weeks): Decide how many business owners you want to help with a complimentary 15-minute DREAMS Score Analysis—turning one relationship into multiple recurring income streams across employee benefits, tax savings, technology, and financial services.

03 · PROTECT THE TIME & LEAD BY EXAMPLE (This Week): Book your first business owner conversation, your follow-up block, and the personal time you are working for. Lead by example:
• Today — Make the first invitation yourself and show a new partner how to ask a great question.
• 48 Hours — Follow through after every introduction and put the next step on the calendar.
• 72 Hours — Give every new partner a fast start and help schedule their first conversation.
• Weekly — Recognize progress, celebrate one win, and agree on one improvement for next week.

"Think big and keep it simple."

Run your numbers & map your 2027 freedom plan here:
{{LIFESTYLE_PLAN_URL}}`,
    defaultThemeId: "champagne-gala",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "moments-that-matter",
    isFlagship: true,
  },

  // ================= PROSPECTING & FOLLOW-UP =================
  {
    id: "after-phone-call",
    name: "After a Phone Call",
    shortLabel: "After a Phone Call",
    badge: "Prospecting Follow-Up",
    category: "followup",
    categoryLabel: "Prospecting & Follow-Up",
    description:
      "Warm, respectful post-call note honoring their precious time and sharing your replicated Explore Dreams link.",
    sourceNote: "Updated for DREAMS from SendOutCards 'After a Phone Call'",
    occasion: "thank-you",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.executiveNote,
    sampleCaption: "A simple note to say thank you for our call",
    defaultTitle: "A Simple Note to Say Thanks",
    defaultSubtitle: "Thank you for talking with me today",
    defaultRecipient: "Dear Friend",
    defaultSender: "Your DREAMS Partner",
    messageTemplate: `Thank you for talking with me today.

In today's business world, time is precious. You can rest assured that I will always be respectful of the time you invest as we discuss how DREAMS Business Resources can serve your needs and bring real value to your business.

Whenever you'd like to explore more at your own pace, your personal DREAMS link is right here:
{{EXPLORE_DREAMS_URL}}`,
    defaultThemeId: "ivory-atelier",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "double-heirloom",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "moments-that-matter",
  },
  {
    id: "after-watching-video",
    name: "After Watching the DREAMS Overview",
    shortLabel: "After Watching Video",
    badge: "Video Follow-Up",
    category: "followup",
    categoryLabel: "Prospecting & Follow-Up",
    description:
      "New Day, New Beginnings follow-up after a prospect watches the DREAMS overview video and partner tour.",
    sourceNote: "Updated for DREAMS from SendOutCards 'After They Watch Video'",
    occasion: "thank-you",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.newDayBeginnings,
    sampleCaption: "New Day, New Beginnings — DREAMS Business Resources",
    defaultTitle: "New Day, New Beginnings",
    defaultSubtitle: "Thank you for watching the DREAMS overview",
    defaultRecipient: "Dear Friend",
    defaultSender: "Your DREAMS Partner",
    messageTemplate: `Thank you for taking the time to view our DREAMS Business Resources intro video and partner overview.

We would be honored to serve your needs now and into the future. We believe that quality, blended with excellent service and lasting recurring value, is the foundation for a successful business.

Revisit your personal DREAMS overview anytime:
{{EXPLORE_DREAMS_URL}}`,
    defaultThemeId: "emerald-hearth",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "moments-that-matter",
  },

  // ================= TEAM & LEADERSHIP =================
  {
    id: "eagle-team-congrats",
    name: "Always an Eagle · Team Milestone",
    shortLabel: "Always an Eagle",
    badge: "Leadership Celebration",
    category: "leadership",
    categoryLabel: "Team & Leadership",
    description:
      "Celebratory leadership card honoring DREAMS teammates and partners reaching a new team milestone together.",
    sourceNote: "Updated for DREAMS from SendOutCards 'CEO Run / Always an Eagle'",
    occasion: "congratulations",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.eagleLeadership,
    sampleCaption: "Always an Eagle — Celebrating DREAMS Leadership",
    defaultTitle: "Always an Eagle",
    defaultSubtitle: "Celebrating your leadership & team momentum",
    defaultRecipient: "Dear Partner",
    defaultSender: "Your Friends & DREAMS Partners",
    messageTemplate: `We just wanted to send a card to congratulate you on your success and dedication in building a winning DREAMS team.

We truly appreciate all the teammates and friends we are blessed to work alongside, and we see the incredible recurring futures we are creating together. We look forward to celebrating many more milestones and accomplishments with you this year.

You deserve a great future—and we will have a lot of fun building it together!`,
    defaultThemeId: "cosmic-gold",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "moments-that-matter",
  },
  {
    id: "partner-video-followup",
    name: "Partner Recruiting Follow-Up",
    shortLabel: "Partner Follow-Up",
    badge: "Partner Recruiting",
    category: "leadership",
    categoryLabel: "Team & Leadership",
    description:
      "Crisp, friendly follow-up after talking with a prospective partner who just watched the DREAMS overview videos.",
    sourceNote: "Updated for DREAMS from SendOutCards 'Recruiting Thank You After Videos'",
    occasion: "thank-you",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.newDayBeginnings,
    sampleCaption: "Looking forward to serving your business in the future",
    defaultTitle: "Great Talking With You",
    defaultSubtitle: "Looking forward to serving your business ahead",
    defaultRecipient: "Dear Partner",
    defaultSender: "Your DREAMS Partner",
    messageTemplate: `It was a genuine pleasure talking to you after you watched the DREAMS overview videos.

I am excited about what is ahead and look forward to serving your business and helping you build recurring renewal income in the future.

Explore the 2027 DREAMS Income Dashboard anytime:
{{LIFESTYLE_PLAN_URL}}`,
    defaultThemeId: "emerald-hearth",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "moments-that-matter",
  },

  // ================= CLIENT & REFERRAL CARE =================
  {
    id: "strategy-review-thankyou",
    name: "Business Strategy & DREAMS Score Thank You",
    shortLabel: "Strategy Review Thanks",
    badge: "Appointment Follow-Up",
    category: "client-care",
    categoryLabel: "Client & Referral Care",
    description:
      "Executive thank-you sent right after an online DREAMS Business Strategy & DREAMS Score review appointment.",
    sourceNote: "Updated for DREAMS from SendOutCards 'Tier 3 FNA Thank You'",
    occasion: "thank-you",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.executiveNote,
    sampleCaption: "We Appreciate Your Business — DREAMS Business Resources",
    defaultTitle: "We Appreciate Your Business",
    defaultSubtitle: "Thank you for our DREAMS Strategy Review",
    defaultRecipient: "Dear Friend",
    defaultSender: "Your DREAMS Partner",
    messageTemplate: `Thanks again for your time and attention during our online DREAMS Business Strategy & DREAMS Score review appointment.

It is always a pleasure to meet forward-thinking folks like yourself who are interested in getting ahead, uncovering new business savings, and building lasting momentum.

I look forward to helping you achieve your dreams and goals.`,
    defaultThemeId: "cosmic-gold",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "double-heirloom",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "moments-that-matter",
  },
  {
    id: "new-client-partner-welcome",
    name: "New Client & Partner Thank You",
    shortLabel: "New Client Welcome",
    badge: "Welcome & Referrals",
    category: "client-care",
    categoryLabel: "Client & Referral Care",
    description:
      "Heartfelt welcome card thanking a new client or DREAMS partner for their confidence—with a natural referral P.S.",
    sourceNote: "Updated for DREAMS from SendOutCards 'Tier 5 Sale Thank You'",
    occasion: "thank-you",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.waxSealGratitude,
    sampleCaption: "Thank you for your business and confidence",
    defaultTitle: "Thank You for Your Trust",
    defaultSubtitle: "Welcome to DREAMS Business Resources",
    defaultRecipient: "Dear Partner",
    defaultSender: "Warm Regards, Your DREAMS Partner",
    messageTemplate: `I just wanted to thank you for your business and the confidence you have placed in us to help you achieve your goals.

It was a pleasure meeting you online and learning about your dreams & goals. We look forward to serving you and building a long, enduring business relationship together.

P.S. I am never too busy for your referrals!`,
    defaultThemeId: "ivory-atelier",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "moments-that-matter",
  },
  {
    id: "referral-thank-you",
    name: "Referral Thank You",
    shortLabel: "Referral Thank You",
    badge: "Referral Care",
    category: "client-care",
    categoryLabel: "Client & Referral Care",
    description:
      "Classic high-trust thank-you reassuring referrers that anyone they send receives premier DREAMS care.",
    sourceNote: "Updated for DREAMS from SendOutCards 'Referral Thank You'",
    occasion: "thank-you",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.waxSealGratitude,
    sampleCaption: "Thanks for the referral — always honored to serve",
    defaultTitle: "Thanks for the Referral!",
    defaultSubtitle: "Your trust means everything to us",
    defaultRecipient: "Dear Friend",
    defaultSender: "Sincerely, Your DREAMS Partner",
    messageTemplate: `Thank you for your kind referral. You may rest assured that anyone you refer to me and our DREAMS Business Resources team will receive the highest degree of professional service possible.

Oh, by the way—I am never too busy for your referrals!`,
    defaultThemeId: "champagne-gala",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "moments-that-matter",
  },

  // ================= APPRECIATION & MILESTONES =================
  {
    id: "great-service",
    name: "Great Service Appreciation",
    shortLabel: "Great Service",
    badge: "Everyday Gratitude",
    category: "appreciation",
    categoryLabel: "Appreciation & Milestones",
    description:
      "Stand-out card to brighten the day of any business owner, staff member, or professional who gave awesome service.",
    sourceNote: "Updated for DREAMS from SendOutCards 'Great Service'",
    occasion: "thank-you",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.executiveNote,
    sampleCaption: "Your dedication and great service are appreciated",
    defaultTitle: "Thank You!",
    defaultSubtitle: "Great service deserves to be celebrated",
    defaultRecipient: "Dear Friend",
    defaultSender: "Sincerely, Your DREAMS Partner",
    messageTemplate: `Thank you. It is gratifying to meet someone dedicated to doing a good job. Your efforts are sincerely appreciated.

If DREAMS Business Resources or I can serve you in any way, please don't hesitate to call.`,
    defaultThemeId: "ivory-atelier",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "gold-foil",
    defaultAmbientEffect: "soft-bokeh",
    defaultMusicTrackId: "moments-that-matter",
  },
  {
    id: "wedding-anniversary",
    name: "Wedding Anniversary Keepsake",
    shortLabel: "Wedding Anniversary",
    badge: "Personal Milestone",
    category: "appreciation",
    categoryLabel: "Appreciation & Milestones",
    description:
      "Warm, memorable wedding anniversary card for clients, friends, and teammates—updated cleanly for DREAMS.",
    sourceNote: "Updated for DREAMS from SendOutCards 'Wedding Anniversary Card'",
    occasion: "anniversary",
    cardFormat: "two-sided-keepsake",
    coverImage: DREAMS_TEMPLATE_ART.heirloomRoses,
    sampleCaption: "Wishing you love and laughter, today, tomorrow and forever",
    defaultTitle: "Happy Wedding Anniversary!",
    defaultSubtitle: "Wishing you love & laughter, today, tomorrow and forever",
    defaultRecipient: "Dearest Couple",
    defaultSender: "Warm Regards, Your DREAMS Partner",
    messageTemplate: `Best wishes to you both on your wedding anniversary!

Wishing you love and laughter—today, tomorrow, and forever.`,
    defaultThemeId: "ivory-atelier",
    defaultFontStyle: "editorial-serif",
    defaultBorderStyle: "double-heirloom",
    defaultAmbientEffect: "gold-sparkles",
    defaultMusicTrackId: "forever-golden-hour",
  },
];

export function getDreamsShareTemplateById(
  id?: string | null,
): DreamsShareTemplate | null {
  if (!id) return null;
  const normalized = id.trim().toLowerCase();
  return DREAMS_SHARE_TEMPLATES.find((t) => t.id === normalized) ?? null;
}

/**
 * Build a rep's replicated RenewalsForLifestyle.com 2027 Business Plan URL.
 */
export function buildRenewalsForLifestyleUrl(repCode?: string | null): string {
  const clean = repCode?.trim().toUpperCase();
  return clean
    ? `https://renewalsforlifestyle.com/${encodeURIComponent(clean)}/`
    : "https://renewalsforlifestyle.com/";
}

/**
 * Render a DREAMS template's message with dynamic replicated Explore Dreams
 * (`renewalsforlife.info/?refid=<CODE>`) and Business Plan (`renewalsforlifestyle.com/<CODE>/`) URLs.
 */
export function renderDreamsTemplateMessage(
  template: DreamsShareTemplate,
  repCode?: string | null,
): string {
  const clean = repCode?.trim().toUpperCase();
  const exploreUrl = clean
    ? `https://renewalsforlife.info/?refid=${encodeURIComponent(clean)}`
    : "https://renewalsforlife.info/";
  const lifestyleUrl = buildRenewalsForLifestyleUrl(clean);

  return template.messageTemplate
    .replaceAll("{{EXPLORE_DREAMS_URL}}", exploreUrl)
    .replaceAll("{{LIFESTYLE_PLAN_URL}}", lifestyleUrl);
}

/**
 * Build a shareable template link (e.g. `/AA0233?template=wave-of-opportunity#builder`)
 * so any DREAMS teammate can click and immediately personalize + send that template.
 */
export function buildTemplateSharePath(
  templateId: string,
  repCode?: string | null,
): string {
  const clean = repCode?.trim().toUpperCase();
  const query = `?template=${encodeURIComponent(templateId)}`;
  return clean ? `/${encodeURIComponent(clean)}${query}#builder` : `/${query}#builder`;
}
