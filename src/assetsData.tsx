import React from 'react';
// Centralized High-Quality Royalty-Free Images and Brand Assets for RedBus Enterprise App
import luxuryBusHeroImg from './assets/images/luxury_bus_hero_1784705505709.jpg';
import busInteriorLoungeImg from './assets/images/bus_interior_lounge_1784705521280.jpg';
import travelDestinationsImg from './assets/images/travel_destinations_1784705547670.jpg';
import happyTravelersImg from './assets/images/happy_travelers_1784705563493.jpg';

export const HERO_ASSETS = {
  luxuryBusHero: luxuryBusHeroImg,
  busInteriorLounge: busInteriorLoungeImg,
  travelDestinations: travelDestinationsImg,
  happyTravelers: happyTravelersImg,
  coverPhoto: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1600&auto=format&fit=crop", // Scenic Highway
};

// Real Bus Category & Type Images
export const BUS_TYPE_IMAGES = {
  volvo: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=1000&auto=format&fit=crop", // Red Volvo Coach
  sleeper: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1000&auto=format&fit=crop", // Highway Night Sleeper
  ac: "https://images.unsplash.com/photo-1557223562-6c77ef16210f?q=80&w=1000&auto=format&fit=crop", // AC Intercity Bus
  electric: "https://images.unsplash.com/photo-1600320844658-20d046c82705?q=80&w=1000&auto=format&fit=crop", // Green EV Coach
  luxury: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1000&auto=format&fit=crop", // Luxury Multi-Axle
  defaultBus: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=1000&auto=format&fit=crop"
};

// City Destination Visuals
export const CITY_IMAGES: Record<string, { image: string; tag: string; description: string }> = {
  Mumbai: {
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?q=80&w=800&auto=format&fit=crop", // Gateway of India / Marine Drive
    tag: "Financial Capital",
    description: "Gateway of India, Marine Drive & Bollywood Hub"
  },
  Pune: {
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?q=80&w=800&auto=format&fit=crop", // Pune Ghats/Hills
    tag: "Cultural Hub",
    description: "Cultural Capital, Shaniwar Wada & IT Parks"
  },
  Bangalore: {
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?q=80&w=800&auto=format&fit=crop", // Bangalore City
    tag: "Silicon Valley",
    description: "Garden City, Vidhana Soudha & Tech Corridors"
  },
  Hyderabad: {
    image: "https://images.unsplash.com/photo-1605379399642-870262d3d051?q=80&w=800&auto=format&fit=crop", // Charminar / Hyderabad
    tag: "City of Pearls",
    description: "Charminar, Biryani & HITEC City"
  },
  Chennai: {
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=800&auto=format&fit=crop", // Marina Beach Chennai
    tag: "Detroit of Asia",
    description: "Marina Beach, Temples & Coastal Delights"
  },
  Delhi: {
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=800&auto=format&fit=crop", // India Gate Delhi
    tag: "Capital Territory",
    description: "India Gate, Red Fort & Historic Avenues"
  },
  Goa: {
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=800&auto=format&fit=crop", // Goa Beaches
    tag: "Beach Paradise",
    description: "Sun, Sand Beaches, Nightlife & Water Sports"
  }
};

