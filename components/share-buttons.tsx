"use client";

import { buttonVariants } from "@/components/ui/button";
import { useState } from "react";

// The QR encoder (~24 KB) only matters once someone asks for the QR — keep it
// out of the deck view's first load.
async function makeQr(shareUrl: string): Promise<string> {
  const QRCode = (await import("qrcode")).default;
  return QRCode.toDataURL(shareUrl, {
    width: 320,
    margin: 1,
    color: { dark: "#000000", light: "#ffffff" },
  });
}

export function ShareButtons({
  shareUrl,
  imageUrl,
}: {
  shareUrl: string;
  imageUrl: string;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function toggleQr() {
    if (qr) {
      setQr(null);
      return;
    }
    const dataUrl = await makeQr(shareUrl);
    setQr(dataUrl);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — the URL bar is right above; stay silent.
    }
  }

  const btn = buttonVariants({ variant: "outline" });

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={copyLink} className={btn}>
          {copied ? "Copied!" : "Copy share link"}
        </button>
        <button type="button" onClick={toggleQr} aria-expanded={Boolean(qr)} className={btn}>
          {qr ? "Hide QR" : "Show QR"}
        </button>
        <a href={imageUrl} download className={btn}>
          Download share image
        </a>
      </div>
      {qr && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={qr}
          alt="QR code for this deck's share link"
          className="mt-3 h-40 w-40 rounded-md border bg-white p-2"
        />
      )}
    </div>
  );
}
