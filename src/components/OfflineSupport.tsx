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
          // Service worker registration failed silently
        });
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
      {!isOnline ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C882] bg-[#FEF3DC] px-3 py-1 text-[#7A4407]">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Running Offline Mode</span>
        </span>
      ) : swReady ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B5D2BC] bg-[#EEF6F0] px-3 py-1 text-[#1F5132]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Offline Cache Active · Zero External Calls</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3 py-1 text-[#3D2D25]">
          <HardDriveDownload className="h-3.5 w-3.5" />
          <span>100% Local Assets &amp; Fonts</span>
        </span>
      )}
    </div>
  );
}
