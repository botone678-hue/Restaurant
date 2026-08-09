import { jsPDF } from 'jspdf';
import { Booking } from '../types';
import { BUSINESS_INFO } from '../data/initialData';

export function generatePDFReceipt(booking: Booking) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, 160], // Ticket-stub / receipt roll aspect ratio
  });

  const width = 80;
  let y = 10;

  // Outer border / Perforated Frame
  doc.setDrawColor(184, 146, 61); // Brass color
  doc.setLineWidth(0.5);
  doc.rect(4, 4, width - 8, 152);

  // Header - Supreme Brand
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(13, 27, 20); // Dark Forest
  doc.text('SUPREME RESTAURANT', width / 2, y, { align: 'center' });
  
  y += 5;
  doc.setFontSize(9);
  doc.text('& ACCOMMODATION', width / 2, y, { align: 'center' });

  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(91, 107, 79); // Moss
  doc.text(BUSINESS_INFO.location, width / 2, y, { align: 'center' });

  y += 3.5;
  doc.text(`Email: ${BUSINESS_INFO.email}`, width / 2, y, { align: 'center' });

  // Dashed Line Divider
  y += 4;
  doc.setDrawColor(184, 146, 61);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(8, y, width - 8, y);
  doc.setLineDashPattern([], 0);

  // Receipt Title & Ref
  y += 5;
  doc.setFont('courier', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(107, 30, 43); // Burgundy
  doc.text('OFFICIAL M-PESA RECEIPT', width / 2, y, { align: 'center' });

  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(28, 28, 26); // Charcoal
  doc.text(`REF: ${booking.referenceCode}`, 8, y);

  y += 4.5;
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.text(`DATE: ${new Date(booking.createdAt).toLocaleDateString()}`, 8, y);
  doc.text(`TIME: ${new Date(booking.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, width - 8, y, { align: 'right' });

  // Customer Details
  y += 5;
  doc.line(8, y, width - 8, y);
  y += 4.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('GUEST DETAILS:', 8, y);

  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${booking.guestName}`, 8, y);
  y += 3.5;
  doc.text(`Phone: ${booking.phone}`, 8, y);

  if (booking.bookingType) {
    y += 3.5;
    doc.text(`Category: ${booking.bookingType.toUpperCase()}`, 8, y);
  }

  // Reservation Item Box
  y += 5;
  doc.setFillColor(243, 239, 228); // Ivory fill
  doc.rect(8, y, width - 16, 16, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('RESERVATION / ORDER:', 10, y + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(booking.itemTitle.length > 32 ? booking.itemTitle.substring(0, 32) + '...' : booking.itemTitle, 10, y + 9);
  doc.text(`Date of Service: ${booking.date}`, 10, y + 13);

  y += 20;

  // Payment Breakdown Table
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.text('PAYMENT DETAILS:', 8, y);

  y += 4.5;
  doc.setFont('courier', 'normal');
  doc.text(`Method:`, 8, y);
  doc.text(booking.paymentMethod === 'mpesa_paybill' ? 'M-Pesa Paybill' : 'M-Pesa Till', width - 8, y, { align: 'right' });

  if (booking.mpesaCode) {
    y += 4;
    doc.text(`M-Pesa Code:`, 8, y);
    doc.setFont('courier', 'bold');
    doc.text(booking.mpesaCode, width - 8, y, { align: 'right' });
    doc.setFont('courier', 'normal');
  }

  y += 4;
  doc.text(`Verification Status:`, 8, y);
  doc.setFont('courier', 'bold');
  doc.setTextColor(20, 42, 31); // Forest
  doc.text('VERIFIED & PAID', width - 8, y, { align: 'right' });
  doc.setTextColor(28, 28, 26);

  y += 5;
  doc.setLineWidth(0.3);
  doc.line(8, y, width - 8, y);

  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('TOTAL PAID:', 8, y);
  doc.text(`KES ${booking.amountKES.toLocaleString()}`, width - 8, y, { align: 'right' });

  // Verification stamp info
  y += 7;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 100, 100);
  doc.text(`Verified By: ${booking.verifiedBy || 'Supreme Manager (Victor Wekesa)'}`, 8, y);
  y += 3.5;
  doc.text(`Verified At: ${booking.verifiedAt ? new Date(booking.verifiedAt).toLocaleString() : new Date().toLocaleString()}`, 8, y);

  // Footer stamp
  y += 8;
  doc.setDrawColor(20, 42, 31);
  doc.setLineWidth(0.4);
  doc.rect(20, y, width - 40, 8);
  doc.setFont('courier', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(20, 42, 31);
  doc.text('★ SUPREME STAMP VERIFIED ★', width / 2, y + 5.5, { align: 'center' });

  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(120, 120, 120);
  doc.text('Karibu Supreme Restaurant & Accommodation, Annex Eldoret!', width / 2, y, { align: 'center' });

  // Save PDF
  doc.save(`SUPREME-RECEIPT-${booking.referenceCode}.pdf`);
}
