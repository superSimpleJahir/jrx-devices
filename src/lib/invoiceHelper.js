import { jsPDF } from 'jspdf';

export function generateInvoicePDF(sale) {
  if (typeof window === 'undefined') return;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Colors
  const primaryColor = [79, 70, 229]; // Indigo-600 (JRX Brand)
  const darkColor = [30, 41, 59]; // Slate-800
  const lightGrey = [244, 244, 245]; // Zinc-100
  const borderColor = [228, 228, 231]; // Zinc-200
  const textGrey = [113, 113, 122]; // Zinc-500

  // Fonts Setup
  doc.setFont("helvetica", "normal");

  // --- HEADER SECTION ---
  // Shop Title
  doc.setFontSize(26);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont("helvetica", "bold");
  doc.text("JRX Devices", 20, 25);

  // Shop Subtitle
  doc.setFontSize(10);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(textGrey[0], textGrey[1], textGrey[2]);
  doc.text("Premium Mobile Phones & Electronics Gadget B2B/B2C Partner", 20, 31);

  // Shop Contact
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  doc.text("Level-4, Haji Nur-A-Alam Tower,", 20, 37);
  doc.text("Gazipur Chowrasta, Gazipur", 20, 42);
  doc.text("Mobile: +880 1712-345678, +880 1912-345678", 20, 47);

  // Invoice Title Right Aligned
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  doc.text("RETAIL MEMO", 190, 25, { align: "right" });

  // Invoice Meta Right Aligned
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`Invoice No: ${sale.invoiceNumber}`, 190, 34, { align: "right" });
  doc.text(`Date: ${new Date(sale.saleDate || sale.createdAt).toLocaleDateString('en-GB')}`, 190, 40, { align: "right" });
  doc.text(`Payment: ${sale.paymentMethod}`, 190, 46, { align: "right" });

  // Draw separator line
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.5);
  doc.line(20, 52, 190, 52);

  // --- CUSTOMER DETAILS SECTION ---
  doc.setFontSize(10.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("BILL TO (CUSTOMER):", 20, 60);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  
  doc.text(`Customer Name: ${sale.customerName}`, 20, 66);
  if (sale.customerShopName) {
    doc.text(`Shop Name: ${sale.customerShopName}`, 20, 72);
  }
  doc.text(`Phone Number: ${sale.customerPhone}`, 20, sale.customerShopName ? 78 : 72);
  doc.text(`Address: ${sale.customerAddress}`, 20, sale.customerShopName ? 84 : 78);

  const tableStartY = sale.customerShopName ? 92 : 86;

  // --- ITEMS TABLE ---
  // Table Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(20, tableStartY, 170, 8, "F");

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("Sl.", 23, tableStartY + 5.5);
  doc.text("Brand & Model", 32, tableStartY + 5.5);
  doc.text("IMEI Number(s)", 95, tableStartY + 5.5);
  doc.text("Selling Price (BDT)", 190, tableStartY + 5.5, { align: "right" });

  // Table Body
  doc.setFont("helvetica", "normal");
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  let currentY = tableStartY + 8;
  
  sale.items.forEach((item, index) => {
    // Alternating background
    if (index % 2 === 1) {
      doc.setFillColor(lightGrey[0], lightGrey[1], lightGrey[2]);
      doc.rect(20, currentY, 170, 12, "F");
    }
    
    // Draw borders
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.rect(20, currentY, 170, 12);

    doc.setFont("helvetica", "normal");
    doc.text((index + 1).toString(), 23, currentY + 7.5);
    doc.text(`${item.brand} ${item.model}`, 32, currentY + 7.5);
    
    // Format IMEI display (IMEI1 and IMEI2 if exists)
    const imeiText = `IMEI 1: ${item.imei1}${item.imei2 ? `\nIMEI 2: ${item.imei2}` : ''}`;
    doc.setFontSize(8.5);
    doc.text(imeiText, 95, currentY + 5.0);
    
    doc.setFontSize(9.5);
    doc.text(`Tk ${item.actualPrice.toLocaleString('en-IN')}`, 190, currentY + 7.5, { align: "right" });

    currentY += 12;
  });

  // --- CALCULATION BLOCK ---
  const calcStartY = currentY + 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Subtotal:", 140, calcStartY);
  doc.text(`Tk ${sale.subTotal.toLocaleString('en-IN')}`, 190, calcStartY, { align: "right" });

  doc.text("Discount:", 140, calcStartY + 6);
  doc.text(`Tk ${sale.discount.toLocaleString('en-IN')}`, 190, calcStartY + 6, { align: "right" });

  // Grand Total banner
  doc.setFillColor(lightGrey[0], lightGrey[1], lightGrey[2]);
  doc.rect(130, calcStartY + 10, 60, 8, "F");
  
  doc.setFont("helvetica", "bold");
  doc.text("Grand Total:", 135, calcStartY + 15.5);
  doc.text(`Tk ${sale.grandTotal.toLocaleString('en-IN')}`, 190, calcStartY + 15.5, { align: "right" });

  // --- TERMS AND CONDITIONAL FOOTER ---
  const footerStartY = calcStartY + 32;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  doc.text("Terms & Conditions:", 20, footerStartY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(textGrey[0], textGrey[1], textGrey[2]);
  doc.text("1. All sales are final and items verified with authentic IMEI mappings.", 20, footerStartY + 5);
  doc.text("2. replacement warranty only applies to select models under manufacturer policies.", 20, footerStartY + 9);
  doc.text("3. This receipt is required as proof of purchase for any future claims or inquiries.", 20, footerStartY + 13);

  // Signatures
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  
  // Customer Signature Line
  doc.line(20, footerStartY + 35, 65, footerStartY + 35);
  doc.text("Customer Signature", 29, footerStartY + 40);

  // Authorized Signature Line
  doc.line(145, footerStartY + 35, 190, footerStartY + 35);
  doc.text("Authorized Signature", 150, footerStartY + 40);

  // Bottom Center thank you
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("Thank you for shopping with JRX Devices!", 105, footerStartY + 50, { align: "center" });

  // Save the PDF
  doc.save(`${sale.invoiceNumber}_${sale.customerName.replace(/\s+/g, '_')}.pdf`);
  
  // Also trigger window print dialog by opening PDF in background iframe
  try {
    const string = doc.output('bloburl');
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = string;
    document.body.appendChild(iframe);
    
    // Wait a brief second to load PDF then print
    setTimeout(() => {
      iframe.contentWindow.print();
    }, 500);
  } catch (err) {
    console.error("Print dialog print error:", err);
  }
}
