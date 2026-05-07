import jsPDF from 'jspdf';

export interface ReceiptData {
  receiptNumber: string;
  items: Array<{ name: string; price: number; quantity: number }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card';
  cashReceived?: number;
  cashChange?: number;
  date: Date;
}

export function generateReceiptPDF(data: ReceiptData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, 180], // receipt width
  });

  const pageW = 80;
  let y = 8;

  const center = (text: string, fontSize: number, bold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const w = doc.getTextWidth(text);
    doc.text(text, (pageW - w) / 2, y);
    y += fontSize * 0.45 + 1.5;
  };

  const left = (text: string, fontSize = 8, bold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.text(text, 5, y);
    y += fontSize * 0.45 + 1.5;
  };

  const rightAligned = (label: string, value: string, fontSize = 8, bold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.text(label, 5, y);
    const vw = doc.getTextWidth(value);
    doc.text(value, pageW - 5 - vw, y);
    y += fontSize * 0.45 + 1.5;
  };

  const dashes = () => {
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text('- '.repeat(32), 5, y);
    y += 4;
  };

  // ── Header ──
  center('MARTE', 14, true);
  center('Premium Tech Store', 7);
  center('თბილისი, ქართველთა ქ. 4', 7);
  center('ს/კ: 405123456  |  0322 12 12 12', 7);
  y += 2;

  dashes();

  center('FISCAL RECEIPT / ფისკალური ქვითარი', 7, true);
  y += 1;
  left(`ქვ. №: ${data.receiptNumber}`, 7);
  left(`თარიღი: ${data.date.toLocaleString('ka-GE')}`, 7);
  y += 1;

  dashes();

  // ── Items ──
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('პროდუქტი', 5, y);
  const qHdr = 'რ-ბა';
  doc.text(qHdr, 44, y);
  const priceHdr = 'ფასი';
  const phw = doc.getTextWidth(priceHdr);
  doc.text(priceHdr, pageW - 5 - phw, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  for (const item of data.items) {
    const lineTotal = (item.price * item.quantity).toFixed(2) + ' ₾';
    const nameLines = doc.splitTextToSize(item.name, 36);
    doc.text(nameLines, 5, y);
    doc.text(String(item.quantity), 44, y);
    const ltw = doc.getTextWidth(lineTotal);
    doc.text(lineTotal, pageW - 5 - ltw, y);
    y += nameLines.length * 3.5 + 1;
  }

  dashes();

  // ── Totals ──
  rightAligned('ჯამი:', data.subtotal.toFixed(2) + ' ₾');
  rightAligned('დღგ (18%):', data.tax.toFixed(2) + ' ₾');
  y += 1;

  doc.setDrawColor(150, 100, 241);
  doc.line(5, y, pageW - 5, y);
  y += 2;

  rightAligned('სულ:', data.total.toFixed(2) + ' ₾', 10, true);
  y += 2;

  rightAligned('გადახდა:', data.paymentMethod === 'cash' ? 'ნაღდი ფული' : 'ბარათი');

  if (data.paymentMethod === 'cash' && data.cashReceived) {
    rightAligned('მიღებული:', data.cashReceived.toFixed(2) + ' ₾');
    rightAligned('ხურდა:', (data.cashChange ?? 0).toFixed(2) + ' ₾');
  }

  dashes();

  // ── Footer ──
  center('გმადლობთ შეძენისთვის!', 8, true);
  center('www.marte.ge', 7);
  y += 2;
  center('This is a simplified receipt.', 6);
  center('Official fiscal receipt from device.', 6);

  // Barcode placeholder (visual only)
  y += 3;
  doc.setFillColor(0, 0, 0);
  let bx = 10;
  for (let i = 0; i < 30; i++) {
    const w = Math.random() > 0.5 ? 1.2 : 0.6;
    doc.rect(bx, y, w, 8, 'F');
    bx += w + (Math.random() > 0.5 ? 1 : 0.5);
  }
  y += 10;
  center(data.receiptNumber, 6);

  doc.save(`marte-receipt-${data.receiptNumber}.pdf`);
}
