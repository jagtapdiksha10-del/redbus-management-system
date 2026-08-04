import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, AlertTriangle, Calendar, MapPin, 
  User, ShieldCheck, Printer, Star, StarOff, 
  Trash2, XCircle, DollarSign, RotateCcw, AlertCircle, Loader2,
  Download, Bus, ArrowRight, Share2, Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Booking } from '../types';
import { generateTicketPDF } from '../utils/pdfGenerator';

interface TicketViewProps {
  booking: Booking;
  onCancelSuccess: () => void;
  onClose: () => void;
}

export default function TicketView({ booking, onCancelSuccess, onClose }: TicketViewProps) {
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState<string | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Trigger celebration confetti on view load if confirmed
  useEffect(() => {
    if (booking.bookingStatus === 'Confirmed') {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E50914', '#FF7A00', '#10B981', '#ffffff']
      });
    }
  }, [booking.id]);

  const handleSubmitReview = async () => {
    if (!comment.trim()) return;
    setSubmittingReview(true);

    try {
      const response = await fetch('/api/reviews/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: booking.userId,
          userName: booking.passengerDetails[0]?.name || "Anonymous Traveller",
          busId: "bus-1",
          rating,
          comment
        })
      });
      const data = await response.json();
      if (data.success) {
        setReviewSuccess(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCancelTicket = async () => {
    setCancelling(true);
    try {
      const response = await fetch(`/api/bookings/${booking.id}/cancel`, {
        method: 'POST'
      });
      const data = await response.json();
      if (data.success) {
        setCancelSuccessMsg(`Ticket Cancelled! ₹${booking.amountPaid - 150} refunded back to your RedBus Wallet.`);
        setTimeout(() => {
          onCancelSuccess();
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCancelling(false);
      setShowConfirmCancel(false);
    }
  };

  const handlePrintOrDownload = async () => {
    setGeneratingPdf(true);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });
    try {
      await generateTicketPDF(booking, 'ticket-pass-card');
    } catch (err) {
      console.error('PDF generation error, opening print window', err);
      window.print();
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleShareWhatsApp = () => {
    const text = `RedBus Master Boarding Ticket\nPNR: ${booking.pnr}\nRoute: ${booking.boardingPoint} ➔ ${booking.droppingPoint}\nTravel Date: ${booking.travelDate}\nSeats: ${booking.seatNumbers.join(', ')}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="bg-zinc-950/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 max-w-2xl mx-auto shadow-2xl relative overflow-hidden backdrop-blur-xl">
      {/* Background Foil Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Decorative Cutout Circles for Boarding Pass */}
      <div className="absolute top-1/2 -left-4 w-8 h-8 bg-zinc-900 rounded-full border border-zinc-800 z-10 hidden sm:block" />
      <div className="absolute top-1/2 -right-4 w-8 h-8 bg-zinc-900 rounded-full border border-zinc-800 z-10 hidden sm:block" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-800/80 pb-5 relative z-20">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-red-600/20 text-red-500 border border-red-500/30 flex items-center justify-center">
              <Bus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>RedBus Luxury Pass</span>
                {booking.bookingStatus === 'Confirmed' && (
                  <span className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> VERIFIED
                  </span>
                )}
              </h3>
              <p className="text-xs text-zinc-400 font-mono">PNR: <span className="text-zinc-100 font-bold">{booking.pnr}</span></p>
            </div>
          </div>
        </div>

        {/* Top Control Buttons */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={handleShareWhatsApp}
            className="p-2.5 bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800/60 rounded-xl transition-all cursor-pointer"
            title="Share on WhatsApp"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={handlePrintOrDownload}
            disabled={generatingPdf}
            id="print-ticket-btn"
            className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950/40 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            title="Download Official PDF Ticket"
          >
            {generatingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">{generatingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
          <button
            onClick={onClose}
            className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs rounded-xl font-bold cursor-pointer transition-all"
          >
            Close
          </button>
        </div>
      </div>

      {/* Main Ticket Pass Body */}
      <div id="ticket-pass-card" className="bg-zinc-900/80 border border-zinc-800/80 rounded-2xl p-5 space-y-6 relative z-20 shadow-inner">
        {/* Route Header Banner */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-zinc-500 uppercase font-extrabold tracking-widest block">From Boarding Terminal</span>
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-red-500" />
              <span>{booking.boardingPoint}</span>
            </h4>
            <p className="text-[11px] text-zinc-400 font-mono">Dep: 21:00 PM</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-24 h-0.5 bg-gradient-to-r from-red-600 via-orange-500 to-emerald-500 relative">
              <Bus className="w-4 h-4 text-white bg-zinc-950 p-0.5 rounded-full border border-zinc-700 absolute -top-2 left-1/2 -translate-x-1/2" />
            </div>
            <span className="text-[9px] font-mono text-zinc-500 mt-2 font-bold uppercase tracking-wider">Scania 2x1 AC Sleeper</span>
          </div>

          <div className="space-y-1 text-right">
            <span className="text-[10px] font-mono text-zinc-500 uppercase font-extrabold tracking-widest block">To Destination Terminal</span>
            <h4 className="text-sm font-bold text-white flex items-center justify-end gap-1.5">
              <span>{booking.droppingPoint}</span>
              <MapPin className="w-4 h-4 text-emerald-400" />
            </h4>
            <p className="text-[11px] text-zinc-400 font-mono">Arr: 05:30 AM (Next Day)</p>
          </div>
        </div>

        {/* Grid info: Passenger, Date, Seats, Digital Barcode Pass */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Passenger & Journey Specs */}
          <div className="md:col-span-8 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-850">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider font-mono block">Travel Date</span>
                <p className="text-xs text-white font-bold font-mono flex items-center gap-1.5 mt-1">
                  <Calendar className="w-3.5 h-3.5 text-red-500" />
                  <span>{booking.travelDate}</span>
                </p>
              </div>

              <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-850">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider font-mono block">Seat Berths</span>
                <p className="text-xs text-red-400 font-extrabold font-mono mt-1">
                  Seats: {booking.seatNumbers.join(", ")}
                </p>
              </div>
            </div>

            {/* Occupants List */}
            <div className="p-3.5 bg-zinc-950/90 rounded-xl border border-zinc-850 space-y-2">
              <span className="text-[10px] text-zinc-500 uppercase font-extrabold tracking-wider block font-mono border-b border-zinc-850 pb-1">
                Passenger Directory
              </span>
              {booking.passengerDetails.map((pass, i) => (
                <div key={i} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2 text-zinc-200 font-medium">
                    <User className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{pass.name}</span>
                    <span className="text-zinc-500 text-[11px]">({pass.age}, {pass.gender})</span>
                  </div>
                  <span className="bg-red-950/80 border border-red-800 text-red-200 text-[10px] font-bold px-2 py-0.5 rounded-md font-mono">
                    Seat {pass.seatNumber}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Barcode & Security Shield Display */}
          <div className="md:col-span-4 bg-zinc-950 p-4 rounded-xl border border-zinc-850 flex flex-col items-center justify-center text-center space-y-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-[10px] font-mono font-bold uppercase">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Digital Verification</span>
            </div>

            {/* Barcode Graphic */}
            <div className="w-full pt-2 flex flex-col items-center space-y-1">
              <div className="h-12 w-40 bg-gradient-to-r from-zinc-100 via-zinc-900 to-zinc-100 opacity-90 rounded-md p-1" style={{
                backgroundImage: 'repeating-linear-gradient(90deg, #000, #000 3px, #fff 3px, #fff 6px)'
              }} />
              <span className="text-[10px] font-mono text-zinc-400 font-extrabold tracking-widest">{booking.pnr}</span>
            </div>
            <span className="text-[9px] text-zinc-500 font-mono">Scan barcode at terminal</span>
          </div>
        </div>
      </div>

      {/* Financial transaction summary & Cancel button */}
      <div className="border-t border-zinc-800/80 pt-4 flex flex-wrap justify-between items-center gap-3 relative z-20">
        <div className="text-xs text-zinc-400">
          <span>Total Fare Paid: </span>
          <strong className="text-emerald-400 font-mono text-base font-black ml-1">₹{booking.amountPaid}</strong>
          <span className="text-[10px] text-zinc-500 block font-mono">Transaction via {booking.paymentMethod}</span>
        </div>

        {/* Cancellation Controls */}
        {booking.bookingStatus === 'Confirmed' && (
          <div className="flex flex-col items-end gap-2">
            {cancelSuccessMsg ? (
              <div className="p-2.5 bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-xs rounded-xl font-bold font-mono">
                {cancelSuccessMsg}
              </div>
            ) : showConfirmCancel ? (
              <div className="p-3.5 bg-red-950/90 border border-red-800 rounded-2xl space-y-2 text-right max-w-xs shadow-2xl">
                <p className="text-[11px] text-red-200 font-medium">
                  Cancel ticket? ₹150 cancellation fee applies. ₹{Math.max(0, booking.amountPaid - 150)} will be refunded instantly to your RedBus Wallet.
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowConfirmCancel(false)}
                    className="px-3 py-1 bg-zinc-900 border border-zinc-700 text-zinc-300 text-[11px] rounded-lg font-bold hover:text-white cursor-pointer"
                  >
                    Keep Ticket
                  </button>
                  <button
                    onClick={handleCancelTicket}
                    disabled={cancelling}
                    id="confirm-cancel-ticket-btn"
                    className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    {cancelling ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                    <span>Confirm Refund</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirmCancel(true)}
                id="cancel-ticket-trigger-btn"
                className="px-4 py-2 bg-red-950/30 border border-red-900/50 hover:bg-red-900/80 hover:text-white text-red-400 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Cancel Ticket</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Review Box */}
      {booking.bookingStatus === 'Completed' && (
        <div className="border-t border-zinc-800/80 pt-5 space-y-3 relative z-20">
          <h4 className="text-xs font-extrabold text-zinc-200 uppercase tracking-wider font-mono">Rate Operator Experience</h4>
          
          {reviewSuccess ? (
            <div className="p-3 bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 text-xs rounded-xl font-bold">
              Thank you! Your feedback has been verified and posted.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map(val => (
                  <button
                    key={val}
                    onClick={() => setRating(val)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    {val <= rating ? (
                      <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ) : (
                      <StarOff className="w-5 h-5 text-zinc-600" />
                    )}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share feedback on cleanliness, AC temperature or punctuality..."
                  className="flex-1 bg-zinc-900 text-zinc-200 px-3.5 py-2.5 rounded-xl border border-zinc-800 text-xs outline-none placeholder:text-zinc-600 focus:border-red-500 font-mono"
                />
                <button
                  onClick={handleSubmitReview}
                  disabled={submittingReview}
                  className="px-4 py-2.5 bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-md"
                >
                  Submit
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
