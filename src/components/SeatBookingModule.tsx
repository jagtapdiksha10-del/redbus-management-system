import React, { useState, useEffect } from 'react';
import { 
  Bus, UserCheck, CreditCard, ChevronRight, CheckCircle2, 
  MapPin, Ticket, AlertCircle, ShoppingBag, ArrowLeft, Loader2,
  Bed, Armchair, Filter, Check, X, Sparkles, Shield, Info, Lock, User
} from 'lucide-react';
import { Bus as BusType, SavedPassenger, Coupon } from '../types';
import { PAYMENT_METHODS } from '../assetsData';

export interface SeatItem {
  id: string;
  deck: 'Lower' | 'Upper';
  row: number;
  col: 'left' | 'right-aisle' | 'right-window';
  position: 'Window' | 'Aisle';
  berthType: 'Sleeper' | 'Seater';
  type: 'Single' | 'Double';
  price: number;
  booked: boolean;
  gender?: 'Male' | 'Female';
}

interface SeatBookingModuleProps {
  busId: string;
  scheduleId: string;
  travelDate: string;
  userId: string;
  walletBalance: number;
  savedPassengers: SavedPassenger[];
  onBookingSuccess: () => void;
  onGoBack: () => void;
}

export default function SeatBookingModule({
  busId,
  scheduleId,
  travelDate,
  userId,
  walletBalance,
  savedPassengers,
  onBookingSuccess,
  onGoBack
}: SeatBookingModuleProps) {
  const [busDetails, setBusDetails] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [tier, setTier] = useState<'Lower' | 'Upper'>('Lower');

  // Interactive seat filter & hover states
  const [seatFilter, setSeatFilter] = useState<'all' | 'window' | 'single' | 'available'>('all');
  const [hoveredSeat, setHoveredSeat] = useState<SeatItem | null>(null);

  // Boarding & Dropping points
  const [boardingPoint, setBoardingPoint] = useState('');
  const [droppingPoint, setDroppingPoint] = useState('');

  // Passengers
  const [passengers, setPassengers] = useState<Array<{ name: string; age: number; gender: 'Male' | 'Female' | 'Other'; seatNumber: string }>>([]);

  // Promo Code
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  // Payment processing
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Wallet' | 'Netbanking'>('UPI');
  const [selectedUpiApp, setSelectedUpiApp] = useState('PhonePe');
  const [isPaying, setIsPaying] = useState(false);

  // Seat Configuration Setup for Lower & Upper tiers (AC 2x1 Sleeper Layout)
  const lowerSeats: SeatItem[] = [
    // Row 1
    { id: "L1", deck: "Lower", row: 1, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 650, booked: true, gender: "Male" },
    { id: "L2", deck: "Lower", row: 1, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 650, booked: false },
    { id: "L3", deck: "Lower", row: 1, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 650, booked: true, gender: "Female" },
    // Row 2
    { id: "L4", deck: "Lower", row: 2, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 650, booked: false },
    { id: "L5", deck: "Lower", row: 2, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 650, booked: false },
    { id: "L6", deck: "Lower", row: 2, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 650, booked: false },
    // Row 3
    { id: "L7", deck: "Lower", row: 3, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 650, booked: false },
    { id: "L8", deck: "Lower", row: 3, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 650, booked: true, gender: "Male" },
    { id: "L9", deck: "Lower", row: 3, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 650, booked: false },
    // Row 4
    { id: "L10", deck: "Lower", row: 4, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 650, booked: false },
    { id: "L11", deck: "Lower", row: 4, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 650, booked: false },
    { id: "L12", deck: "Lower", row: 4, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 650, booked: false },
    // Row 5
    { id: "L13", deck: "Lower", row: 5, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 650, booked: false },
    { id: "L14", deck: "Lower", row: 5, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 650, booked: false },
    { id: "L15", deck: "Lower", row: 5, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 650, booked: false }
  ];

  const upperSeats: SeatItem[] = [
    // Row 1
    { id: "U1", deck: "Upper", row: 1, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 700, booked: false },
    { id: "U2", deck: "Upper", row: 1, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 700, booked: false },
    { id: "U3", deck: "Upper", row: 1, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 700, booked: true, gender: "Female" },
    // Row 2
    { id: "U4", deck: "Upper", row: 2, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 700, booked: false },
    { id: "U5", deck: "Upper", row: 2, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 700, booked: true, gender: "Male" },
    { id: "U6", deck: "Upper", row: 2, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 700, booked: false },
    // Row 3
    { id: "U7", deck: "Upper", row: 3, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 700, booked: false },
    { id: "U8", deck: "Upper", row: 3, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 700, booked: false },
    { id: "U9", deck: "Upper", row: 3, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 700, booked: false },
    // Row 4
    { id: "U10", deck: "Upper", row: 4, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 700, booked: true, gender: "Female" },
    { id: "U11", deck: "Upper", row: 4, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 700, booked: false },
    { id: "U12", deck: "Upper", row: 4, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 700, booked: false },
    // Row 5
    { id: "U13", deck: "Upper", row: 5, col: "left", position: "Window", berthType: "Sleeper", type: "Single", price: 700, booked: false },
    { id: "U14", deck: "Upper", row: 5, col: "right-aisle", position: "Aisle", berthType: "Sleeper", type: "Double", price: 700, booked: false },
    { id: "U15", deck: "Upper", row: 5, col: "right-window", position: "Window", berthType: "Sleeper", type: "Double", price: 700, booked: false }
  ];

  useEffect(() => {
    // Retrieve hydrated bus, driver and operator details
    const fetchBusDetails = async () => {
      try {
        const response = await fetch(`/api/buses/${busId}`);
        const data = await response.json();
        if (data.success) {
          setBusDetails(data.bus);
          // Auto select first boarding and dropping point
          if (data.bus.operator) {
            setBoardingPoint("Swargate");
            setDroppingPoint("Dadar");
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBusDetails();
  }, [busId]);

  // Adjust passenger array length based on selected seat counts
  const handleSeatClick = (seatId: string, isBooked: boolean) => {
    if (isBooked) return;

    let updatedSeats;
    if (selectedSeats.includes(seatId)) {
      updatedSeats = selectedSeats.filter(s => s !== seatId);
    } else {
      if (selectedSeats.length >= 6) {
        alert("Maximum 6 seats can be booked in a single transaction.");
        return;
      }
      updatedSeats = [...selectedSeats, seatId];
    }

    setSelectedSeats(updatedSeats);

    // Sync passenger profiles
    const syncedPassengers = updatedSeats.map((seatNum, idx) => {
      const existing = passengers[idx];
      return existing 
        ? { ...existing, seatNumber: seatNum }
        : { name: '', age: 0, gender: 'Male' as const, seatNumber: seatNum };
    });
    setPassengers(syncedPassengers);
  };

  // Saved Passengers autocomplete shortcut
  const handleApplySavedPassenger = (pIndex: number, savedPass: SavedPassenger) => {
    const updated = [...passengers];
    if (updated[pIndex]) {
      updated[pIndex] = {
        ...updated[pIndex],
        name: savedPass.name,
        age: savedPass.age,
        gender: savedPass.gender === 'Other' ? 'Other' : savedPass.gender
      };
      setPassengers(updated);
    }
  };

  const handleApplyCoupon = () => {
    setCouponError('');
    setAppliedCoupon(null);
    const code = couponCode.trim().toUpperCase();

    if (code === "SUPERBUS20") {
      setAppliedCoupon({
        id: "cp-1",
        code: "SUPERBUS20",
        description: "Get 20% off up to ₹150",
        discountType: "Percentage",
        value: 20,
        minBookingAmount: 500,
        status: "active"
      });
    } else if (code === "FREERIDE") {
      setAppliedCoupon({
        id: "cp-2",
        code: "FREERIDE",
        description: "Get ₹100 flat off",
        discountType: "Fixed",
        value: 100,
        minBookingAmount: 800,
        status: "active"
      });
    } else {
      setCouponError("Invalid promo code format.");
    }
  };

  // Pricing calculations
  const seatPrice = busDetails?.price || 650;
  const baseFare = seatPrice * selectedSeats.length;
  let couponDiscount = 0;

  if (appliedCoupon && baseFare >= appliedCoupon.minBookingAmount) {
    if (appliedCoupon.discountType === "Percentage") {
      couponDiscount = Math.min((baseFare * appliedCoupon.value) / 100, 150);
    } else {
      couponDiscount = appliedCoupon.value;
    }
  }

  const reservationFee = selectedSeats.length > 0 ? 50 : 0;
  const finalFare = baseFare - couponDiscount + reservationFee;

  // Process Booking checkout
  const handleProcessPayment = async () => {
    if (selectedSeats.length === 0) return;
    if (!boardingPoint || !droppingPoint) {
      alert("Please choose terminals.");
      return;
    }

    // Check passenger validity
    for (const p of passengers) {
      if (!p.name || !p.age) {
        alert("Please complete passenger name and age details.");
        return;
      }
    }

    if (paymentMethod === 'Wallet' && walletBalance < finalFare) {
      alert("Insufficient RedBus wallet balance. Please load credit first.");
      return;
    }

    setIsPaying(true);

    // Simulate payment transaction delays
    setTimeout(async () => {
      try {
        const response = await fetch('/api/bookings/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            scheduleId,
            travelDate,
            seatNumbers: selectedSeats,
            boardingPoint,
            droppingPoint,
            paymentMethod: paymentMethod === 'Wallet' ? 'Wallet' : `UPI (${selectedUpiApp})`,
            passengerDetails: passengers,
            couponCode: appliedCoupon?.code || null
          })
        });
        const data = await response.json();
        if (data.success) {
          // Import dynamic confetti particles and fire
          const confetti = (await import('canvas-confetti')).default;
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 }
          });
          onBookingSuccess();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsPaying(false);
      }
    }, 1800);
  };

  if (loading) {
    return (
      <div className="p-12 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
        <p className="text-sm text-zinc-400 font-medium">Downloading interactive vehicle floor plans...</p>
      </div>
    );
  }

  const seatsList = tier === 'Lower' ? lowerSeats : upperSeats;

  return (
    <div className="space-y-6">
      {/* Back Header navigation */}
      <div className="flex items-center gap-3">
        <button
          onClick={onGoBack}
          id="seat-booking-back-btn"
          className="p-2 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white rounded-lg transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-white">Live Seat Selection</h2>
          <p className="text-xs text-zinc-400 font-mono">Operator ID: {busDetails?.operator?.name || 'RedBus Master Fleet'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Floor layout plan & Interactive Grid */}
        <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-5">
          {/* Header & Deck Switcher */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-zinc-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <Bus className="w-4 h-4 text-red-500" />
                <span>Interactive Bus Floorplan</span>
              </h3>
              <p className="text-[11px] text-zinc-400 font-mono">Select specific seats by Window or Aisle side</p>
            </div>

            {/* Lower / Upper Tier tab buttons with badge count */}
            <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
              {(['Lower', 'Upper'] as const).map(t => {
                const countOnDeck = selectedSeats.filter(id => id.startsWith(t.charAt(0))).length;
                return (
                  <button
                    key={t}
                    onClick={() => setTier(t)}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                      tier === t 
                        ? 'bg-red-600 text-white shadow-md shadow-red-950/40' 
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>{t} Deck</span>
                    {countOnDeck > 0 && (
                      <span className="w-4 h-4 rounded-full bg-white text-red-600 font-mono font-black text-[10px] flex items-center justify-center">
                        {countOnDeck}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold flex items-center gap-1">
              <Filter className="w-3 h-3 text-zinc-400" /> Filter:
            </span>
            {([
              { id: 'all', label: 'All Seats' },
              { id: 'window', label: 'Window Seats' },
              { id: 'single', label: 'Single Berths' },
              { id: 'available', label: 'Available Only' }
            ] as const).map(f => (
              <button
                key={f.id}
                onClick={() => setSeatFilter(f.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                  seatFilter === f.id
                    ? 'bg-zinc-200 text-zinc-950 font-bold'
                    : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Seat Layout Chassis Blueprint */}
          <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-850 shadow-inner space-y-4">
            {/* Front Cabin Banner */}
            <div className="flex items-center justify-between bg-zinc-900/80 border border-zinc-800 rounded-xl p-2.5 text-xs">
              <div className="flex items-center gap-2 text-zinc-400 font-mono text-[10px] uppercase font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Front Windshield • Driving Direction</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-zinc-500 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">EN</span>
                <div className="w-7 h-7 rounded-full border-2 border-zinc-600 flex items-center justify-center" title="Driver Cabin">
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                </div>
              </div>
            </div>

            {/* Coach Window Outer Markers */}
            <div className="flex justify-between text-[10px] text-zinc-500 font-mono px-2">
              <span className="flex items-center gap-1 text-blue-400">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Window Side (Single)
              </span>
              <span className="text-zinc-600 uppercase tracking-widest font-bold">← Central Aisle →</span>
              <span className="flex items-center gap-1 text-blue-400">
                Window Side (Double) <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              </span>
            </div>

            {/* Grid of Rows (Rows 1 to 5) */}
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((rowNum) => {
                const currentDeckSeats = tier === 'Lower' ? lowerSeats : upperSeats;
                const leftSeat = currentDeckSeats.find(s => s.row === rowNum && s.col === 'left');
                const rightAisleSeat = currentDeckSeats.find(s => s.row === rowNum && s.col === 'right-aisle');
                const rightWindowSeat = currentDeckSeats.find(s => s.row === rowNum && s.col === 'right-window');

                // Render helper for single seat item
                const renderSeatBtn = (seat?: SeatItem) => {
                  if (!seat) return <div className="w-full h-12" />;

                  const isSelected = selectedSeats.includes(seat.id);
                  
                  // Filter logic
                  let isMuted = false;
                  if (seatFilter === 'window' && seat.position !== 'Window') isMuted = true;
                  if (seatFilter === 'single' && seat.type !== 'Single') isMuted = true;
                  if (seatFilter === 'available' && seat.booked) isMuted = true;

                  let btnStyle = "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-850 hover:border-zinc-700 cursor-pointer";
                  
                  if (seat.booked) {
                    btnStyle = seat.gender === 'Female' 
                      ? "bg-pink-950/50 border-pink-900/80 text-pink-300 cursor-not-allowed" 
                      : "bg-zinc-900/60 border-zinc-850 text-zinc-600 cursor-not-allowed opacity-60";
                  } else if (isSelected) {
                    btnStyle = "bg-red-600 border-red-400 text-white font-black shadow-lg shadow-red-950/60 scale-102 ring-2 ring-red-500/50 cursor-pointer";
                  }

                  return (
                    <button
                      key={seat.id}
                      onClick={() => handleSeatClick(seat.id, seat.booked)}
                      onMouseEnter={() => setHoveredSeat(seat)}
                      onMouseLeave={() => setHoveredSeat(null)}
                      disabled={seat.booked}
                      className={`relative h-13 rounded-xl border p-2 flex flex-col justify-between transition-all duration-200 ${btnStyle} ${isMuted ? 'opacity-30' : ''}`}
                    >
                      {/* Top Header Row of Seat Card */}
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[11px] font-mono font-bold tracking-tight">{seat.id}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-white bg-red-800 rounded-full p-0.5" />}
                        {seat.booked && seat.gender === 'Female' && (
                          <span className="text-[9px] font-mono text-pink-400 font-bold bg-pink-900/40 px-1 rounded">F</span>
                        )}
                        {seat.booked && seat.gender === 'Male' && (
                          <Lock className="w-3 h-3 text-zinc-600" />
                        )}
                        {!seat.booked && !isSelected && (
                          <span className="text-[9px] font-mono text-zinc-500 group-hover:text-zinc-300">₹{seat.price}</span>
                        )}
                      </div>

                      {/* Bottom Layout Row with Icon & Window indicator */}
                      <div className="flex items-center justify-between w-full mt-1">
                        <div className="flex items-center gap-1">
                          {seat.berthType === 'Sleeper' ? (
                            <Bed className="w-3.5 h-3.5 opacity-80" />
                          ) : (
                            <Armchair className="w-3.5 h-3.5 opacity-80" />
                          )}
                          <span className="text-[9px] font-mono uppercase text-zinc-400">
                            {seat.type === 'Single' ? 'Single' : 'Db'}
                          </span>
                        </div>

                        {/* Window Side Glass Badge */}
                        {seat.position === 'Window' && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" title="Window Seat" />
                        )}
                      </div>
                    </button>
                  );
                };

                return (
                  <div key={rowNum} className="grid grid-cols-7 gap-2 items-center">
                    {/* Left Single Seat Column (Cols 1-2) */}
                    <div className="col-span-2">
                      {renderSeatBtn(leftSeat)}
                    </div>

                    {/* Central Aisle Gangway (Col 3) */}
                    <div className="col-span-1 flex flex-col items-center justify-center text-zinc-700 text-[9px] font-mono">
                      <div className="w-0.5 h-full bg-zinc-850/60 rounded" />
                      <span>{rowNum}</span>
                    </div>

                    {/* Right Double Seats Columns (Cols 4-5 and 6-7) */}
                    <div className="col-span-2">
                      {renderSeatBtn(rightAisleSeat)}
                    </div>
                    <div className="col-span-2">
                      {renderSeatBtn(rightWindowSeat)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Rear Coach Engine Warning */}
            <div className="text-center pt-2 border-t border-zinc-900">
              <span className="text-[9px] text-zinc-600 uppercase tracking-widest font-mono font-bold">Rear Suspension & Engine Cabin</span>
            </div>
          </div>

          {/* Seat Layout Legend Keys */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-zinc-400 pt-1">
            <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-850 flex items-center gap-2">
              <div className="w-3.5 h-3.5 rounded bg-zinc-900 border border-zinc-700" />
              <span className="text-[11px]">Available</span>
            </div>
            <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-850 flex items-center gap-2">
              <div className="w-3.5 h-3.5 rounded bg-red-600 border border-red-500" />
              <span className="text-[11px] font-bold text-white">Selected</span>
            </div>
            <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-850 flex items-center gap-2">
              <div className="w-3.5 h-3.5 rounded bg-pink-950/60 border border-pink-800" />
              <span className="text-[11px] text-pink-300">Ladies Booked</span>
            </div>
            <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-850 flex items-center gap-2">
              <div className="w-3.5 h-3.5 rounded bg-zinc-900 border border-zinc-800 opacity-60" />
              <span className="text-[11px] text-zinc-500">Occupied</span>
            </div>
          </div>

          {/* Interactive Hover / Selected Seat Info Box */}
          {hoveredSeat ? (
            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs flex items-center justify-between animate-fade-in">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-950/60 border border-red-800/80 text-red-400 font-mono font-black flex items-center justify-center">
                  {hoveredSeat.id}
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">
                    {hoveredSeat.deck} Deck • {hoveredSeat.type} {hoveredSeat.berthType}
                  </h4>
                  <p className="text-[11px] text-zinc-400 font-mono">
                    {hoveredSeat.position} Seat • {hoveredSeat.booked ? (hoveredSeat.gender === 'Female' ? 'Booked by Female' : 'Occupied') : 'Available'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-black font-mono text-emerald-400">₹{hoveredSeat.price}</span>
                <span className="text-[10px] text-zinc-500 block font-mono">Per Passenger</span>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-zinc-950/40 border border-zinc-850/60 rounded-xl text-[11px] text-zinc-500 flex items-center gap-2">
              <Info className="w-4 h-4 text-zinc-600 shrink-0" />
              <span>Hover over any seat berth to preview window position, deck tier, and fare details.</span>
            </div>
          )}

          {/* Selected Seats Chips Bar */}
          {selectedSeats.length > 0 && (
            <div className="p-3.5 bg-zinc-950 border border-red-900/40 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-red-500" />
                  <span>Chosen Seats ({selectedSeats.length})</span>
                </span>
                <button
                  onClick={() => {
                    setSelectedSeats([]);
                    setPassengers([]);
                  }}
                  className="text-[10px] text-zinc-500 hover:text-red-400 font-mono underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {selectedSeats.map(id => {
                  const isLower = id.startsWith('L');
                  const seatObj = (isLower ? lowerSeats : upperSeats).find(s => s.id === id);
                  return (
                    <span
                      key={id}
                      className="px-2.5 py-1 rounded-lg bg-red-950/80 border border-red-800 text-red-200 text-xs font-mono font-bold flex items-center gap-1.5"
                    >
                      <span>{id} ({seatObj?.position || 'Seat'})</span>
                      <button
                        onClick={() => handleSeatClick(id, false)}
                        className="hover:text-white transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Passenger details inputs and checkout billing */}
        <div className="lg:col-span-6 space-y-6">
          {/* Passenger Input Fields */}
          {selectedSeats.length > 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-zinc-400" />
                <span>Passenger Credentials</span>
              </h3>

              {passengers.map((p, idx) => (
                <div key={idx} className="p-4 bg-zinc-950 rounded-lg border border-zinc-900 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                    <span className="text-xs font-bold text-red-500">Passenger #{idx + 1} (Seat {p.seatNumber})</span>
                    
                    {/* Saved Passengers autocomplete pick list */}
                    {savedPassengers.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-zinc-500 font-mono uppercase">Quick Select:</span>
                        <div className="flex flex-wrap gap-1">
                          {savedPassengers.map(sp => (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => handleApplySavedPassenger(idx, sp)}
                              className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[9px] text-zinc-300 hover:text-white hover:border-zinc-700 transition-all"
                            >
                              {sp.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-6">
                      <label className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Full Name</label>
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) => {
                          const updated = [...passengers];
                          updated[idx].name = e.target.value;
                          setPassengers(updated);
                        }}
                        placeholder="As shown in id cards..."
                        className="w-full bg-zinc-900 text-zinc-200 px-3 py-2 rounded border border-zinc-850 focus:border-red-500 outline-none text-xs"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Age</label>
                      <input
                        type="number"
                        value={p.age || ''}
                        onChange={(e) => {
                          const updated = [...passengers];
                          updated[idx].age = Number(e.target.value);
                          setPassengers(updated);
                        }}
                        placeholder="Age"
                        className="w-full bg-zinc-900 text-zinc-200 px-3 py-2 rounded border border-zinc-850 focus:border-red-500 outline-none text-xs font-mono"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Gender</label>
                      <select
                        value={p.gender}
                        onChange={(e) => {
                          const updated = [...passengers];
                          updated[idx].gender = e.target.value as any;
                          setPassengers(updated);
                        }}
                        className="w-full bg-zinc-900 text-zinc-300 px-2 py-2 rounded border border-zinc-850 outline-none text-xs"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-8 text-center text-zinc-500 space-y-2">
              <Ticket className="w-10 h-10 text-zinc-600 mx-auto" />
              <h4 className="text-sm font-bold text-zinc-300">No Seats Selected</h4>
              <p className="text-xs text-zinc-500">Pick preferred seats from floorplan layout on the left to activate passenger fields.</p>
            </div>
          )}

          {/* Boarding and Dropping Terminals */}
          {selectedSeats.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  <span>Boarding Point</span>
                </label>
                <select
                  value={boardingPoint}
                  onChange={(e) => setBoardingPoint(e.target.value)}
                  className="w-full bg-zinc-950 text-zinc-200 text-xs px-3 py-2.5 rounded border border-zinc-800 outline-none"
                >
                  <option value="Swargate">Swargate (Main Depot) - 21:00 PM</option>
                  <option value="Wakad">Wakad Bridge Bypass - 21:30 PM</option>
                  <option value="Chinchwad">Chinchwad Bus Terminus - 22:00 PM</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Dropping Point</span>
                </label>
                <select
                  value={droppingPoint}
                  onChange={(e) => setDroppingPoint(e.target.value)}
                  className="w-full bg-zinc-950 text-zinc-200 text-xs px-3 py-2.5 rounded border border-zinc-800 outline-none"
                >
                  <option value="Kalamboli">Kalamboli Bypass Toll - 04:30 AM</option>
                  <option value="Vashi">Vashi Highway Plaza - 05:00 AM</option>
                  <option value="Dadar">Dadar Central (Terminal) - 05:30 AM</option>
                </select>
              </div>
            </div>
          )}

          {/* Coupon / Promo validation */}
          {selectedSeats.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
              <label className="text-xs font-bold text-zinc-400">Apply Promo Voucher</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="e.g. SUPERBUS20, FREERIDE..."
                  className="flex-1 bg-zinc-950 text-zinc-200 px-3 py-2 rounded border border-zinc-800 text-xs font-mono placeholder:text-zinc-650"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-bold"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <div className="text-[11px] text-emerald-400 bg-emerald-950/20 border border-emerald-900/20 px-3 py-2 rounded flex items-center justify-between">
                  <span>Success! Promo applied: <strong>{appliedCoupon.code}</strong> ({appliedCoupon.description})</span>
                  <span className="font-bold">-₹{couponDiscount}</span>
                </div>
              )}
              {couponError && <p className="text-[11px] text-red-500 font-mono">{couponError}</p>}
            </div>
          )}

          {/* Payment gateway section */}
          {selectedSeats.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2 border-b border-zinc-800 pb-2">
                <CreditCard className="w-4 h-4 text-zinc-400" />
                <span>Enterprise Payment Broker</span>
              </h3>

              {/* Payment Selectors */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {([
                  { id: 'UPI', label: 'UPI / QR Scan' },
                  { id: 'Card', label: 'Debit / Credit Card' },
                  { id: 'Wallet', label: 'RedBus Wallet' },
                  { id: 'Netbanking', label: 'Net Banking' }
                ] as const).map(p => (
                  <button
                    key={p.id}
                    onClick={() => setPaymentMethod(p.id)}
                    className={`p-3 rounded-lg border text-center font-bold text-xs transition-all cursor-pointer ${
                      paymentMethod === p.id 
                        ? 'bg-red-950/50 border-red-800 text-red-400 shadow-lg shadow-red-950/30' 
                        : 'bg-zinc-950 border-zinc-850 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Multi payment options with brand logos */}
              {paymentMethod === 'UPI' && (
                <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-850 space-y-3">
                  <span className="text-xs text-zinc-400 font-mono font-bold uppercase tracking-wider block">Choose Fast UPI App:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PAYMENT_METHODS.filter(pm => pm.category === 'UPI').map(pm => (
                      <button
                        key={pm.name}
                        type="button"
                        onClick={() => setSelectedUpiApp(pm.name)}
                        className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                          selectedUpiApp === pm.name
                            ? 'bg-indigo-950/60 border-indigo-700 text-white shadow-md'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <span className="text-lg">{pm.logo}</span>
                        <div>
                          <p className="text-xs font-bold leading-none">{pm.name}</p>
                          <span className="text-[9px] text-emerald-400 font-mono">Zero Fee</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMethod === 'Card' && (
                <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-850 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                    <span className="text-xs text-zinc-400 font-mono font-bold uppercase">Supported Cards</span>
                    <div className="flex items-center gap-2">
                      {PAYMENT_METHODS.filter(pm => pm.category === 'Card').map(pm => (
                        <span key={pm.name} className="px-2 py-1 bg-zinc-900 border border-zinc-800 text-xs rounded text-zinc-300 font-bold flex items-center gap-1">
                          <span>{pm.logo}</span>
                          <span className="text-[10px]">{pm.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input type="text" placeholder="Card Number (XXXX XXXX XXXX)" className="w-full bg-zinc-900 text-xs p-2.5 rounded-lg border border-zinc-800 text-zinc-100 font-mono outline-none focus:border-red-500" />
                    <input type="text" placeholder="Expiry MM/YY" className="w-full bg-zinc-900 text-xs p-2.5 rounded-lg border border-zinc-800 text-zinc-100 font-mono outline-none focus:border-red-500" />
                    <input type="password" placeholder="CVV" className="w-full bg-zinc-900 text-xs p-2.5 rounded-lg border border-zinc-800 text-zinc-100 font-mono outline-none focus:border-red-500" />
                  </div>
                </div>
              )}

              {paymentMethod === 'Wallet' && (
                <div className="p-3.5 bg-zinc-950 rounded-lg border border-zinc-900 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-zinc-400 font-medium">RedBus Digital Balance</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400">₹{walletBalance.toLocaleString('en-IN')}</span>
                </div>
              )}

              {/* Billing break-down card */}
              <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-900 space-y-2.5 text-xs text-zinc-400">
                <div className="flex justify-between">
                  <span>Base Coach Price ({selectedSeats.length} seats):</span>
                  <span className="font-mono text-zinc-200">₹{baseFare}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Voucher Discount:</span>
                    <span className="font-mono">-₹{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Booking & Safety Surcharge:</span>
                  <span className="font-mono text-zinc-200">₹{reservationFee}</span>
                </div>
                <div className="border-t border-zinc-900 pt-2 flex justify-between font-bold text-sm text-zinc-100">
                  <span>Grand Payable:</span>
                  <span className="font-mono text-red-500">₹{finalFare}</span>
                </div>
              </div>

              {/* Trigger checkouts */}
              <button
                id="payment-proceed-btn"
                onClick={handleProcessPayment}
                disabled={isPaying || selectedSeats.length === 0}
                className="w-full bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold text-sm uppercase tracking-wide shadow-lg shadow-red-950/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isPaying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Routing through financial API gateways...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Pay ₹{finalFare}</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
