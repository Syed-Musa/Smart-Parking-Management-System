import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/utils/cn";

export function QRDisplay({ qrCodeBase64, ticketId, className, size = 176 }) {
  if (qrCodeBase64) {
    return (
      <div
        className={cn(
          "flex flex-col items-center rounded-xl border border-border/60 bg-white p-3 shadow-inner",
          className
        )}
      >
        <img
          src={`data:image/png;base64,${qrCodeBase64}`}
          alt="Parking pass QR"
          width={size}
          height={size}
          className="rounded-md"
        />
        <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-widest text-gray-600">
          Scan at exit
        </p>
      </div>
    );
  }

  if (!ticketId) return null;

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-xl border border-border/60 bg-white p-3 shadow-inner dark:bg-white",
        className
      )}
    >
      <QRCodeSVG value={ticketId} size={size} level="H" includeMargin={false} />
      <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-widest text-gray-600">
        Scan at exit
      </p>
    </div>
  );
}
