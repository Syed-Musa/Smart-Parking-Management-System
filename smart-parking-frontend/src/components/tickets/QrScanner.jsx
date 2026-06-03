import { useEffect, useId, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { CameraOff } from "lucide-react";
import { cn } from "@/utils/cn";

const SCAN_COOLDOWN_MS = 2500;

export function QrScanner({ onScan, paused = false, className }) {
  const elementId = useId().replace(/:/g, "");
  const onScanRef = useRef(onScan);
  const lastScanRef = useRef({ text: "", at: 0 });

  onScanRef.current = onScan;

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (paused) return undefined;

    let scanner;
    const mountTimer = setTimeout(() => {
      scanner = new Html5QrcodeScanner(
        elementId,
        {
          fps: 10,
          qrbox: { width: 260, height: 260 },
          aspectRatio: 1,
          rememberLastUsedCamera: true,
          showTorchButtonIfSupported: true,
        },
        false
      );

      scanner.render(
        (decodedText) => {
          const now = Date.now();
          if (
            decodedText === lastScanRef.current.text &&
            now - lastScanRef.current.at < SCAN_COOLDOWN_MS
          ) {
            return;
          }
          lastScanRef.current = { text: decodedText, at: now };
          onScanRef.current(decodedText);
        },
        () => {}
      );

      setIsReady(true);
    }, 100);

    return () => {
      clearTimeout(mountTimer);
      if (scanner) {
        scanner.clear().catch(() => {});
      }
      setIsReady(false);
      lastScanRef.current = { text: "", at: 0 };
    };
  }, [elementId, paused]);

  return (
    <div className={cn("terminal-scanner relative overflow-hidden rounded-2xl", className)}>
      <div className="scanner-frame pointer-events-none absolute inset-0 z-10 rounded-2xl border-2 border-primary/40" />
      <div className="scanner-corners pointer-events-none absolute inset-0 z-10" />

      {!paused ? (
        <div
          id={elementId}
          className="min-h-[320px] w-full overflow-hidden rounded-2xl bg-black/90 [&_video]:rounded-xl"
        />
      ) : (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl bg-muted/30 p-8 text-center">
          <CameraOff className="h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Scanner paused</p>
        </div>
      )}

      {isReady && !paused && (
        <p className="absolute bottom-3 left-0 right-0 z-20 text-center text-xs font-medium text-white/80 drop-shadow">
          Align QR code within the frame
        </p>
      )}
    </div>
  );
}
