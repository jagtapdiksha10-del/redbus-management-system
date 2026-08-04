/**
 * RedBus Master Types Definitions
 * Implements schemas for relational datastores including:
 * Users, Admins, Operators, Drivers, Buses, Routes, Cities, Stops, Schedules,
 * Seats, Bookings, Passengers, Payments, Coupons, Offers, Notifications,
 * Reviews, Refunds, Invoices, Wallet, Activity Logs, and Settings.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  walletBalance: number;
  createdAt: string;
  savedPassengers: SavedPassenger[];
  favoriteRoutes: string[]; // "From - To" format
  status: 'active' | 'suspended';
}

export interface SavedPassenger {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
}

export interface Operator {
  id: string;
  name: string;
  email: string;
  phone: string;
  license: string;
  status: 'verified' | 'pending' | 'unverified';
  rating: number;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  license: string;
  experience: number; // in years
  status: 'active' | 'on-duty' | 'inactive';
  rating: number;
  imageUrl: string;
}

export interface City {
  id: string;
  name: string;
  code: string;
}

export interface Bus {
  id: string;
  busName: string;
  busNumber: string;
  operatorId: string;
  driverId: string;
  busType: 'Seater' | 'Sleeper' | 'Semi-Sleeper';
  ac: boolean;
  totalSeats: number;
  price: number;
  amenities: string[]; // ["Wifi", "Charging Point", "Water Bottle", "Blanket", "GPS"]
  rating: number;
  images: string[];
  status: 'active' | 'maintenance' | 'inactive';
}

export interface Route {
  id: string;
  fromCityId: string;
  toCityId: string;
  distance: number; // in km
  travelTime: string; // e.g., "08:30" hours
  boardingPoints: string[];
  droppingPoints: string[];
}

export interface Schedule {
  id: string;
  busId: string;
  routeId: string;
  departureTime: string; // e.g., "21:00"
  arrivalTime: string; // e.g., "05:30"
  price: number;
}

export interface Seat {
  id: string; // e.g., "L1", "U1"
  type: 'seater' | 'sleeper';
  tier: 'Lower' | 'Upper';
  isWindow: boolean;
  isBooked: boolean;
  bookedByGender?: 'Male' | 'Female';
}

export interface Booking {
  id: string;
  userId: string;
  scheduleId: string;
  pnr: string;
  bookingDate: string;
  travelDate: string;
  amountPaid: number;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  bookingStatus: 'Confirmed' | 'Completed' | 'Cancelled';
  seatNumbers: string[];
  boardingPoint: string;
  droppingPoint: string;
  refundStatus: 'None' | 'Requested' | 'Processed' | 'Failed';
  refundAmount?: number;
  passengerDetails: PassengerDetail[];
}

export interface PassengerDetail {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  seatNumber: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: 'UPI' | 'Card' | 'Wallet' | 'Netbanking';
  status: 'Success' | 'Failed' | 'Pending';
  date: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'Percentage' | 'Fixed';
  value: number; // discount value
  minBookingAmount: number;
  status: 'active' | 'expired';
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  promoCode: string;
  bannerUrl: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'refund' | 'offer' | 'alert';
  read: boolean;
  date: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  busId: string;
  rating: number;
  comment: string;
  date: string;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  date: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
}

export interface AppSettings {
  id: string;
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  smsAlertsEnabled: boolean;
  whatsappAlertsEnabled: boolean;
  language: 'en' | 'es' | 'hi' | 'te' | 'ta';
}
