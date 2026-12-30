import { useState } from "react";
import { Button } from "@/components/fabricui/button";
import { Input } from "@/components/fabricui/input";

const QUALITIES = ["Best", "1080p", "720p", "480p"] as const;

export default function App() {
  const [url, setUrl] = useState("");
  const [quality, setQuality] = useState<(typeof QUALITIES)[number]>("Best");

  return (
    <main className="grid min-h-dvh place-items-center bg-[var(--fabric-page)] px-4 text-[var(--fabric-text)]">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[var(--fabric-panel)] p-6">
        <h1 className="text-balance text-xl font-medium">Yaz</h1>
        <p className="mt-2 text-pretty text-sm text-[var(--fabric-text-mid)]">
          Paste a video or direct file URL. Yaz will prepare it for download.
        </p>

        <form className="mt-6 flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
          <div className="flex flex-col gap-2">
            <label htmlFor="url" className="text-xs font-medium text-[var(--fabric-text-mid)]">
              URL
            </label>
            <Input
              id="url"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://..."
              value={url}
              onChange={(event) => setUrl(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="quality" className="text-xs font-medium text-[var(--fabric-text-mid)]">
              Quality
            </label>
            <select
              id="quality"
              value={quality}
              onChange={(event) => setQuality(event.target.value as (typeof QUALITIES)[number])}
              className="h-9 rounded-lg border border-white/10 bg-[var(--fabric-raised)] px-3 text-sm text-[var(--fabric-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/45"
            >
              {QUALITIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <Button size="lg" disabled aria-describedby="download-status">
            Download
          </Button>
          <p id="download-status" className="text-xs text-[var(--fabric-text-dim)]">
            Downloading is coming soon.
          </p>
        </form>
      </div>
    </main>
  );
}
