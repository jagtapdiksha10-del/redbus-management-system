import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Booking } from '../types';

export async function generateTicketPDF(booking: Booking, elementId?: string) {
  // Attempt canvas snapshot if element provided
  if (elementId) {
    const el = document.getElementById(elementId);
    if (el) {
      try {
        const canvas = await html2canvas(el, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#09090b',
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        });
        const imgWidth = 190;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 10, 15, imgWidth, imgHeight);
        pdf.save(`RedBus_Ticket_${booking.pnr}.pdf`);
        return;
      } catch (err) {
        console.warn('html2canvas snapshot failed, using vector PDF generator', err);
      }
    }
  }

  // Pure Vector PDF Document Generation
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Top Red Header Banner
  doc.setFillColor(229, 9, 20); // #E50914 RedBus Red
  doc.rect(0, 0, 210, 30, 'F');

  // App Logo & Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('RedBus Master', 14, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('OFFICIAL E-TICKET & BOARDING PASS', 130, 20);

  // PNR & Verification Box
  doc.setDrawColor(220, 220, 225);
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(14, 38, 182, 25, 3, 3, 'FD');

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('PNR NUMBER', 20, 47);

  doc.setTextColor(229, 9, 20);
  doc.setFontSize(15);
  doc.text(booking.pnr, 20, 56);

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.text('STATUS', 85, 47);

  doc.setTextColor(16, 185, 129); // Emerald
  doc.setFontSize(12);
  doc.text(booking.bookingStatus.toUpperCase(), 85, 56);

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.text('JOURNEY DATE', 145, 47);

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(12);
  doc.text(booking.travelDate, 145, 56);

  // Route Section
  doc.setLineWidth(0.4);
  doc.setDrawColor(220, 220, 220);
  doc.line(14, 70, 196, 70);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 100, 100);
  doc.text('ROUTE DETAILS', 14, 78);

  doc.setFontSize(13);
  doc.setTextColor(20, 20, 20);
  doc.text(`${booking.boardingPoint}`, 14, 88);
  doc.setTextColor(229, 9, 20);
  doc.text('═════►', 85, 88);
  doc.setTextColor(20, 20, 20);
  doc.text(`${booking.droppingPoint}`, 130, 88);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Scheduled Departure: 21:00 PM', 14, 95);
  doc.text('Expected Arrival: 05:30 AM (Next Day)', 130, 95);

  // Passenger Table
  doc.line(14, 102, 196, 102);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 100, 100);
  doc.text('PASSENGER DIRECTORY', 14, 110);

  // Table header background
  doc.setFillColor(240, 242, 245);
  doc.rect(14, 115, 182, 8, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(50, 50, 50);
  doc.text('Passenger Name', 18, 120.5);
  doc.text('Age / Gender', 95, 120.5);
  doc.text('Seat Berth', 155, 120.5);

  let curY = 129;
  booking.passengerDetails.forEach((p, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 30, 30);
    doc.text(`${idx + 1}. ${p.name}`, 18, curY);
    doc.text(`${p.age} Yrs, ${p.gender}`, 95, curY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(229, 9, 20);
    doc.text(`Seat ${p.seatNumber}`, 155, curY);
    curY += 8;
  });

  // Payment Breakdown
  doc.line(14, curY + 2, 196, curY + 2);
  curY += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 100, 100);
  doc.text('PAYMENT SUMMARY', 14, curY);

  curY += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(20, 20, 20);
  doc.text(`Total Amount Paid: ₹${booking.amountPaid}`, 14, curY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`Payment Gateway: ${booking.paymentMethod}`, 120, curY);

  // Barcode / Digital Code Box
  curY += 14;
  doc.setFillColor(250, 250, 250);
  doc.setDrawColor(220, 220, 220);
  doc.roundedRect(14, curY, 182, 32, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(50, 50, 50);
  doc.text('DIGITAL TERMINAL VERIFICATION BARCODE', 20, curY + 8);

  // Draw crisp barcode lines
  doc.setFillColor(0, 0, 0);
  let barX = 20;
  const barY = curY + 12;
  const pnrSeed = booking.pnr || 'REDBUS123';
  for (let i = 0; i < 55; i++) {
    const charCode = pnrSeed.charCodeAt(i % pnrSeed.length) + i;
    const barWidth = (charCode % 2 === 0) ? 2 : 1;
    doc.rect(barX, barY, barWidth, 12, 'F');
    barX += barWidth + (i % 3 === 0 ? 1.5 : 1);
  }

  doc.setFontSize(8);
  doc.setFont('courier', 'bold');
  doc.setTextColor(80, 80, 80);
  doc.text(`* PNR: ${booking.pnr} *`, 20, curY + 28);

  // Boarding Guidelines
  curY += 40;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(229, 9, 20);
  doc.text('IMPORTANT TRAVEL GUIDELINES:', 14, curY);

  curY += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(70, 70, 70);
  doc.text('1. Please carry an official Govt Photo ID (Aadhaar / Driving License / Passport / PAN Card).', 14, curY);
  doc.text('2. Arrive at the boarding terminal at least 15 minutes prior to scheduled departure time.', 14, curY + 5);
  doc.text('3. Show this E-Ticket PDF or digital barcode pass on your mobile device at boarding.', 14, curY + 10);
  doc.text('4. For live GPS tracking and 24x7 customer support, call 1800-102-RED.', 14, curY + 15);

  // Footer note
  doc.setFontSize(7);
  doc.setTextColor(160, 160, 160);
  doc.text(`RedBus Master Secure Ticket Engine • Downloaded on ${new Date().toLocaleString()}`, 14, 285);

  doc.save(`RedBus_Ticket_${booking.pnr}.pdf`);
}
