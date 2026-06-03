import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { formatDateTime } from "@/utils/format";

async function getQrDataUrl(ticket) {
  const ticketId = ticket.ticketId ?? ticket.id;
  if (!ticketId) {
    throw new Error("Ticket ID is required for QR code");
  }

  if (ticket.qrCode) {
    const raw = ticket.qrCode.replace(/^data:image\/\w+;base64,/, "");
    return `data:image/png;base64,${raw}`;
  }

  return QRCode.toDataURL(String(ticketId), {
    width: 512,
    margin: 2,
    errorCorrectionLevel: "H",
  });
}

/**
 * Generates and downloads a printable parking pass PDF (user paid pass or admin walk-in).
 */
export async function downloadTicketPdf(ticket) {
  if (!ticket) {
    throw new Error("No ticket data");
  }

  const ticketId = ticket.ticketId ?? ticket.id;
  const vehicleNumber = ticket.vehicleNumber ?? "—";
  const slotNumber = ticket.slotNumber ?? "—";
  const entryTime = ticket.entryTime ? formatDateTime(ticket.entryTime) : "—";
  const amount =
    ticket.amount != null && ticket.amount !== ""
      ? `₹${Number(ticket.amount).toFixed(2)}`
      : null;

  const qrImage = await getQrDataUrl(ticket);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [100, 175],
  });

  const pageWidth = 100;
  let y = 12;

  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, pageWidth, 22, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("Smart Parking", pageWidth / 2, 10, { align: "center" });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Entry Pass", pageWidth / 2, 16, { align: "center" });

  y = 30;
  doc.setTextColor(40, 40, 40);

  const row = (label, value) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(label, 12, y);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    const lines = doc.splitTextToSize(String(value), pageWidth - 24);
    doc.text(lines, 12, y + 4.5);
    y += 4.5 + lines.length * 5 + 4;
  };

  row("Ticket ID", ticketId);
  row("Vehicle", vehicleNumber);
  row("Parking bay", slotNumber);
  row("Entry time", entryTime);
  if (amount) {
    row("Entry fee", amount);
  }

  const qrSize = 52;
  const qrX = (pageWidth - qrSize) / 2;
  doc.setDrawColor(220, 220, 220);
  doc.roundedRect(qrX - 2, y - 2, qrSize + 4, qrSize + 4, 2, 2, "S");
  doc.addImage(qrImage, "PNG", qrX, y, qrSize, qrSize);
  y += qrSize + 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90, 90, 90);
  doc.text("Scan this QR code at the exit gate", pageWidth / 2, y, { align: "center" });
  y += 5;
  doc.text("Keep this PDF for your records", pageWidth / 2, y, { align: "center" });

  const safeName = String(ticketId).replace(/[^a-zA-Z0-9-_]/g, "_");
  doc.save(`parking-pass-${safeName}.pdf`);
}
