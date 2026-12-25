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
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-amber-900">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Running Offline Mode</span>
        </span>
      ) : swReady ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B7D7C4] bg-[#EDF6F0] px-3 py-1 text-[#2F6F4E]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Offline Cache Active · Zero External Calls</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DACD] bg-[#F2EBE1] px-3 py-1 text-[#57534E]">
          <HardDriveDownload className="h-3.5 w-3.5" />
          <span>100% Local Assets &amp; Fonts</span>
        </span>
      )}
    </div>
  );
}
