import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MessageSquare,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  buildPublicSiteUrl,
  toRichPreviewCardPath,
} from "@/lib/runtimeUrls";

interface ShareCardModalProps {
  open: boolean;
  sharePath: string;
  cardTitle: string;
  recipientName: string;
  repCode?: string | null;
  onClose: () => void;
}

export function ShareCardModal({
  open,
  sharePath,
  cardTitle,
  recipientName,
  repCode,
  onClose,
}: ShareCardModalProps) {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const previewSafePath = toRichPreviewCardPath(sharePath);
  const fullUrl = buildPublicSiteUrl(previewSafePath);

  useEffect(() => {
    if (!open) return;
    QRCode.toDataURL(fullUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: "#04120c",
        light: "#ffffff",
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
  }, [open, fullUrl]);

  if (!open) return null;

  const shareText = `I made a personalized Dreams AI Card for you ("${cardTitle}") — tap to open the photos, music & message:`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success("Permanent card link copied!");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      toast.error("Copy failed — select the link manually.");
    }
  };

  const triggerWebShare = async () => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: `${cardTitle} — Dreams AI Cards`,
          text: shareText,
          url: fullUrl,
        });
        return;
      } catch {
        // User canceled share sheet
      }
    } else {
      await copyLink();
    }
  };

  const encodedMessage = encodeURIComponent(`${shareText} ${fullUrl}`);
  const encodedUrl = encodeURIComponent(fullUrl);
  const encodedSubject = encodeURIComponent(
    `${cardTitle} — Personalized AI Card for ${recipientName}`,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share your published AI Card"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120c]/84 p-4 backdrop-blur-md"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#ef4444]/35 bg-gradient-to-b from-[#0d2b1c] to-[#04120c] text-white shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
        <div className="dreams-top-bar w-full" />

        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#4ade80]/40 bg-[#16a34a]/20 px-3 py-0.5 text-[11px] font-semibold text-[#86efac]">
                <Sparkles className="h-3 w-3" />
                Permanent Card Published
              </div>
              <h2 className="mt-2.5 font-display text-3xl font-bold text-white">
                Ready to share{" "}
                <span className="italic text-[#f3c96c]">instantly.</span>
              </h2>
              <p className="mt-1 text-xs text-emerald-100/80">
                Anyone with this link can watch your full-screen slideshow, hear
                your music, and flip your card.
                {repCode && (
                  <span className="ml-1 font-mono-tech text-[#86efac]">
                    (Viral footer pre-attributed to REP {repCode})
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close share dialog"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Copyable Permanent Link Bar */}
          <div className="mt-5 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#04120c]/85 p-2">
            <input
              type="text"
              readOnly
              value={fullUrl}
              onFocus={(e) => e.currentTarget.select()}
              aria-label="Permanent card URL"
              className="flex-1 bg-transparent px-2.5 font-mono-tech text-xs text-[#86efac] outline-none"
            />
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f3c96c] to-[#ffdd76] px-4 py-2 text-xs font-bold text-[#04120c] transition-all hover:brightness-105"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Link
                </>
              )}
            </button>
          </div>

          {/* QR Code + Share Channels */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-[152px_1fr] gap-4 items-center">
            <div className="flex flex-col items-center rounded-2xl border border-white/12 bg-white p-3 text-[#04120c]">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Scannable QR Code for this AI Card"
                  className="h-32 w-32"
                />
              ) : (
                <div className="flex h-32 w-32 items-center justify-center text-xs text-slate-500">
                  Generating QR...
                </div>
              )}
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`dreams-card-qr.png`}
                  className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-[#14532d] hover:underline"
                >
                  <Download className="h-3 w-3" />
                  Save QR PNG
                </a>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={triggerWebShare}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#ef4444]/45 bg-[#dc2626]/20 px-3 py-2.5 text-xs font-semibold text-[#fecaca] hover:bg-[#dc2626]/30"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share Sheet
                </button>

                <a
                  href={`sms:?&body=${encodedMessage}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3 py-2.5 text-xs font-semibold text-white hover:border-[#4ade80]/50 hover:text-[#86efac]"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Text / SMS
                </a>

                <a
                  href={`https://wa.me/?text=${encodedMessage}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3 py-2.5 text-xs font-semibold text-white hover:border-[#4ade80]/50 hover:text-[#86efac]"
                >
                  WhatsApp
                </a>

                <a
                  href={`mailto:?subject=${encodedSubject}&body=${encodedMessage}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3 py-2.5 text-xs font-semibold text-white hover:border-[#ffdd76]/45 hover:text-[#ffdd76]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email Card
                </a>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 py-1.5 text-center text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodedMessage}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 py-1.5 text-center text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  Post on X
                </a>
              </div>

              <a
                href={previewSafePath}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-4 py-2.5 text-xs font-extrabold text-white shadow-lg ring-1 ring-[#ffdd76]/40 transition-all hover:brightness-110"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#ffdd76]" />
                Open Full-Screen Recipient View
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
