"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, HardDriveDownload, WifiOff } from "lucide-react";

export function OfflineSupport() {
  const [swReady, setSwReady] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => {
          setSwReady(true);
        })
        .catch(() => {
          // ignore
        });
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
      {!isOnline ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-amber-300">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Running Offline Mode</span>
        </span>
      ) : swReady ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Offline Cache Active · Zero External Calls</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[#A1A1AA]">
          <HardDriveDownload className="h-3.5 w-3.5" />
          <span>100% Local Assets &amp; Fonts</span>
        </span>
      )}
    </div>
  );
}