// Bus Operator Logos & Badges
export const OPERATOR_LOGOS: Record<string, { bg: string; text: string; accent: string; badge: string; logoUrl?: string }> = {
  "RedBus Express": {
    bg: "from-red-600 to-rose-700",
    text: "text-red-400",
    accent: "border-red-500/40",
    badge: "Official Fleet",
    logoUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=200&auto=format&fit=crop"
  },
  "VRL Travels": {
    bg: "from-amber-600 to-orange-700",
    text: "text-amber-400",
    accent: "border-amber-500/40",
    badge: "5 Star Operator"
  },
  "SRS Travels": {
    bg: "from-blue-600 to-cyan-700",
    text: "text-blue-400",
    accent: "border-blue-500/40",
    badge: "Punctual Express"
  },
  "Orange Travels": {
    bg: "from-orange-500 to-red-600",
    text: "text-orange-400",
    accent: "border-orange-500/40",
    badge: "Ultra Comfort"
  },
  "Neeta Travels": {
    bg: "from-indigo-600 to-purple-700",
    text: "text-indigo-400",
    accent: "border-indigo-500/40",
    badge: "Luxury Pioneer"
  },
  "IntrCity SmartBus": {
    bg: "from-emerald-600 to-teal-700",
    text: "text-emerald-400",
    accent: "border-emerald-500/40",
    badge: "Smart Lounge"
  },
  "KSRTC": {
    bg: "from-rose-600 to-red-800",
    text: "text-rose-400",
    accent: "border-rose-500/40",
    badge: "Govt Certified"
  },
  "MSRTC": {
    bg: "from-violet-600 to-fuchsia-800",
    text: "text-violet-400",
    accent: "border-violet-500/40",
    badge: "Shivneri Class"
  }
};

// Verified Driver Avatars
export const DRIVER_AVATARS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop", // Driver 1
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop", // Driver 2
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&auto=format&fit=crop", // Driver 3
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&auto=format&fit=crop", // Driver 4
];

// User Avatars
export const USER_AVATARS = {
  default: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
  female: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&auto=format&fit=crop",
  male: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=400&auto=format&fit=crop",
  admin: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop"
};

// Payment Method Badges & SVG Graphics
export const PAYMENT_METHODS = [
  {
    id: 'gpay',
    name: 'GooglePay',
    category: 'UPI',
    tag: 'Instant 0% Fee',
    iconColor: 'bg-blue-500',
    logo: '🔵',
    svg: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" fill="#4285F4"/>
      </svg>
    )
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    category: 'UPI',
    tag: 'Cashback Ready',
    iconColor: 'bg-purple-600',
    logo: '💜',
    svg: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="#5f259f"/>
      </svg>
    )
  },
  {
    id: 'paytm',
    name: 'Paytm',
    category: 'UPI',
    tag: 'Wallet & UPI',
    iconColor: 'bg-sky-500',
    logo: '🔷',
    svg: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 14.5h-2v-2h2v2zm0-4h-2V7h2v5.5z" fill="#00baf2"/>
      </svg>
    )
  },
  {
    id: 'bhim',
    name: 'BHIM UPI',
    category: 'UPI',
    tag: 'Official BHIM',
    iconColor: 'bg-amber-500',
    logo: '⚡',
    svg: (
      <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    )
  },
  {
    id: 'visa',
    name: 'Visa',
    category: 'Card',
    tag: 'Debit & Credit',
    iconColor: 'bg-blue-600',
    logo: '💳',
    svg: null
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    category: 'Card',
    tag: 'Debit & Credit',
    iconColor: 'bg-red-600',
    logo: '🔴',
    svg: null
  },
  {
    id: 'rupay',
    name: 'RuPay',
    category: 'Card',
    tag: 'Domestic RuPay',
    iconColor: 'bg-orange-600',
    logo: '🇮🇳',
    svg: null
  },
  {
    id: 'wallet',
    name: 'RedBus Pay Wallet',
    category: 'Wallet',
    tag: 'Fastest Checkout',
    iconColor: 'bg-red-600',
    logo: '👛',
    svg: (
      <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a1 1 0 11-2 0 1 1 0 012 0z" />
      </svg>
    )
  }
];

// Animated SVG Icons & Visual Components
export const BusWheelSpinner = () => (
  <div className="relative w-8 h-8 flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-2 border-dashed border-red-500 animate-spin" />
    <div className="absolute w-3 h-3 bg-red-500 rounded-full animate-ping" />
  </div>
);

export const SuccessCheckmarkAnimation = () => (
  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center animate-bounce shadow-lg shadow-emerald-500/20 mx-auto">
    <svg className="w-9 h-9 text-emerald-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
    </svg>
  </div>
);

export const LiveGpsPulse = () => (
  <span className="relative flex h-3 w-3">
    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
  </span>
);
