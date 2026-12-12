"use client";

import { useEffect, useRef, useState } from "react";

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export function Avatar({ name, url, big }: { name: string; url?: string | null; big?: boolean }) {
  const [broken, setBroken] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // A photo can fail before React attaches onError (it was in the server HTML), so check once on mount too.
  useEffect(() => {
    const el = img.current;
    if (el && el.complete && el.naturalWidth === 0) setBroken(true);
  }, []);
  const cls = big ? "avatar big" : "avatar";
  if (url && !broken) {
    // Plain <img>: the photos live on the event platform's CDN and need no optimisation here.
    // eslint-disable-next-line @next/next/no-img-element
    return <img ref={img} className={cls} src={url} alt="" onError={() => setBroken(true)} />;
  }
  return (
    <span className={cls} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
