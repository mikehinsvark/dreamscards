import React, { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import QRCode from "qrcode";
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Repeat2,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  buildCardSharePath,
  buildRenewalsForLifeUrl,
  buildRepReplicatedPath,
  FEATURED_DEMO_REP_CODE,
  getOccasionLabel,
  normalizeRepHubGateCode,
} from "@shared/catalog";
import { trpc } from "@/lib/trpc";
import { buildPublicSiteUrl, CANONICAL_PUBLIC_ORIGIN } from "@/lib/runtimeUrls";
import { SiteHeader } from "@/components/SiteHeader";
import { RepHubGateModal } from "@/components/RepHubGateModal";
import { DreamsTemplateLibrary } from "@/components/DreamsTemplateLibrary";
import { GlowCard } from "@/components/GlowCard";
import { useTheme } from "@/contexts/ThemeContext";
import { useRepHubGate } from "@/contexts/RepHubGateContext";
import { cn } from "@/lib/utils";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function RepHub() {
  const { theme } = useTheme();
  const { unlockedCode, openGate, unlockWithCode } = useRepHubGate();
  const isLight = theme === "light";

  const activeCode = unlockedCode ?? FEATURED_DEMO_REP_CODE;
  const isUnlocked = Boolean(unlockedCode);

  const [formRepCode, setFormRepCode] = useState(activeCode);
  const [formName, setFormName] = useState("");
  const [formTagline, setFormTagline] = useState("");
  const [formContactUrl, setFormContactUrl] = useState("");
  const [formContactEmail, setFormContactEmail] = useState("");
  const [formSheetUrl, setFormSheetUrl] = useState("");
  const [formSheetWebhookUrl, setFormSheetWebhookUrl] = useState("");
  const [showSheetSettings, setShowSheetSettings] = useState(false);

  const [copiedPath, setCopiedPath] = useState(false);
  const [copiedQuery, setCopiedQuery] = useState(false);
  const [copiedExplore, setCopiedExplore] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [sharingFilter, setSharingFilter] = useState("");
  const [onlyViralChain, setOnlyViralChain] = useState(false);
  const [qrUrl, setQrUrl] = useState<string | null>(null);

  const utils = trpc.useUtils();

  const dashboardQuery = trpc.reps.getProfile.useQuery(
    { repCode: activeCode },
    { enabled: isUnlocked },
  );

  const sheetStatusQuery = trpc.reps.getSheetStatus.useQuery(
    { repCode: activeCode },
    { enabled: isUnlocked },
  );

  const upsertMutation = trpc.reps.upsertProfile.useMutation({
    onSuccess: (res) => {
      const savedCode = res.rep?.repCode ?? activeCode;
      if (normalizeRepHubGateCode(savedCode)) {
        unlockWithCode(savedCode);
      }
      void utils.reps.getProfile.invalidate({ repCode: savedCode });
      void utils.reps.listDirectory.invalidate();
      void utils.reps.getSheetStatus.invalidate({ repCode: savedCode });
      toast.success(`Rep profile ${savedCode} saved! Your replicated link is live.`);
    },
    onError: (err) => {
      toast.error(err.message || "Could not save rep profile.");
    },
  });

  const syncSheetMutation = trpc.reps.syncToGoogleSheet.useMutation({
    onSuccess: (res) => {
      void utils.reps.getProfile.invalidate({ repCode: activeCode });
      if (res.ok) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    },
    onError: (err) => {
      toast.error(err.message || "Could not sync to Google Drive spreadsheet.");
    },
  });

  // Populate editor form when active rep data arrives
  useEffect(() => {
    const data = dashboardQuery.data;
    if (!data) return;
    setFormRepCode(data.repCode);
    if (data.rep) {
      setFormName(data.rep.name);
      setFormTagline(data.rep.tagline ?? "");
      setFormContactUrl(data.rep.contactUrl ?? "");
      setFormContactEmail(data.rep.contactEmail ?? "");
      setFormSheetUrl(data.rep.googleSheetUrl ?? "");
      setFormSheetWebhookUrl(data.rep.googleSheetWebhookUrl ?? "");
    } else {
      setFormName("");
      setFormTagline("");
      setFormContactUrl("");
      setFormContactEmail("");
      setFormSheetUrl("");
      setFormSheetWebhookUrl("");
    }
  }, [dashboardQuery.data]);

  const replicatedPath = useMemo(
    () => buildRepReplicatedPath(activeCode),
    [activeCode],
  );

  const fullReplicatedUrl = useMemo(
    () => buildPublicSiteUrl(replicatedPath),
    [replicatedPath],
  );

  const fullQueryUrl = useMemo(
    () => buildPublicSiteUrl(`/?rep=${activeCode}`),
    [activeCode],
  );

  // Authentic Dreams ecosystem URLs auto-replicated for this rep's code
  const renewalsForLifeUrl = buildRenewalsForLifeUrl(activeCode);
  const aiLeverageLabUrl = "https://aileveragelab.pro/";
  const renewalsForLifestyleRepUrl = `https://renewalsforlifestyle.com/${encodeURIComponent(activeCode)}/`;
  const renewalsForLifestyleMainUrl = "https://renewalsforlifestyle.com";

  useEffect(() => {
    QRCode.toDataURL(fullReplicatedUrl, {
      width: 200,
      margin: 2,
      color: { dark: "#04120c", light: "#ffffff" },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(null));
  }, [fullReplicatedUrl]);

  const analytics = dashboardQuery.data?.analytics;

  const filteredSharers = useMemo(() => {
    const cards = analytics?.recentCards ?? [];
    const q = sharingFilter.trim().toLowerCase();
    return cards.filter((card) => {
      if (onlyViralChain && (card.viralGeneration ?? 1) < 2) return false;
      if (!q) return true;
      return (
        card.senderName.toLowerCase().includes(q) ||
        card.recipientName.toLowerCase().includes(q) ||
        card.title.toLowerCase().includes(q) ||
        (card.senderEmail ?? "").toLowerCase().includes(q) ||
        (card.senderPhone ?? "").toLowerCase().includes(q) ||
        getOccasionLabel(card.occasion).toLowerCase().includes(q)
      );
    });
  }, [analytics?.recentCards, sharingFilter, onlyViralChain]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeRepHubGateCode(formRepCode);
    if (!normalized) {
      toast.error("Rep ID must be AA followed by 4 digits (e.g. AA0000 or AA0233).");
      return;
    }
    if (!formName.trim()) {
      toast.error("Please enter your Rep or Partner display name.");
      return;
    }
    upsertMutation.mutate({
      repCode: normalized,
      name: formName.trim(),
      tagline: formTagline.trim() || null,
      contactUrl: formContactUrl.trim() || null,
      contactEmail: formContactEmail.trim() || null,
      accentTheme: "cyan-gold",
      googleSheetUrl: formSheetUrl.trim() || null,
      googleSheetWebhookUrl: formSheetWebhookUrl.trim() || null,
    });
  };

  const handleSaveSheetSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const existingRep = dashboardQuery.data?.rep;
    upsertMutation.mutate({
      repCode: activeCode,
      name: (formName.trim() || existingRep?.name || `Dreams Partner ${activeCode}`).trim(),
      tagline: formTagline.trim() || existingRep?.tagline || null,
      contactUrl: formContactUrl.trim() || existingRep?.contactUrl || null,
      contactEmail: formContactEmail.trim() || existingRep?.contactEmail || null,
      accentTheme: "cyan-gold",
      googleSheetUrl: formSheetUrl.trim() || null,
      googleSheetWebhookUrl: formSheetWebhookUrl.trim() || null,
    });
  };

  const handleSyncToGoogleSheet = () => {
    syncSheetMutation.mutate({
      repCode: activeCode,
      origin: CANONICAL_PUBLIC_ORIGIN,
    });
  };

  const handleCopyAppsScript = async () => {
    const snippet = sheetStatusQuery.data?.appsScriptSnippet;
    if (!snippet) return;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2000);
      toast.success("Copied Google Apps Script snippet!");
    } catch {
      toast.error("Could not copy script.");
    }
  };

  const copyText = async (text: string, kind: "path" | "query" | "explore") => {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === "path") {
        setCopiedPath(true);
        window.setTimeout(() => setCopiedPath(false), 2000);
      } else if (kind === "query") {
        setCopiedQuery(true);
        window.setTimeout(() => setCopiedQuery(false), 2000);
      } else {
        setCopiedExplore(true);
        window.setTimeout(() => setCopiedExplore(false), 2000);
      }
      toast.success("Replicated link copied!");
    } catch {
      toast.error("Could not copy automatically.");
    }
  };

  const handleExportSharingCsv = () => {
    if (filteredSharers.length === 0) {
      toast.error("No card creator rows to export yet.");
      return;
    }
    const headers = [
      "Rep Code",
      "Creator Name",
      "Creator Email",
      "Creator Phone",
      "Recipient",
      "Occasion",
      "Card Title",
      "Viral Generation",
      "Source Card Slug",
      "Card Views",
      "Viral Clicks",
      "Card URL",
      "Created At",
    ];
    const origin = CANONICAL_PUBLIC_ORIGIN;
    const rows = filteredSharers.map((card) => [
      activeCode,
      card.senderName,
      card.senderEmail ?? "",
      card.senderPhone ?? "",
      card.recipientName,
      getOccasionLabel(card.occasion),
      card.title,
      `Gen ${card.viralGeneration ?? 1}`,
      card.sourceCardSlug ?? "Direct Studio Visit",
      card.viewCount,
      card.viralClickCount,
      `${origin}${buildCardSharePath(card.slug, card.repCode)}`,
      card.createdAt ? new Date(card.createdAt).toISOString() : "",
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) => row.map(escapeCsvCell).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dreams-ai-cards-viral-sharing-${activeCode}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(
      `Exported ${filteredSharers.length} viral sharing contact(s) to CSV!`,
    );
  };

  const handleCopySharingSummary = async () => {
    if (filteredSharers.length === 0) {
      toast.error("No viral sharing contacts to copy yet.");
      return;
    }
    const lines = filteredSharers.map((card) => {
      const contact = [card.senderEmail, card.senderPhone]
        .filter(Boolean)
        .join(" | ");
      const gen = (card.viralGeneration ?? 1) > 1 ? `Viral Gen ${card.viralGeneration}` : "Direct Gen 1";
      return `• ${card.senderName}${contact ? ` (${contact})` : ""} — sent "${card.title}" to ${card.recipientName} [${gen} · ${card.viewCount} views · ${card.viralClickCount} viral clicks]`;
    });
    const summary = `DREAMS AI Cards — Viral Sharing Contacts for REP ${activeCode}\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
      toast.success("Copied viral sharing summary!");
    } catch {
      toast.error("Could not copy sharing summary.");
    }
  };

  const panelClass = isLight
    ? "border-[#14532d]/18 bg-white/95 text-[#081f14] shadow-[0_18px_42px_rgba(8,31,20,0.1)]"
    : "border-white/12 bg-[#0a2417]/92 text-white shadow-2xl";

  const inputClass = isLight
    ? "border-[#14532d]/20 bg-[#f9fbf9] text-[#081f14] placeholder:text-[#2b4236]/45 focus:border-[#b91c1c]"
    : "border-white/15 bg-[#04120c]/90 text-white placeholder:text-emerald-200/40 focus:border-[#ef4444]";

  // Direct visits to /reps always pass through the AA#### Rep Hub Access Gate first
  if (!isUnlocked) {
    return (
      <div
        className={cn(
          "min-h-screen transition-colors duration-300",
          isLight ? "bg-[#fdfbf7] text-[#081f14]" : "bg-[#04120c] text-[#f6faf7]",
        )}
      >
        <SiteHeader compact />
        <main className="dreams-cosmic-bg min-h-[calc(100vh-64px)]" />
        <RepHubGateModal blockingPage />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "min-h-screen transition-colors duration-300",
        isLight ? "bg-[#fdfbf7] text-[#081f14]" : "bg-[#04120c] text-[#f6faf7]",
      )}
    >
      <SiteHeader
        repCode={activeCode}
        repProfile={dashboardQuery.data?.rep ?? null}
        compact
      />

      <main className="dreams-cosmic-bg py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Top Breadcrumb + Rep Lookup + Send a Free Card CTA */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <Link
                  href={replicatedPath}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-semibold hover:underline",
                    isLight ? "text-[#b91c1c]" : "text-[#fca5a5]",
                  )}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to dreamscards.com/{activeCode}
                </Link>
                <span className="opacity-40">·</span>
                <Link
                  href={`${replicatedPath}#builder`}
                  className={cn(
                    "inline-flex items-center gap-1 text-xs font-bold hover:underline",
                    isLight ? "text-[#14532d]" : "text-[#86efac]",
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Send a Free Card Now
                </Link>
                <span className="opacity-40">·</span>
                <a
                  href={renewalsForLifeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    "inline-flex items-center gap-1 text-xs font-bold hover:underline",
                    isLight ? "text-[#14532d]" : "text-[#ffdd76]",
                  )}
                >
                  Explore Dreams
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="opacity-40">·</span>
                <a
                  href="#dreams-templates"
                  className={cn(
                    "inline-flex items-center gap-1 text-xs font-bold hover:underline",
                    isLight ? "text-[#b91c1c]" : "text-[#86efac]",
                  )}
                >
                  <BookOpen className="h-3 w-3" />
                  DREAMS Card Templates (11)
                </a>
              </div>
              <div
                className={cn(
                  "flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]",
                  isLight ? "text-[#14532d]" : "text-[#86efac]",
                )}
              >
                <span>◈ Dreams Rep Replication Hub</span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10.5px] font-bold tracking-wider",
                    isLight
                      ? "border-[#15803d]/30 bg-[#dcfce7] text-[#14532d]"
                      : "border-[#4ade80]/45 bg-[#16a34a]/22 text-[#86efac]",
                  )}
                >
                  <ShieldCheck className="h-3 w-3" />
                  REP {activeCode}
                </span>
              </div>
              <h1
                className={cn(
                  "mt-2 font-display text-4xl sm:text-5xl font-bold leading-tight",
                  isLight ? "text-[#081f14]" : "text-white",
                )}
              >
                Your replicated studio,{" "}
                <span
                  className={cn(
                    "italic",
                    isLight ? "text-[#b91c1c]" : "text-[#f3c96c]",
                  )}
                >
                  viral sharing &amp; Dreams ecosystem.
                </span>
              </h1>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap shrink-0 items-center gap-2.5 w-full lg:w-auto">
              <a
                href={renewalsForLifeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 sm:flex-none whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#15803d] via-[#16a34a] to-[#14532d] px-5 py-3 text-xs font-extrabold text-white shadow-[0_0_24px_rgba(22,163,74,0.34)] ring-1 ring-[#ffdd76]/45 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <span>Explore Dreams</span>
                <span className="rounded-md bg-black/20 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#ffdd76]">
                  {activeCode}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#ffdd76]" />
              </a>

              <button
                type="button"
                onClick={openGate}
                className={cn(
                  "flex-1 sm:flex-none whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-2xl border px-4 py-3 text-xs font-bold transition-colors",
                  isLight
                    ? "border-[#14532d]/22 bg-white text-[#14532d] shadow-sm hover:border-[#b91c1c] hover:text-[#b91c1c]"
                    : "border-white/15 bg-[#0a2417]/92 text-emerald-50 hover:border-[#ffdd76]/50 hover:text-[#ffdd76]",
                )}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Switch Rep Code
              </button>
            </div>
          </div>

          {/* Live Attribution & Viral Sharing KPI Telemetry Row */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                label: "Cards Created",
                value: analytics?.cardsCreated ?? 0,
                hint: `Total under ${activeCode}`,
                icon: Sparkles,
                tone: "gold" as const,
                accent: isLight ? "text-[#b91c1c]" : "text-[#ffdd76]",
              },
              {
                label: "Viral Chain Cards",
                value: analytics?.viralChainCards ?? 0,
                hint: "Gen 2+ recipient-built",
                icon: Repeat2,
                tone: "emerald" as const,
                accent: isLight ? "text-[#15803d]" : "text-[#4ade80]",
              },
              {
                label: "Contacts Shared",
                value: analytics?.leadsWithContact ?? 0,
                hint: "Email or phone shared",
                icon: UserCheck,
                tone: "crimson" as const,
                accent: isLight ? "text-[#b91c1c]" : "text-[#f87171]",
              },
              {
                label: "Recipient Views",
                value: analytics?.totalCardViews ?? 0,
                hint: "Full-screen card opens",
                icon: Eye,
                tone: "royal" as const,
                accent: isLight ? "text-[#14532d]" : "text-[#fca5a5]",
              },
              {
                label: "Viral CTA Clicks",
                value: analytics?.viralCtaClicks ?? 0,
                hint: '"Send a Free Card" taps',
                icon: BarChart3,
                tone: "gold" as const,
                accent: isLight ? "text-[#a16207]" : "text-[#ffdd76]",
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <GlowCard
                  key={kpi.label}
                  tone={kpi.tone}
                  className={cn(
                    "rounded-2xl border p-4 sm:p-5 last:col-span-2 lg:last:col-span-1",
                    panelClass,
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={cn(
                        "text-[10.5px] font-bold uppercase tracking-[0.13em]",
                        isLight ? "text-[#2b4236]" : "text-emerald-100/65",
                      )}
                    >
                      {kpi.label}
                    </span>
                    <Icon className={`h-4 w-4 shrink-0 ${kpi.accent}`} />
                  </div>
                  <div
                    className={`mt-2 font-mono-tech text-3xl sm:text-4xl font-bold ${kpi.accent}`}
                  >
                    {dashboardQuery.isLoading ? "…" : kpi.value}
                  </div>
                  <p
                    className={cn(
                      "mt-1 text-[11px]",
                      isLight ? "text-[#2b4236]/80" : "text-emerald-100/60",
                    )}
                  >
                    {kpi.hint}
                  </p>
                </GlowCard>
              );
            })}
          </div>

          {/* ============================================================
              VIRAL SHARING DIRECTORY & GOOGLE DRIVE SPREADSHEET SYNC
             ============================================================ */}
          <GlowCard
            tone="emerald"
            className={cn("rounded-3xl border p-5 sm:p-7", panelClass)}
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
              <div className="max-w-2xl">
                <div
                  className={cn(
                    "inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]",
                    isLight ? "text-[#14532d]" : "text-[#86efac]",
                  )}
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Viral Sharing · REP {activeCode}</span>
                </div>
                <h2
                  className={cn(
                    "mt-1.5 font-display text-3xl sm:text-4xl font-bold leading-tight",
                    isLight ? "text-[#081f14]" : "text-white",
                  )}
                >
                  People who shared a card{" "}
                  <span
                    className={cn(
                      "italic",
                      isLight ? "text-[#b91c1c]" : "text-[#f3c96c]",
                    )}
                  >
                    as yours goes viral.
                  </span>
                </h2>
                <p
                  className={cn(
                    "mt-1.5 text-xs sm:text-sm leading-relaxed",
                    isLight ? "text-[#2b4236]" : "text-emerald-100/75",
                  )}
                >
                  Every rep with an{" "}
                  <span className="font-mono-tech font-semibold">AA0000</span>-style
                  code automatically collects every card creator&apos;s name, email
                  &amp; phone, recipient, and sharing depth right here—and adds them
                  straight to your{" "}
                  <strong className={isLight ? "text-[#14532d]" : "text-[#86efac]"}>
                    Google Drive spreadsheet
                  </strong>{" "}
                  automatically.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {sheetStatusQuery.data?.spreadsheetUrl && (
                  <a
                    href={sheetStatusQuery.data.spreadsheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#15803d] to-[#14532d] px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-110"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#ffdd76]" />
                    Open Google Sheet
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleSyncToGoogleSheet}
                  disabled={syncSheetMutation.isPending}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors disabled:opacity-60",
                    isLight
                      ? "border-[#b91c1c]/30 bg-[#fff5f5] text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                      : "border-[#ef4444]/45 bg-[#dc2626]/20 text-[#fecaca] hover:bg-[#dc2626]/35",
                  )}
                >
                  {syncSheetMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  Sync to Google Sheet
                </button>
                <button
                  type="button"
                  onClick={handleCopySharingSummary}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors",
                    isLight
                      ? "border-[#14532d]/25 bg-[#f2faf4] text-[#14532d] hover:bg-[#e2f3e7]"
                      : "border-white/15 bg-white/5 text-emerald-50 hover:border-[#4ade80]/50",
                  )}
                >
                  {copiedSummary ? (
                    <Check className="h-3.5 w-3.5 text-[#22c55e]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy Sharing Summary
                </button>
                <button
                  type="button"
                  onClick={handleExportSharingCsv}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors",
                    isLight
                      ? "border-[#14532d]/25 bg-white text-[#14532d] hover:bg-[#f2faf4]"
                      : "border-white/15 bg-white/5 text-emerald-50 hover:border-[#ffdd76]/50",
                  )}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV ({filteredSharers.length})
                </button>
              </div>
            </div>

            {/* Google Drive Spreadsheet Auto-Sync Status Bar */}
            <div
              className={cn(
                "mb-5 rounded-2xl border p-4",
                isLight
                  ? "border-[#14532d]/20 bg-[#f2faf4]"
                  : "border-[#4ade80]/25 bg-[#04120c]/80",
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                      isLight
                        ? "border-[#14532d]/25 bg-white text-[#15803d]"
                        : "border-[#4ade80]/40 bg-[#16a34a]/20 text-[#86efac]",
                    )}
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "text-xs font-bold",
                          isLight ? "text-[#081f14]" : "text-white",
                        )}
                      >
                        Google Drive Spreadsheet:{" "}
                        {sheetStatusQuery.data?.isCustomSheet
                          ? "Custom Rep Sheet"
                          : "Dreams AI Cards — Viral Sharing Contacts"}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-bold",
                          isLight
                            ? "bg-[#dcfce7] text-[#14532d]"
                            : "bg-[#16a34a]/25 text-[#86efac]",
                        )}
                      >
                        {analytics?.syncedToSheetCount ?? 0} /{" "}
                        {analytics?.cardsCreated ?? 0} synced
                      </span>
                    </div>
                    <p
                      className={cn(
                        "mt-0.5 text-[11px]",
                        isLight ? "text-[#2b4236]" : "text-emerald-100/70",
                      )}
                    >
                      New card creators&apos; names, emails, phones, recipients, and card links
                      append automatically to your Google Drive sheet (duplicates are skipped).
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSheetSettings((prev) => !prev)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors",
                    isLight
                      ? "border-[#14532d]/20 bg-white text-[#14532d] hover:bg-[#e8f5ec]"
                      : "border-white/15 bg-white/5 text-emerald-100 hover:border-[#86efac]/50",
                  )}
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  {showSheetSettings ? "Hide Sheet Settings" : "Sheet Settings"}
                </button>
              </div>

              {showSheetSettings && (
                <form
                  onSubmit={handleSaveSheetSettings}
                  className="mt-4 pt-4 border-t border-current/10 space-y-3"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="rep-sheet-url"
                        className={cn(
                          "block text-[10.5px] font-semibold uppercase tracking-[0.12em] mb-1",
                          isLight ? "text-[#14532d]" : "text-emerald-100/80",
                        )}
                      >
                        Custom Google Sheet URL (Optional)
                      </label>
                      <input
                        id="rep-sheet-url"
                        type="url"
                        value={formSheetUrl}
                        onChange={(e) => setFormSheetUrl(e.target.value)}
                        placeholder="Leave blank to use the default Dreams Google Drive Sheet"
                        className={cn(
                          "w-full rounded-xl border px-3 py-2 text-xs outline-none",
                          inputClass,
                        )}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="rep-sheet-webhook"
                        className={cn(
                          "block text-[10.5px] font-semibold uppercase tracking-[0.12em] mb-1",
                          isLight ? "text-[#14532d]" : "text-emerald-100/80",
                        )}
                      >
                        Google Apps Script Web App URL (Optional · 24/7 Live Domain)
                      </label>
                      <input
                        id="rep-sheet-webhook"
                        type="url"
                        value={formSheetWebhookUrl}
                        onChange={(e) => setFormSheetWebhookUrl(e.target.value)}
                        placeholder="https://script.google.com/macros/s/.../exec"
                        className={cn(
                          "w-full rounded-xl border px-3 py-2 text-xs outline-none",
                          inputClass,
                        )}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleCopyAppsScript}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-colors",
                        isLight
                          ? "border-[#14532d]/20 bg-white text-[#14532d] hover:bg-[#e8f5ec]"
                          : "border-white/15 bg-white/5 text-emerald-100 hover:border-[#ffdd76]/40",
                      )}
                    >
                      {copiedScript ? (
                        <Check className="h-3 w-3 text-[#22c55e]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Copy Apps Script Bridge (for Extensions → Apps Script)
                    </button>
                    <button
                      type="submit"
                      disabled={upsertMutation.isPending}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-1.5 text-[11px] font-bold text-white hover:bg-[#166534] disabled:opacity-60"
                    >
                      <Save className="h-3 w-3 text-[#ffdd76]" />
                      Save Sheet Settings
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* 3-Step Visual Explainer: How Any AA0000 Rep Gets Their Viral List */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
              {[
                {
                  step: "01",
                  title: "Share Your dreamscards.com/AA0000 Link",
                  desc: `Send dreamscards.com/${activeCode} or any card created from it. Your rep code locks into the link automatically.`,
                },
                {
                  step: "02",
                  title: 'Recipients Tap "Send a Free Card"',
                  desc: `When a recipient builds their own card, ?from=<slug> tags them as Viral Gen 2, Gen 3, etc.—still credited to ${activeCode}.`,
                },
                {
                  step: "03",
                  title: "Auto-Saved to Google Drive",
                  desc: `Every creator's name, email, and phone logs here and syncs straight to your Google Drive spreadsheet.`,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className={cn(
                    "rounded-2xl border p-3.5",
                    isLight
                      ? "border-[#14532d]/15 bg-[#f2faf4]"
                      : "border-white/10 bg-[#04120c]/75",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tech rounded-md bg-[#b91c1c] px-1.5 py-0.5 text-[10px] font-bold text-[#ffdd76]">
                      {item.step}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-bold",
                        isLight ? "text-[#081f14]" : "text-white",
                      )}
                    >
                      {item.title}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "mt-1.5 text-[11px] leading-relaxed",
                      isLight ? "text-[#2b4236]" : "text-emerald-100/70",
                    )}
                  >
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 flex-1 max-w-md",
                  inputClass,
                )}
              >
                <Search className="h-3.5 w-3.5 opacity-60 shrink-0" />
                <input
                  type="text"
                  value={sharingFilter}
                  onChange={(e) => setSharingFilter(e.target.value)}
                  placeholder="Filter by creator name, email, phone, recipient, or occasion..."
                  className="w-full bg-transparent text-xs outline-none"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyViralChain}
                  onChange={(e) => setOnlyViralChain(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#b91c1c]"
                />
                <span>Show Viral Chain Only (Gen 2+)</span>
              </label>
            </div>

            {/* Viral Sharing Table */}
            {filteredSharers.length === 0 ? (
              <div
                className={cn(
                  "rounded-2xl border p-6 text-center text-xs",
                  isLight
                    ? "border-[#14532d]/15 bg-[#f9fbf9] text-[#2b4236]"
                    : "border-white/10 bg-[#04120c]/65 text-emerald-100/65",
                )}
              >
                No matching card creators found under{" "}
                <span className="font-mono-tech font-bold">{activeCode}</span> yet.{" "}
                <Link
                  href={`${replicatedPath}#builder`}
                  className="font-bold text-[#dc2626] underline"
                >
                  Send your first free card
                </Link>{" "}
                to start your viral chain!
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-current/10">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr
                      className={cn(
                        "border-b text-[10.5px] font-bold uppercase tracking-[0.12em]",
                        isLight
                          ? "border-[#14532d]/15 bg-[#f2faf4] text-[#14532d]"
                          : "border-white/10 bg-[#04120c]/90 text-[#86efac]",
                      )}
                    >
                      <th className="px-4 py-3">Card Creator</th>
                      <th className="px-4 py-3">Contact Details</th>
                      <th className="px-4 py-3">Card &amp; Recipient</th>
                      <th className="px-4 py-3">Attribution</th>
                      <th className="px-4 py-3 text-right">Performance</th>
                      <th className="px-4 py-3 text-right">Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {filteredSharers.map((card) => {
                      const sharePath = buildCardSharePath(
                        card.slug,
                        card.repCode,
                      );
                      const gen = card.viralGeneration ?? 1;
                      return (
                        <tr
                          key={card.id}
                          className={cn(
                            "transition-colors",
                            isLight
                              ? "hover:bg-[#f2faf4]/70"
                              : "hover:bg-white/[0.03]",
                          )}
                        >
                          <td className="px-4 py-3 align-top">
                            <div
                              className={cn(
                                "font-bold",
                                isLight ? "text-[#081f14]" : "text-white",
                              )}
                            >
                              {card.senderName}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] mt-0.5">
                              <span className="opacity-65">
                                {card.createdAt
                                  ? new Date(card.createdAt).toLocaleDateString()
                                  : "Recently created"}
                              </span>
                              {card.sheetSyncedAt && (
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold",
                                    isLight
                                      ? "bg-[#dcfce7] text-[#14532d]"
                                      : "bg-[#16a34a]/25 text-[#86efac]",
                                  )}
                                >
                                  <Check className="h-2.5 w-2.5" />
                                  In Google Sheet
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top">
                            {card.senderEmail || card.senderPhone ? (
                              <div className="space-y-1">
                                {card.senderEmail && (
                                  <a
                                    href={`mailto:${card.senderEmail}`}
                                    className={cn(
                                      "flex items-center gap-1.5 hover:underline",
                                      isLight
                                        ? "text-[#14532d]"
                                        : "text-[#86efac]",
                                    )}
                                  >
                                    <Mail className="h-3 w-3 shrink-0" />
                                    <span>{card.senderEmail}</span>
                                  </a>
                                )}
                                {card.senderPhone && (
                                  <a
                                    href={`tel:${card.senderPhone}`}
                                    className="flex items-center gap-1.5 opacity-85 hover:underline"
                                  >
                                    <Phone className="h-3 w-3 shrink-0" />
                                    <span>{card.senderPhone}</span>
                                  </a>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] opacity-55 italic">
                                Name only (optional contact not entered)
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 align-top">
                            <div className="font-semibold">{card.title}</div>
                            <div className="text-[11px] opacity-75 mt-0.5">
                              To: {card.recipientName} ·{" "}
                              <span
                                className={
                                  isLight ? "text-[#b91c1c]" : "text-[#ffdd76]"
                                }
                              >
                                {getOccasionLabel(card.occasion)}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top">
                            {gen > 1 ? (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold",
                                  isLight
                                    ? "bg-[#fff5f5] border border-[#b91c1c]/30 text-[#b91c1c]"
                                    : "bg-[#dc2626]/25 border border-[#ef4444]/45 text-[#fecaca]",
                                )}
                              >
                                <Repeat2 className="h-3 w-3" />
                                Viral Chain · Gen {gen}
                              </span>
                            ) : (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold",
                                  isLight
                                    ? "bg-[#e8f5ec] border border-[#14532d]/25 text-[#14532d]"
                                    : "bg-[#16a34a]/22 border border-[#4ade80]/40 text-[#86efac]",
                                )}
                              >
                                Direct · Gen 1
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 align-top text-right font-mono-tech text-[11px]">
                            <div>{card.viewCount} views</div>
                            <div
                              className={
                                isLight ? "text-[#15803d]" : "text-[#4ade80]"
                              }
                            >
                              {card.viralClickCount} viral clicks
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top text-right">
                            <Link
                              href={sharePath}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                                isLight
                                  ? "border-[#b91c1c]/30 bg-[#fff5f5] text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                                  : "border-[#ef4444]/40 bg-[#dc2626]/18 text-[#fecaca] hover:bg-[#dc2626]/32",
                              )}
                            >
                              Open
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </GlowCard>

          {/* ============================================================
          {/* ============================================================
              SHAREABLE DREAMS CARD TEMPLATES (11 UPDATED TEMPLATES)
             ============================================================ */}
          <DreamsTemplateLibrary
            repCode={activeCode}
            repProfile={dashboardQuery.data?.rep ?? null}
          />

          {/* ============================================================
              OFFICIAL DREAMS ECOSYSTEM & OPPORTUNITY INFORMATION CENTER
             ============================================================ */}
          <section className="space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <div
                  className={cn(
                    "inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]",
                    isLight ? "text-[#b91c1c]" : "text-[#ffdd76]",
                  )}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Official DREAMS Ecosystem · Auto-Attributed to REP {activeCode}</span>
                </div>
                <h2
                  className={cn(
                    "mt-2 font-display text-3xl sm:text-4xl font-bold leading-tight",
                    isLight ? "text-[#081f14]" : "text-white",
                  )}
                >
                  Discover the{" "}
                  <span
                    className={cn(
                      "italic",
                      isLight ? "text-[#14532d]" : "text-[#86efac]",
                    )}
                  >
                    DREAMS Business Resources
                  </span>{" "}
                  platform.
                </h2>
              </div>
              <p
                className={cn(
                  "max-w-md text-xs sm:text-sm leading-relaxed",
                  isLight ? "text-[#2b4236]" : "text-emerald-100/75",
                )}
              >
                Explore the three official DREAMS partner destinations—pre-linked with
                your active Rep ID{" "}
                <span className="font-mono-tech font-semibold">{activeCode}</span>{" "}
                where replicated portals are supported.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Card 1: Renewals For Life */}
              <GlowCard
                tone="crimson"
                className={cn(
                  "flex flex-col justify-between rounded-3xl border p-6",
                  panelClass,
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-2xl border",
                        isLight
                          ? "border-[#b91c1c]/25 bg-[#fff5f5] text-[#b91c1c]"
                          : "border-[#ef4444]/40 bg-[#dc2626]/20 text-[#fca5a5]",
                      )}
                    >
                      <TrendingUp className="h-5 w-5" />
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold",
                        isLight
                          ? "bg-[#e8f5ec] text-[#14532d]"
                          : "bg-[#16a34a]/22 text-[#86efac]",
                      )}
                    >
                      ?refid={activeCode}
                    </span>
                  </div>

                  <div
                    className={cn(
                      "mt-4 text-[11px] font-bold uppercase tracking-[0.15em]",
                      isLight ? "text-[#b91c1c]" : "text-[#fca5a5]",
                    )}
                  >
                    Renewals For Life × DREAMS
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold leading-snug">
                    &ldquo;When you stop working… do you still get paid?&rdquo;
                  </h3>
                  <p
                    className={cn(
                      "mt-2.5 text-xs leading-relaxed",
                      isLight ? "text-[#2b4236]" : "text-emerald-100/75",
                    )}
                  >
                    Learn the relationship-first DREAMS model: start a conversation,
                    spot an opportunity, connect the specialists, and build lasting
                    renewal value—backed by the interactive 30-year Transactional vs.
                    Renewal income comparison tool.
                  </p>

                  <ul
                    className={cn(
                      "mt-4 space-y-1.5 text-[11.5px]",
                      isLight ? "text-[#1f3b2c]" : "text-emerald-50/85",
                    )}
                  >
                    <li>• 01 Renewal Income across group benefits &amp; B2B solutions</li>
                    <li>• 02 AI Leverage workflows to multiply outreach</li>
                    <li>• 03 Perspective Intelligence &amp; specialist team support</li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-current/10 flex flex-col gap-2">
                  <a
                    href={renewalsForLifeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-110"
                  >
                    <span>Explore Dreams · RenewalsForLife.info</span>
                    <ArrowUpRight className="h-4 w-4 text-[#ffdd76]" />
                  </a>
                  <span className="text-[10px] opacity-60 text-center">
                    Conceptual illustrations on partner sites; individual results vary.
                  </span>
                </div>
              </GlowCard>

              {/* Card 2: AI Leverage Lab */}
              <GlowCard
                tone="emerald"
                className={cn(
                  "flex flex-col justify-between rounded-3xl border p-6",
                  panelClass,
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-2xl border",
                        isLight
                          ? "border-[#14532d]/25 bg-[#e8f5ec] text-[#14532d]"
                          : "border-[#4ade80]/40 bg-[#16a34a]/20 text-[#86efac]",
                      )}
                    >
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold",
                        isLight
                          ? "bg-[#fff5f5] text-[#b91c1c]"
                          : "bg-[#ffdd76]/15 text-[#ffdd76]",
                      )}
                    >
                      12-WEEK LIVE LAB
                    </span>
                  </div>

                  <div
                    className={cn(
                      "mt-4 text-[11px] font-bold uppercase tracking-[0.15em]",
                      isLight ? "text-[#14532d]" : "text-[#86efac]",
                    )}
                  >
                    AI Leverage Lab™
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold leading-snug">
                    AI Leverage for Independent Producers
                  </h3>
                  <p
                    className={cn(
                      "mt-2.5 text-xs leading-relaxed",
                      isLight ? "text-[#2b4236]" : "text-emerald-100/75",
                    )}
                  >
                    &ldquo;No coding. Just more business.&rdquo; Live Friday Zoom
                    training (1 PM PT, recordings included) with 11,000+ active
                    producers learning to save 5–10 hours weekly using 5 free AI tools
                    (Claude, ChatGPT, Manus, NotebookLM &amp; Claude Cowork).
                  </p>

                  <ul
                    className={cn(
                      "mt-4 space-y-1.5 text-[11.5px]",
                      isLight ? "text-[#1f3b2c]" : "text-emerald-50/85",
                    )}
                  >
                    <li>• Prospecting With AI &amp; 30-Day Follow-Up Machines</li>
                    <li>• Task Automation, Content At Scale &amp; 5-Star Client Care</li>
                    <li>• Built for Insurance, Real Estate, Loan Officers &amp; B2B Reps</li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-current/10 flex flex-col gap-2">
                  <a
                    href={aiLeverageLabUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#15803d] to-[#14532d] px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-110"
                  >
                    <span>Visit AILeverageLab.pro</span>
                    <ArrowUpRight className="h-4 w-4 text-[#ffdd76]" />
                  </a>
                  <span className="text-[10px] opacity-60 text-center">
                    Fridays 1 PM PT · Live Zoom + full replay library
                  </span>
                </div>
              </GlowCard>

              {/* Card 3: Renewals for Lifestyle */}
              <GlowCard
                tone="gold"
                className={cn(
                  "flex flex-col justify-between rounded-3xl border p-6",
                  panelClass,
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-2xl border",
                        isLight
                          ? "border-[#a16207]/25 bg-[#fefce8] text-[#a16207]"
                          : "border-[#ffdd76]/40 bg-[#ffdd76]/14 text-[#ffdd76]",
                      )}
                    >
                      <Briefcase className="h-5 w-5" />
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold",
                        isLight
                          ? "bg-[#e8f5ec] text-[#14532d]"
                          : "bg-[#16a34a]/22 text-[#86efac]",
                      )}
                    >
                      /{activeCode}/
                    </span>
                  </div>

                  <div
                    className={cn(
                      "mt-4 text-[11px] font-bold uppercase tracking-[0.15em]",
                      isLight ? "text-[#a16207]" : "text-[#ffdd76]",
                    )}
                  >
                    DREAMS Business Resources
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold leading-snug">
                    Build the Income. Live the Dream.
                  </h3>
                  <p
                    className={cn(
                      "mt-2.5 text-xs leading-relaxed",
                      isLight ? "text-[#2b4236]" : "text-emerald-100/75",
                    )}
                  >
                    Your Financial Freedom Command Center featuring the Live Actual
                    Income Dashboard, Annuity Income Equivalent calculator, &ldquo;The
                    Stop-Selling Test&rdquo; recurring cash-flow comparison, and
                    multi-stream business solutions.
                  </p>

                  <ul
                    className={cn(
                      "mt-4 space-y-1.5 text-[11.5px]",
                      isLight ? "text-[#1f3b2c]" : "text-emerald-50/85",
                    )}
                  >
                    <li>• One Relationship. Multiple Income Streams.</li>
                    <li>• Employee benefits, technology &amp; financial services</li>
                    <li>• Replicated portal ready at /{activeCode}/</li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-current/10 flex flex-col gap-2">
                  <a
                    href={renewalsForLifestyleRepUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#b91c1c] to-[#991b1b] px-4 py-2.5 text-xs font-extrabold text-[#ffdd76] shadow-md hover:brightness-110"
                  >
                    <span>Open RenewalsForLifestyle.com/{activeCode}/</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href={renewalsForLifestyleMainUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "text-center text-[11px] font-semibold hover:underline",
                      isLight ? "text-[#14532d]" : "text-[#86efac]",
                    )}
                  >
                    Or visit main site (renewalsforlifestyle.com) ↗
                  </a>
                </div>
              </GlowCard>
            </div>
          </section>

          {/* Two-Column Hub: Profile Form + Personal Replicated Link Kit */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
            {/* Rep Profile Editor */}
            <GlowCard
              tone="crimson"
              className={cn("rounded-3xl border p-6", panelClass)}
            >
              <div
                className={cn(
                  "flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]",
                  isLight ? "text-[#b91c1c]" : "text-[#fca5a5]",
                )}
              >
                <Users className="h-4 w-4" />
                <span>Configure Rep Profile</span>
              </div>
              <h2
                className={cn(
                  "mt-1.5 font-display text-3xl font-bold",
                  isLight ? "text-[#081f14]" : "text-white",
                )}
              >
                Personalize{" "}
                <span
                  className={cn(
                    "italic",
                    isLight ? "text-[#b91c1c]" : "text-[#f3c96c]",
                  )}
                >
                  dreamscards.com/{formRepCode || "AA0000"}
                </span>
              </h2>
              <p
                className={cn(
                  "mt-1 text-xs",
                  isLight ? "text-[#2b4236]" : "text-emerald-100/65",
                )}
              >
                Create a brand-new Rep ID (like dreamscards.com/AA0000 or
                dreamscards.com/AA0233) or update an existing profile. Your name,
                tagline, and portal URL display across your replicated studio and
                every delivered card&apos;s viral footer.
              </p>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rep-code"
                      className={cn(
                        "block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5",
                        isLight ? "text-[#14532d]" : "text-emerald-100/80",
                      )}
                    >
                      Rep ID (URL Slug)
                    </label>
                    <input
                      id="rep-code"
                      type="text"
                      value={formRepCode}
                      onChange={(e) =>
                        setFormRepCode(e.target.value.toUpperCase())
                      }
                      placeholder="AA0233"
                      className={cn(
                        "w-full rounded-xl border px-3.5 py-2.5 font-mono-tech text-sm outline-none",
                        inputClass,
                      )}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rep-name"
                      className={cn(
                        "block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5",
                        isLight ? "text-[#14532d]" : "text-emerald-100/80",
                      )}
                    >
                      Partner / Rep Display Name
                    </label>
                    <input
                      id="rep-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Jordan Taylor · Dreams Partner"
                      className={cn(
                        "w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none",
                        inputClass,
                      )}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rep-tagline"
                    className={cn(
                      "block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5",
                      isLight ? "text-[#14532d]" : "text-emerald-100/80",
                    )}
                  >
                    Short Tagline
                  </label>
                  <input
                    id="rep-tagline"
                    type="text"
                    value={formTagline}
                    onChange={(e) => setFormTagline(e.target.value)}
                    placeholder="Helping families & business owners celebrate every milestone."
                    className={cn(
                      "w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none",
                      inputClass,
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rep-url"
                      className={cn(
                        "block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5",
                        isLight ? "text-[#14532d]" : "text-emerald-100/80",
                      )}
                    >
                      Website / Replicated Portal (Optional)
                    </label>
                    <input
                      id="rep-url"
                      type="url"
                      value={formContactUrl}
                      onChange={(e) => setFormContactUrl(e.target.value)}
                      placeholder="https://renewalsforlifestyle.com/AA0233/"
                      className={cn(
                        "w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none",
                        inputClass,
                      )}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rep-email"
                      className={cn(
                        "block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5",
                        isLight ? "text-[#14532d]" : "text-emerald-100/80",
                      )}
                    >
                      Contact Email (Optional)
                    </label>
                    <input
                      id="rep-email"
                      type="email"
                      value={formContactEmail}
                      onChange={(e) => setFormContactEmail(e.target.value)}
                      placeholder="partner@dreams.example"
                      className={cn(
                        "w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none",
                        inputClass,
                      )}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={upsertMutation.isPending}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-5 py-3 text-sm font-extrabold text-white shadow-[0_0_24px_rgba(220,38,38,0.36)] ring-1 ring-[#ffdd76]/40 hover:brightness-110 disabled:opacity-60"
                >
                  {upsertMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 text-[#ffdd76]" />
                  )}
                  Save Rep Profile &amp; Activate Link
                </button>
              </form>
            </GlowCard>

            {/* Replicated Link Kit & Quick Send CTA */}
            <div className="space-y-6">
              <GlowCard
                tone="gold"
                className={cn("rounded-3xl border p-6", panelClass)}
              >
                <div
                  className={cn(
                    "text-xs font-bold uppercase tracking-[0.16em]",
                    isLight ? "text-[#b91c1c]" : "text-[#ffdd76]",
                  )}
                >
                  Personal Replicated Links · REP {activeCode}
                </div>

                <div className="mt-4 flex flex-col sm:flex-row gap-4 items-center">
                  {qrUrl && (
                    <div className="shrink-0 rounded-2xl border border-[#14532d]/15 bg-white p-2.5 shadow-md">
                      <img
                        src={qrUrl}
                        alt={`QR Code for Rep ${activeCode}`}
                        className="h-28 w-28"
                      />
                    </div>
                  )}

                  <div className="flex-1 w-full space-y-2.5">
                    <div>
                      <span
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider",
                          isLight ? "text-[#2b4236]" : "text-emerald-100/65",
                        )}
                      >
                        Clean Path URL (Recommended)
                      </span>
                      <div
                        className={cn(
                          "mt-1 flex items-center gap-1.5 rounded-xl border p-1.5",
                          inputClass,
                        )}
                      >
                        <input
                          type="text"
                          readOnly
                          value={fullReplicatedUrl}
                          className={cn(
                            "flex-1 bg-transparent px-2 font-mono-tech text-[11px] outline-none",
                            isLight ? "text-[#14532d]" : "text-[#86efac]",
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => copyText(fullReplicatedUrl, "path")}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                            isLight
                              ? "bg-[#14532d] text-white hover:bg-[#166534]"
                              : "bg-[#16a34a]/22 text-[#86efac] hover:bg-[#16a34a]/35",
                          )}
                        >
                          {copiedPath ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          Copy
                        </button>
                      </div>
                    </div>

                    <div>
                      <span
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider",
                          isLight ? "text-[#2b4236]" : "text-emerald-100/65",
                        )}
                      >
                        Query Parameter URL (?rep= or ?refid=)
                      </span>
                      <div
                        className={cn(
                          "mt-1 flex items-center gap-1.5 rounded-xl border p-1.5",
                          inputClass,
                        )}
                      >
                        <input
                          type="text"
                          readOnly
                          value={fullQueryUrl}
                          className={cn(
                            "flex-1 bg-transparent px-2 font-mono-tech text-[11px] outline-none",
                            isLight ? "text-[#b91c1c]" : "text-[#fca5a5]",
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => copyText(fullQueryUrl, "query")}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                            isLight
                              ? "bg-[#b91c1c] text-white hover:bg-[#991b1b]"
                              : "bg-[#dc2626]/22 text-[#fecaca] hover:bg-[#dc2626]/35",
                          )}
                        >
                          {copiedQuery ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          Copy
                        </button>
                      </div>
                    </div>

                    <div>
                      <span
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider",
                          isLight ? "text-[#2b4236]" : "text-emerald-100/65",
                        )}
                      >
                        Explore Dreams Replicated Site (renewalsforlife.info)
                      </span>
                      <div
                        className={cn(
                          "mt-1 flex items-center gap-1.5 rounded-xl border p-1.5",
                          inputClass,
                        )}
                      >
                        <input
                          type="text"
                          readOnly
                          value={renewalsForLifeUrl}
                          className={cn(
                            "flex-1 bg-transparent px-2 font-mono-tech text-[11px] outline-none",
                            isLight ? "text-[#14532d]" : "text-[#ffdd76]",
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => copyText(renewalsForLifeUrl, "explore")}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                            isLight
                              ? "bg-[#14532d] text-white hover:bg-[#166534]"
                              : "bg-[#ffdd76]/18 text-[#ffdd76] hover:bg-[#ffdd76]/30",
                          )}
                        >
                          {copiedExplore ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          Copy
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      <Link
                        href={`${replicatedPath}#builder`}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#b91c1c] py-2.5 px-3 text-xs font-extrabold text-white shadow-sm hover:brightness-110"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#ffdd76]" />
                        Send a Free Card
                      </Link>
                      <a
                        href={renewalsForLifeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#15803d] to-[#14532d] py-2.5 px-3 text-xs font-extrabold text-white shadow-sm hover:brightness-110"
                      >
                        <span>Explore Dreams</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#ffdd76]" />
                      </a>
                      <Link
                        href={replicatedPath}
                        className={cn(
                          "flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-3 text-xs font-bold transition-colors",
                          isLight
                            ? "border-[#14532d]/30 bg-[#e8f5ec] text-[#14532d] hover:bg-[#14532d] hover:text-white"
                            : "border-[#4ade80]/40 bg-[#16a34a]/18 text-[#86efac] hover:bg-[#16a34a]/30 hover:text-white",
                        )}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open /{activeCode}
                      </Link>
                    </div>
                  </div>
                </div>
              </GlowCard>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
