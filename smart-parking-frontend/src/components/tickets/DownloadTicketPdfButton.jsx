import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadTicketPdf } from "@/utils/ticketPdf";
import { cn } from "@/utils/cn";

export function DownloadTicketPdfButton({
  ticket,
  disabled,
  variant = "outline",
  size = "sm",
  className,
  label = "Download PDF",
}) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    if (!ticket) return;
    setIsGenerating(true);
    try {
      await downloadTicketPdf(ticket);
      toast.success("Parking pass PDF downloaded");
    } catch {
      toast.error("Could not generate PDF. Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={disabled || isGenerating || !ticket}
      className={cn("gap-1.5", className)}
      onClick={handleDownload}
    >
      {isGenerating ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <FileDown className="h-3.5 w-3.5" />
      )}
      {isGenerating ? "Generating…" : label}
    </Button>
  );
}
