import React, { useState, useEffect } from 'react';
import { 
  Bus, LayoutDashboard, Search, History, Wallet, 
  Tag, Bell, Star, Heart, Users, Settings, 
  LogOut, ShieldAlert, Moon, Sun, ShieldCheck, 
  Navigation, RefreshCw, AlertCircle, PhoneCall, Info, MapPin,
  Gift, Share2, Copy, Check, Bot, Sparkles, Send, X,
  ChevronDown, ArrowRight, Smartphone, MessageSquare,
  Clock, Shield, Award, HelpCircle, ChevronRight, Zap, CheckCircle2,
  TrendingUp, CreditCard, Lock, UserCheck, Download
} from 'lucide-react';
import { User, Booking, City, Coupon, Offer, Notification, WalletTransaction } from './types';
import Sidebar from './components/Sidebar';
import AuthModule from './components/AuthModule';
import BusSearchModule from './components/BusSearchModule';
import SeatBookingModule from './components/SeatBookingModule';
import TicketView from './components/TicketView';
import AdminDashboard from './components/AdminDashboard';
import ProfileModule from './components/ProfileModule';
import { generateTicketPDF } from './utils/pdfGenerator';

import luxuryBusHeroImg from './assets/images/luxury_bus_hero_1784908867114.jpg';
import mobileAppMockupImg from './assets/images/mobile_app_mockup_1784908884196.jpg';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Configuration seeds
  const [cities, setCities] = useState<City[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);

  // User synchronized lists
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [walletHistory, setWalletHistory] = useState<WalletTransaction[]>([]);

  // Active transaction workflows
  const [activeBooking, setActiveBooking] = useState<{ busId: string; scheduleId: string; travelDate: string } | null>(null);
  const [viewTicketId, setViewTicketId] = useState<string | null>(null);

  // Live GPS Tracking Simulator state
  const [trackingBusId, setTrackingBusId] = useState<string | null>(null);
  const [trackingProgress, setTrackingProgress] = useState(35);
  const [trackingSpeed, setTrackingSpeed] = useState(54);

  // Dropdown states
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // AI Concierge state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; time: string }>>([
    {
      sender: 'bot',
      text: 'Greetings! I am RedBus Master AI Concierge. Ask me about sleeper coach berths, boarding locations, travel times, luggage allowance, or fare recommendations!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // FAQ accordion state
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(0);

  // Emergency Safety SOS Modal state
  const [showSosModal, setShowSosModal] = useState(false);
  const [sosLinkCopied, setSosLinkCopied] = useState(false);

  // Load configuration and cached credentials on mount
  useEffect(() => {
    const cachedUser = localStorage.getItem('redbus_user');
    const cachedToken = localStorage.getItem('redbus_token');
    if (cachedUser && cachedToken) {
      setUser(JSON.parse(cachedUser));
      setToken(cachedToken);
    }

    const loadConfig = async () => {
      try {
        const res = await fetch('/api/config');
        const data = await res.json();
        if (data.success) {
          setCities(data.cities);
          setCoupons(data.coupons);
          setOffers(data.offers);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadConfig();
  }, []);

  // Synchronize dashboard states when user is signed in
  const syncDashboard = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/users/${user.id}/dashboard`);
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('redbus_user', JSON.stringify(data.user));
        setBookings(data.bookings);
        setNotifications(data.notifications);
        setWalletHistory(data.walletHistory);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      syncDashboard();
    }
  }, [user?.id]);

  // Handle Login / Registration completion
  const handleAuthSuccess = (u: User, tok: string) => {
    setUser(u);
    setToken(tok);
    localStorage.setItem('redbus_user', JSON.stringify(u));
    localStorage.setItem('redbus_token', tok);
    setActiveTab('dashboard');
  };

  // Sign out
  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('redbus_user');
    localStorage.removeItem('redbus_token');
    setActiveBooking(null);
    setViewTicketId(null);
  };

  // Profile actions
  const handleAddPassenger = async (name: string, age: number, gender: 'Male' | 'Female' | 'Other') => {
    if (!user) return;
    try {
      const res = await fetch(`/api/users/${user.id}/passengers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age, gender })
      });
      const data = await res.json();
      if (data.success) {
        syncDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePassenger = async (passId: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/users/${user.id}/passengers/${passId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        syncDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFavorite = async (routeName: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/users/${user.id}/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ routeName })
      });
      const data = await res.json();
      if (data.success) {
        syncDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Live GPS simulation ticks
  useEffect(() => {
    if (!trackingBusId) return;
    const interval = setInterval(() => {
      setTrackingProgress(prev => {
        if (prev >= 100) {
          setTrackingBusId(null);
          return 0;
        }
        return prev + 1;
      });
      setTrackingSpeed(Math.floor(45 + Math.random() * 20));
    }, 3000);
    return () => clearInterval(interval);
  }, [trackingBusId]);

  // Send AI message handler
  const handleSendAiMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!aiQuery.trim()) return;

    const userText = aiQuery;
    setAiQuery('');
    setAiMessages(prev => [
      ...prev,
      {
        sender: 'user',
        text: userText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setAiLoading(true);

    try {
      const res = await fetch('/api/ai/travel-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userText })
      });
      const data = await res.json();
      if (data.success) {
        setAiMessages(prev => [
          ...prev,
          {
            sender: 'bot',
            text: data.reply,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  if (!user) {
    return <AuthModule onAuthSuccess={handleAuthSuccess} />;
  }

  // Active ticket selection for modal view
  const selectedViewTicket = bookings.find(b => b.id === viewTicketId);

  const faqs = [
    {
      q: "How do I claim instant discounts on AC Sleeper tickets?",
      a: "Enter valid promo codes (e.g. FIRSTBUS, REDMONSOON) during seat booking. You can also pay with your RedBus Wallet cash for instant zero-fee deductions!"
    },
    {
      q: "What is the luggage allowance policy for intercity Volvo buses?",
      a: "Each passenger is allowed 2 heavy check-in bags up to 20kg each plus 1 hand luggage item in the overhead berth space."
    },
    {
      q: "How does live GPS tracking work?",
      a: "Our buses transmit live satellite coordinates every 15 seconds. Click 'Live GPS Tracking' on your trip card to view current highway speed and depot ETA."
    },
    {
      q: "Can I request a ticket cancellation and instant refund?",
      a: "Yes! Tickets can be cancelled up to 2 hours before departure. Refunds are credited instantly to your RedBus Wallet balance with zero payment processing delays."
    }
  ];

  const popularRoutesData = [
    { from: "Mumbai", to: "Goa", duration: "11 hrs", price: "₹1,450", type: "Volvo Scania Sleeper", image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400" },
    { from: "Pune", to: "Mumbai", duration: "3.5 hrs", price: "₹650", type: "AC Semi-Sleeper", image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=400" },
    { from: "Bangalore", to: "Hyderabad", duration: "10 hrs", price: "₹1,200", type: "Multi-Axle AC Sleeper", image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400" },
    { from: "Delhi", to: "Manali", duration: "13 hrs", price: "₹1,650", type: "Mercedes Benz Luxury", image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400" }
  ];

  const customerReviewsData = [
    { name: "Siddharth Malhotra", role: "Frequent Business Traveler", rating: 5, comment: "The Scania Sleeper berths were incredibly smooth and quiet. On-time departure from Dadar depot!", route: "Mumbai to Pune" },
    { name: "Ananya Sharma", role: "Solo Explorer", rating: 5, comment: "Felt 100% safe with ladies berth allocation and real-time live GPS location sharing on my phone.", route: "Bangalore to Goa" },
    { name: "Rohan Varma", role: "Family Vacationer", rating: 5, comment: "RedBus Wallet refund took literally 2 seconds when we rescheduled. Best intercity SaaS app in India!", route: "Hyderabad to Bangalore" }
  ];

  return (
    <div className={`min-h-screen flex ${darkMode ? 'bg-[#08080a] text-zinc-100' : 'bg-zinc-100 text-zinc-900'} transition-colors duration-300 font-sans`}>
      {/* Sidebar Navigation */}
      <Sidebar 
        user={user} 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setActiveBooking(null);
          setViewTicketId(null);
        }} 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
        onLogout={handleLogout}
        notificationsCount={notifications.filter(n => !n.read).length}
        onOpenAiAssistant={() => setShowAiModal(true)}
      />

      {/* Main Workspace Scroll Area */}
      <main className="flex-1 overflow-y-auto max-h-screen relative flex flex-col justify-between">
        {/* Floating Top Glass Navbar */}
        <header className="sticky top-0 z-30 glass-nav px-6 py-3.5 flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-black tracking-wider uppercase text-zinc-200 font-mono hidden sm:flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span>{activeTab.replace('-', ' ')}</span>
            </h2>
            
            {/* Quick search input */}
            <div 
              onClick={() => setActiveTab('search')}
              className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-400 hover:border-red-500/50 cursor-pointer transition-all"
            >
              <Search className="w-3.5 h-3.5 text-red-500" />
              <span>Search routes, buses or cities...</span>
              <kbd className="text-[9px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500 border border-zinc-800 font-mono">⌘K</kbd>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Women Safety & Emergency SOS Shield button */}
            <button
              onClick={() => setShowSosModal(true)}
              className="px-3 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-400 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
            >
              <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
              <span className="hidden sm:inline">Safety SOS</span>
            </button>

            {/* AI Concierge quick button */}
            <button
              onClick={() => setShowAiModal(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600/20 to-amber-600/20 hover:from-red-600/30 hover:to-amber-600/30 border border-red-500/40 text-amber-300 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <Bot className="w-4 h-4 text-red-400" />
              <span className="hidden sm:inline">AI Travel Assistant</span>
              <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
            </button>

            {/* Wallet pill button */}
            <button
              onClick={() => setActiveTab('wallet')}
              className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-xs font-mono font-bold flex items-center gap-1.5 hover:bg-emerald-900/80 cursor-pointer transition-all"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>₹{user.walletBalance.toLocaleString('en-IN')}</span>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotificationsDropdown(!showNotificationsDropdown);
                  setShowProfileDropdown(false);
                }}
                className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 relative cursor-pointer transition-all"
              >
                <Bell className="w-4 h-4" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-mono font-black flex items-center justify-center animate-bounce">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {showNotificationsDropdown && (
                <div className="absolute right-0 mt-3 w-80 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl p-4 z-50 space-y-3 glass-card">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Notifications</h4>
                    <span className="text-[10px] text-zinc-500 font-mono">{notifications.length} Total</span>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-4 text-center font-mono">No recent alerts.</p>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className="p-2.5 bg-zinc-900/80 rounded-xl border border-zinc-800 text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-red-400">{n.title}</span>
                            <span className="text-[9px] text-zinc-500 font-mono">{new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-[11px] text-zinc-300">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowProfileDropdown(!showProfileDropdown);
                  setShowNotificationsDropdown(false);
                }}
                className="flex items-center gap-2 p-1 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-red-500/50 cursor-pointer transition-all"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center font-black text-white text-xs">
                  {user.name.charAt(0)}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>

              {showProfileDropdown && (
                <div className="absolute right-0 mt-3 w-56 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl p-3 z-50 space-y-1 glass-card">
                  <div className="px-3 py-2 border-b border-zinc-800/80">
                    <p className="text-xs font-bold text-white truncate">{user.name}</p>
                    <p className="text-[10px] text-zinc-500 truncate">{user.email}</p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setShowProfileDropdown(false);
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-lg flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Profile Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('wallet');
                      setShowProfileDropdown(false);
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-lg flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                    <span>My Wallet Cash</span>
                  </button>

                  {user.role === 'admin' && (
                    <button
                      onClick={() => {
                        setActiveTab('admin-dashboard');
                        setShowProfileDropdown(false);
                      }}
                      className="w-full px-3 py-2 text-left text-xs text-red-400 hover:bg-red-950/40 rounded-lg flex items-center gap-2 transition-all cursor-pointer font-bold"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-red-500" />
                      <span>Admin Portal</span>
                    </button>
                  )}

                  <div className="border-t border-zinc-800/80 pt-1 mt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full px-3 py-2 text-left text-xs text-red-400 hover:bg-red-950/60 rounded-lg flex items-center gap-2 transition-all cursor-pointer font-bold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* View Switch Container */}
        <div className="p-6 md:p-8 space-y-8 flex-1">
          {selectedViewTicket ? (
            <TicketView 
              booking={selectedViewTicket} 
              onCancelSuccess={() => {
                setViewTicketId(null);
                syncDashboard();
              }}
              onClose={() => setViewTicketId(null)}
            />
          ) : activeBooking ? (
            <SeatBookingModule
              busId={activeBooking.busId}
              scheduleId={activeBooking.scheduleId}
              travelDate={activeBooking.travelDate}
              userId={user.id}
              walletBalance={user.walletBalance}
              savedPassengers={user.savedPassengers}
              onBookingSuccess={() => {
                setActiveBooking(null);
                setActiveTab('bookings');
                syncDashboard();
              }}
              onGoBack={() => setActiveBooking(null)}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <div className="space-y-10">
                  {/* Hero Showcase Section */}
                  <div className="relative rounded-3xl border border-zinc-800/80 overflow-hidden shadow-2xl glass-card">
                    {/* Background Hero Banner Image */}
                    <div className="absolute inset-0 z-0">
                      <img 
                        src={luxuryBusHeroImg} 
                        alt="RedBus Luxury Bus Hero" 
                        className="w-full h-full object-cover object-center opacity-30 scale-105 transition-transform duration-1000 hover:scale-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
                    </div>

                    <div className="relative z-10 p-8 md:p-12 space-y-6 max-w-3xl">
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-mono font-extrabold uppercase tracking-wider shadow-lg glow-red">
                        <Sparkles className="w-4 h-4 text-amber-400 animate-spin-slow" />
                        <span>World-Class Enterprise Intercity Transit</span>
                      </div>

                      <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
                        Experience Luxury <br />
                        <span className="text-gradient-red">Intercity Bus Travel</span>
                      </h1>

                      <p className="text-zinc-300 text-sm md:text-base leading-relaxed">
                        Book multi-axle Volvo & Scania AC Sleepers across 10,000+ daily routes. Enjoy guaranteed berths, live GPS tracking, and instant refunds to your RedBus Wallet.
                      </p>

                      <div className="flex flex-wrap gap-4 pt-2">
                        <button
                          onClick={() => setActiveTab('search')}
                          id="hero-launch-booking-cta"
                          className="px-6 py-3.5 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-red-950/50 flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
                        >
                          <Search className="w-4 h-4" />
                          <span>Search Bus Routes</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setShowAiModal(true)}
                          className="px-6 py-3.5 bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-white font-bold text-sm rounded-2xl flex items-center gap-2 cursor-pointer backdrop-blur-md transition-all"
                        >
                          <Bot className="w-4 h-4 text-amber-400" />
                          <span>Consult AI Concierge</span>
                        </button>
                      </div>

                      {/* Trust Badges Bar */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-zinc-800/80 text-[11px] font-mono text-zinc-400">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>ISO 27001 Certified</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>256-Bit SSL Razorpay</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-red-400 shrink-0" />
                          <span>Instant Refund Guarantee</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span>24/7 Priority Support</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Animated KPI Statistics Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 hover:border-red-500/40 transition-all shadow-xl space-y-2 glass-card">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono text-zinc-400 font-bold uppercase">Happy Passengers</span>
                        <div className="p-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30">
                          <Users className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-black font-mono text-white">5M+</div>
                      <p className="text-[10px] text-zinc-500 font-mono">Across 500+ Indian Cities</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 hover:border-amber-500/40 transition-all shadow-xl space-y-2 glass-card">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono text-zinc-400 font-bold uppercase">Daily Bus Routes</span>
                        <div className="p-2 rounded-xl bg-amber-600/20 text-amber-400 border border-amber-500/30">
                          <Bus className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-black font-mono text-amber-400">12,000+</div>
                      <p className="text-[10px] text-zinc-500 font-mono">Verified Scania & Volvo Fleet</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 hover:border-emerald-500/40 transition-all shadow-xl space-y-2 glass-card">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono text-zinc-400 font-bold uppercase">On-Time Index</span>
                        <div className="p-2 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30">
                          <Award className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-black font-mono text-emerald-400">99.8%</div>
                      <p className="text-[10px] text-zinc-500 font-mono">Satellite GPS Verified Departure</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 hover:border-indigo-500/40 transition-all shadow-xl space-y-2 glass-card">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono text-zinc-400 font-bold uppercase">Customer Rating</span>
                        <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        </div>
                      </div>
                      <div className="text-2xl font-black font-mono text-indigo-400">4.9 / 5.0</div>
                      <p className="text-[10px] text-zinc-500 font-mono">Based on 250k+ User Reviews</p>
                    </div>
                  </div>

                  {/* Live GPS Tracker Modal Widget */}
                  {trackingBusId && (
                    <div className="p-6 rounded-2xl bg-zinc-900/90 border border-red-500/40 space-y-4 shadow-2xl glass-card">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Navigation className="w-5 h-5 text-red-500 animate-pulse" />
                          <span className="text-sm font-black text-white">Live Satellite Bus Tracker</span>
                        </div>
                        <span className="text-xs text-emerald-400 font-mono font-bold">Highway Speed: {trackingSpeed} km/h • AC Sleeper</span>
                      </div>

                      <div className="relative py-2">
                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden" />
                        <div 
                          className="absolute top-2 left-0 h-2 bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-1000 rounded-full" 
                          style={{ width: `${trackingProgress}%` }}
                        />
                        <div 
                          className="absolute top-0.5 -ml-3 w-5 h-5 rounded-full bg-red-500 border-2 border-white shadow-xl glow-red transition-all duration-1000 flex items-center justify-center"
                          style={{ left: `${trackingProgress}%` }}
                        >
                          <Bus className="w-3 h-3 text-white" />
                        </div>
                      </div>

                      <div className="flex justify-between text-xs text-zinc-400 font-mono">
                        <span>Departure Terminal</span>
                        <span className="text-red-400 font-bold">Enroute Highway ({trackingProgress}% Completed)</span>
                        <span>Destination Terminal</span>
                      </div>
                    </div>
                  )}

                  {/* Upcoming Journeys & Quick Wallet */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-sm font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
                          <History className="w-4 h-4 text-red-500" />
                          <span>My Upcoming Journeys</span>
                        </h3>
                        <button
                          onClick={() => setActiveTab('bookings')}
                          className="text-xs font-bold text-red-400 hover:text-red-300 font-mono cursor-pointer"
                        >
                          View All ({bookings.length}) ➔
                        </button>
                      </div>

                      {bookings.filter(b => b.bookingStatus === 'Confirmed').length === 0 ? (
                        <div className="p-8 bg-zinc-900/60 border border-zinc-800 rounded-2xl text-center text-zinc-500 text-xs font-mono glass-card">
                          No upcoming journeys booked. Use Search Buses to find your ride!
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {bookings.filter(b => b.bookingStatus === 'Confirmed').map(b => (
                            <div key={b.id} className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 hover:border-red-500/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all shadow-lg glass-card">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-mono font-bold text-zinc-400">{b.pnr}</span>
                                  <span className="bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-[10px] px-2.5 py-0.5 rounded-full font-bold font-mono">
                                    CONFIRMED
                                  </span>
                                </div>
                                <h4 className="text-sm font-bold text-white mt-1.5">{b.boardingPoint} ➔ {b.droppingPoint}</h4>
                                <p className="text-[11px] text-zinc-400 font-mono mt-0.5">Travel Date: {b.travelDate} • Seats: {b.seatNumbers.join(", ")}</p>
                              </div>
                              <div className="flex gap-2.5 self-end md:self-auto">
                                <button
                                  onClick={() => {
                                    setTrackingBusId(b.id);
                                    setTrackingProgress(35);
                                  }}
                                  className="px-3.5 py-2 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                                >
                                  Live Tracking
                                </button>
                                <button
                                  onClick={() => setViewTicketId(b.id)}
                                  className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-950/30 transition-all cursor-pointer"
                                >
                                  Open Ticket Pass
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Popular Routes Section */}
                    <div className="lg:col-span-4 space-y-4">
                      <h3 className="text-sm font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-amber-500" />
                        <span>Popular Routes</span>
                      </h3>

                      <div className="space-y-3">
                        {popularRoutesData.map((r, i) => (
                          <div 
                            key={i}
                            onClick={() => setActiveTab('search')}
                            className="p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 hover:border-red-500/50 flex items-center gap-3 cursor-pointer transition-all glass-card hover:scale-[1.02]"
                          >
                            <img src={r.image} alt={r.from} className="w-12 h-12 rounded-xl object-cover shrink-0 border border-zinc-800" />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-xs font-bold text-white truncate">{r.from} ➔ {r.to}</h4>
                              <p className="text-[10px] text-zinc-400 font-mono">{r.type} • {r.duration}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-black font-mono text-emerald-400 block">{r.price}</span>
                              <span className="text-[9px] text-zinc-500 uppercase font-bold">Book ➔</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Customer Reviews Showcase Section */}
                  <div className="space-y-4 pt-4">
                    <h3 className="text-base font-black text-white font-mono uppercase tracking-wider flex items-center gap-2">
                      <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                      <span>Verified Passenger Experiences</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {customerReviewsData.map((rev, i) => (
                        <div key={i} className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 space-y-3 glass-card shadow-lg">
                          <div className="flex justify-between items-center">
                            <div className="flex gap-1">
                              {[...Array(rev.rating)].map((_, st) => (
                                <Star key={st} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                            <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-800/40">VERIFIED TRIP</span>
                          </div>

                          <p className="text-xs text-zinc-300 leading-relaxed italic">"{rev.comment}"</p>

                          <div className="pt-2 border-t border-zinc-800/80 flex justify-between items-center text-xs">
                            <div>
                              <p className="font-bold text-white">{rev.name}</p>
                              <p className="text-[10px] text-zinc-500 font-mono">{rev.role}</p>
                            </div>
                            <span className="text-[10px] text-red-400 font-mono font-bold">{rev.route}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Download Mobile App Showcase Banner */}
                  <div className="p-8 rounded-3xl bg-zinc-900/90 border border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-8 glass-card shadow-2xl">
                    <div className="space-y-4 max-w-lg">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-mono font-bold">
                        <Smartphone className="w-4 h-4 text-red-400" />
                        <span>Mobile App Available</span>
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                        Book On The Go With RedBus Master App
                      </h2>
                      <p className="text-xs md:text-sm text-zinc-300 leading-relaxed">
                        Track live GPS locations on interactive maps, access digital boarding passes, and enjoy exclusive app-only 20% discount vouchers!
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <div className="px-4 py-2.5 rounded-xl bg-black border border-zinc-800 text-white text-xs font-bold flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-red-500" />
                          <span>Google Play Store</span>
                        </div>
                        <div className="px-4 py-2.5 rounded-xl bg-black border border-zinc-800 text-white text-xs font-bold flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-amber-400" />
                          <span>Apple App Store</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <img src={mobileAppMockupImg} alt="Mobile App Mockup" className="w-40 h-40 object-cover rounded-2xl border-2 border-zinc-700 shadow-2xl" />
                    </div>
                  </div>

                  {/* FAQ Accordion Section */}
                  <div className="space-y-4 pt-4">
                    <h3 className="text-base font-black text-white font-mono uppercase tracking-wider flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-indigo-400" />
                      <span>Frequently Asked Questions</span>
                    </h3>

                    <div className="space-y-3">
                      {faqs.map((faq, idx) => (
                        <div key={idx} className="rounded-2xl bg-zinc-900/80 border border-zinc-800/80 overflow-hidden glass-card">
                          <button
                            onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}
                            className="w-full p-4 text-left font-bold text-xs text-white flex justify-between items-center cursor-pointer hover:bg-zinc-850 transition-all"
                          >
                            <span>{faq.q}</span>
                            <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${faqOpenIndex === idx ? 'rotate-180 text-red-500' : ''}`} />
                          </button>
                          {faqOpenIndex === idx && (
                            <div className="px-4 pb-4 text-xs text-zinc-400 leading-relaxed border-t border-zinc-850 pt-3">
                              {faq.a}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'search' && (
                <BusSearchModule
                  cities={cities}
                  userId={user.id}
                  favoriteRoutes={user.favoriteRoutes}
                  onToggleFavorite={handleToggleFavorite}
                  onSelectBus={(bId, schId, date) => {
                    setActiveBooking({ busId: bId, scheduleId: schId, travelDate: date });
                  }}
                />
              )}

              {activeTab === 'bookings' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-black text-white font-mono flex items-center gap-2">
                    <History className="w-5 h-5 text-red-500" />
                    <span>My Booking Statements Archive</span>
                  </h2>
                  
                  {bookings.length === 0 ? (
                    <p className="text-xs text-zinc-500 p-8 text-center bg-zinc-900/80 border border-zinc-800 rounded-2xl font-mono glass-card">
                      No prior booking statements catalogued.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {bookings.map(b => (
                        <div key={b.id} className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 hover:border-red-500/40 flex flex-col justify-between glass-card shadow-lg">
                          <div>
                            <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                              <span className="text-xs font-mono font-bold text-zinc-400">{b.pnr}</span>
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full font-mono ${
                                b.bookingStatus === 'Cancelled' ? 'bg-red-950 text-red-400' : b.bookingStatus === 'Completed' ? 'bg-blue-950 text-blue-400' : 'bg-emerald-950 text-emerald-400'
                              }`}>
                                {b.bookingStatus}
                              </span>
                            </div>
                            <div className="mt-3 space-y-1">
                              <h4 className="text-xs font-bold text-white">{b.boardingPoint} ➔ {b.droppingPoint}</h4>
                              <p className="text-[10px] text-zinc-400 font-mono">Journey Date: {b.travelDate}</p>
                              <p className="text-[10px] text-zinc-400 font-mono">Seats reserved: {b.seatNumbers.join(",")}</p>
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center text-xs">
                            <span className="font-mono text-emerald-400 font-bold">Paid: ₹{b.amountPaid}</span>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => generateTicketPDF(b)}
                                className="px-2.5 py-1 bg-red-950/60 border border-red-800/60 hover:bg-red-900/80 text-red-300 font-bold text-[11px] rounded-lg flex items-center gap-1.5 cursor-pointer font-mono transition-all"
                                title="Download PDF Ticket"
                              >
                                <Download className="w-3 h-3 text-red-400" />
                                <span>Download PDF</span>
                              </button>
                              <button
                                onClick={() => setViewTicketId(b.id)}
                                className="text-red-500 hover:text-red-400 font-bold uppercase tracking-wide text-xs cursor-pointer font-mono"
                              >
                                Open Pass ➔
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'wallet' && (
                <ProfileModule 
                  user={user} 
                  walletHistory={walletHistory}
                  onRefreshWallet={syncDashboard}
                  onRefreshPassengers={syncDashboard}
                  onAddPassenger={handleAddPassenger}
                  onDeletePassenger={handleDeletePassenger}
                  onToggleFavorite={handleToggleFavorite}
                />
              )}

              {activeTab === 'offers' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-black text-white font-mono flex items-center gap-2">
                    <Tag className="w-5 h-5 text-amber-500" />
                    <span>Exclusive SaaS Coupons & Vouchers</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {coupons.map(cp => (
                      <div key={cp.id} className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 relative overflow-hidden flex flex-col justify-between glass-card shadow-xl">
                        <div className="absolute -right-4 -top-4 w-20 h-20 bg-red-600/10 rounded-full blur-xl pointer-events-none" />
                        <div>
                          <span className="bg-red-950/80 border border-red-800 text-red-400 text-xs font-mono font-black px-3.5 py-1.5 rounded-xl inline-block">
                            {cp.code}
                          </span>
                          <p className="text-xs text-zinc-200 mt-3 font-semibold">{cp.description}</p>
                          <p className="text-[10px] text-zinc-500 font-mono mt-1">Min ticket fare: ₹{cp.minBookingAmount}</p>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(cp.code);
                            alert(`Promo code ${cp.code} copied to clipboard!`);
                          }}
                          className="mt-4 text-xs font-bold text-red-500 hover:text-red-400 uppercase text-left cursor-pointer font-mono flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Promo Code</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-black text-white font-mono flex items-center gap-2">
                    <Bell className="w-5 h-5 text-indigo-400" />
                    <span>Communications Log & Alerts</span>
                  </h2>
                  
                  {notifications.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-8 text-center bg-zinc-900/80 border border-zinc-800 rounded-2xl font-mono glass-card">No alerts logged.</p>
                  ) : (
                    <div className="space-y-3">
                      {notifications.map(n => (
                        <div key={n.id} className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 flex items-start gap-3 glass-card">
                          <div className="p-2.5 bg-zinc-950 rounded-xl border border-zinc-800 text-indigo-400 shrink-0">
                            <Bell className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white">{n.title}</h4>
                            <p className="text-xs text-zinc-300 mt-0.5">{n.message}</p>
                            <span className="text-[10px] text-zinc-500 font-mono mt-1 block">{new Date(n.date).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'favorites' && (
                <ProfileModule 
                  user={user} 
                  walletHistory={walletHistory}
                  onRefreshWallet={syncDashboard}
                  onRefreshPassengers={syncDashboard}
                  onAddPassenger={handleAddPassenger}
                  onDeletePassenger={handleDeletePassenger}
                  onToggleFavorite={handleToggleFavorite}
                />
              )}

              {activeTab === 'referral' && (
                <div className="space-y-6">
                  <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 p-8 text-white shadow-2xl">
                    <div className="relative z-10 max-w-xl space-y-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur text-xs font-bold font-mono tracking-wider uppercase">
                        <Gift className="w-3.5 h-3.5" /> Unlimited Referral Rewards
                      </span>
                      <h2 className="text-2xl md:text-3xl font-black tracking-tight">Refer Friends & Earn ₹150 Wallet Cash!</h2>
                      <p className="text-xs text-red-100 leading-relaxed">
                        Share your personal referral code with friends. When they book their first intercity bus ride on RedBus Master, both of you get ₹150 credited to your RedBus Wallet!
                      </p>
                    </div>
                    <Gift className="absolute -right-6 -bottom-6 w-64 h-64 text-white/10 pointer-events-none" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 space-y-4 shadow-xl glass-card">
                      <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Your Personal Referral Code</h3>
                      
                      <div className="p-4 bg-zinc-950 border border-dashed border-red-500/50 rounded-2xl flex items-center justify-between gap-4">
                        <div>
                          <span className="text-[10px] text-zinc-500 uppercase font-mono font-bold block">Referral Code</span>
                          <span className="text-lg font-mono font-black text-white tracking-widest">REDBUS-{user?.name.split(' ')[0].toUpperCase() || 'USER'}150</span>
                        </div>

                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`REDBUS-${user?.name.split(' ')[0].toUpperCase() || 'USER'}150`);
                            alert("Referral code copied to clipboard!");
                          }}
                          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-all shadow-lg cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                          <span>Copy Code</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          onClick={() => {
                            const text = `Book your bus tickets on RedBus Master with code REDBUS-${user?.name.split(' ')[0].toUpperCase() || 'USER'}150 and get ₹150 off! https://redbusmaster.com`;
                            window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
                          }}
                          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-md"
                        >
                          <Share2 className="w-4 h-4" />
                          <span>Share on WhatsApp</span>
                        </button>

                        <button
                          onClick={async () => {
                            try {
                              const res = await fetch('/api/wallet/topup', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ userId: user?.id, amount: 150 })
                              });
                              const data = await res.json();
                              if (data.success) {
                                alert("Trial Referral Bonus of ₹150 credited to your RedBus Wallet!");
                                syncDashboard();
                              }
                            } catch (e) {
                              console.error(e);
                            }
                          }}
                          className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 font-bold text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer"
                        >
                          <Gift className="w-4 h-4 text-amber-400" />
                          <span>Claim Trial ₹150 Bonus</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 space-y-4 shadow-xl glass-card">
                      <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Referral Rewards Summary</h3>
                      <div className="space-y-3">
                        <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl flex justify-between items-center font-mono text-xs">
                          <span className="text-zinc-400">Total Cash Earned</span>
                          <span className="font-black text-emerald-400 text-sm">₹450</span>
                        </div>
                        <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl flex justify-between items-center font-mono text-xs">
                          <span className="text-zinc-400">Friends Joined</span>
                          <span className="font-black text-indigo-400 text-sm">3 Travelers</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'saved-passengers' && (
                <ProfileModule 
                  user={user} 
                  walletHistory={walletHistory}
                  onRefreshWallet={syncDashboard}
                  onRefreshPassengers={syncDashboard}
                  onAddPassenger={handleAddPassenger}
                  onDeletePassenger={handleDeletePassenger}
                  onToggleFavorite={handleToggleFavorite}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileModule 
                  user={user} 
                  walletHistory={walletHistory}
                  onRefreshWallet={syncDashboard}
                  onRefreshPassengers={syncDashboard}
                  onAddPassenger={handleAddPassenger}
                  onDeletePassenger={handleDeletePassenger}
                  onToggleFavorite={handleToggleFavorite}
                />
              )}

              {activeTab.startsWith('admin-') && (
                <AdminDashboard 
                  activeTab={activeTab} 
                  setActiveTab={setActiveTab} 
                  onRefreshWallet={syncDashboard} 
                />
              )}
            </>
          )}
        </div>

        {/* AI Travel Concierge Floating Chat Modal */}
        {showAiModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-zinc-950 border border-red-500/40 rounded-3xl shadow-2xl overflow-hidden glass-card flex flex-col h-[520px]">
              {/* Modal Header */}
              <div className="p-4 bg-gradient-to-r from-red-950/80 via-zinc-900 to-amber-950/80 border-b border-zinc-800 flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-red-600/30 border border-red-500/50 flex items-center justify-center text-amber-400">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                      <span>RedBus AI Concierge</span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    </h3>
                    <p className="text-[10px] text-zinc-400 font-mono">Gemini 2.5 Flash Intercity Advisor</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAiModal(false)}
                  className="p-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Messages Body */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs">
                {aiMessages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3.5 rounded-2xl ${
                      msg.sender === 'user'
                        ? 'bg-red-600 text-white rounded-br-none shadow-md'
                        : 'bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-bl-none shadow-md'
                    }`}>
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      <span className="text-[9px] opacity-70 font-mono mt-1 block text-right">{msg.time}</span>
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div className="flex justify-start">
                    <div className="bg-zinc-900 border border-zinc-800 text-zinc-400 p-3 rounded-2xl rounded-bl-none flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
                      <span>Gemini is thinking...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendAiMessage} className="p-3 bg-zinc-900 border-t border-zinc-800 flex gap-2">
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder="Ask route recommendations, sleeper berth tips..."
                  className="flex-1 bg-zinc-950 text-white px-3.5 py-2.5 rounded-xl border border-zinc-800 outline-none text-xs font-mono placeholder:text-zinc-600 focus:border-red-500"
                />
                <button
                  type="submit"
                  disabled={aiLoading || !aiQuery.trim()}
                  className="px-4 py-2.5 bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Women Safety & Emergency SOS Shield Modal */}
        {showSosModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-zinc-950 border border-red-500/40 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl glass-card relative overflow-hidden">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-6 h-6 text-red-500 animate-bounce" />
                  <div>
                    <h3 className="text-base font-black text-white font-mono">24/7 Safety & SOS Emergency Guard</h3>
                    <p className="text-xs text-zinc-400">Live GPS tracking & women passenger protection</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSosModal(false)}
                  className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl hover:text-white text-zinc-400 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* Emergency Hotline Button */}
                <div className="p-4 rounded-2xl bg-red-950/60 border border-red-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-red-400 uppercase">RedBus 24/7 Control Room</span>
                    <h4 className="text-sm font-extrabold text-white">1800-REDBUS-SAFE (1800-733-287)</h4>
                  </div>
                  <button
                    onClick={() => alert("Directly contacting RedBus 24/7 Security Command Room...")}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl shadow-lg cursor-pointer transition-all flex items-center gap-1"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call SOS</span>
                  </button>
                </div>

                {/* Share Live Location Link */}
                <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
                  <h4 className="font-extrabold text-white flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-emerald-400" />
                    <span>Share Live Trip GPS with Family</span>
                  </h4>
                  <p className="text-zinc-400 text-[11px]">Generate a private 128-bit encrypted tracking URL that updates your bus location every 15 seconds.</p>
                  
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      readOnly
                      value={`https://redbusmaster.com/track/live?pnr=${bookings[0]?.pnr || 'RB982400'}&key=a8f12`}
                      className="flex-1 bg-zinc-950 px-3 py-2 rounded-xl border border-zinc-800 font-mono text-[10px] text-zinc-300 outline-none"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`https://redbusmaster.com/track/live?pnr=${bookings[0]?.pnr || 'RB982400'}&key=a8f12`);
                        setSosLinkCopied(true);
                        setTimeout(() => setSosLinkCopied(false), 3000);
                      }}
                      className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                    >
                      {sosLinkCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{sosLinkCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {/* Safety Features Checklist */}
                <div className="space-y-2 pt-1">
                  <h4 className="font-bold text-zinc-300 font-mono text-[11px] uppercase tracking-wider">Women Traveller Guarantees</h4>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
                    <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-xl border border-zinc-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Dedicated Ladies Berths</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-xl border border-zinc-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Background Verified Crew</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-xl border border-zinc-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>GPS Satellite Geo-Fencing</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-xl border border-zinc-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>CCTV Monitored Depots</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Premium Enterprise Footer */}
        <footer className="mt-12 border-t border-zinc-800/80 bg-zinc-950/90 p-8 text-xs text-zinc-400 space-y-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center font-bold text-white shadow-md">
                  <Bus className="w-4 h-4" />
                </div>
                <span className="text-sm font-black text-white">RedBus MASTER</span>
              </div>
              <p className="text-[11px] leading-relaxed text-zinc-500">
                India's premier bus booking SaaS platform. Experience guaranteed seat berths, verified multi-axle Volvo sleepers, and instant wallet refunds.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider">Quick Navigation</h4>
              <ul className="space-y-1.5 text-[11px] text-zinc-400">
                <li><button onClick={() => setActiveTab('search')} className="hover:text-white cursor-pointer">Search Bus Schedules</button></li>
                <li><button onClick={() => setActiveTab('bookings')} className="hover:text-white cursor-pointer">My Bookings Archive</button></li>
                <li><button onClick={() => setActiveTab('wallet')} className="hover:text-white cursor-pointer">RedBus Wallet Cash</button></li>
                <li><button onClick={() => setActiveTab('referral')} className="hover:text-white cursor-pointer">Refer & Earn ₹150</button></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider">Top Routes</h4>
              <ul className="space-y-1.5 text-[11px] text-zinc-400">
                <li><button onClick={() => setActiveTab('search')} className="hover:text-white cursor-pointer">Mumbai to Pune AC Sleeper</button></li>
                <li><button onClick={() => setActiveTab('search')} className="hover:text-white cursor-pointer">Bangalore to Goa Volvo</button></li>
                <li><button onClick={() => setActiveTab('search')} className="hover:text-white cursor-pointer">Hyderabad to Bangalore</button></li>
                <li><button onClick={() => setActiveTab('search')} className="hover:text-white cursor-pointer">Delhi to Manali Scania</button></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider">24/7 Support Helpline</h4>
              <p className="text-[11px] text-zinc-400">Toll Free: <strong className="text-white font-mono">1800-2026-REDBUS</strong></p>
              <p className="text-[11px] text-zinc-400">Email: <span className="text-zinc-300 font-mono">support@redbusmaster.com</span></p>
              <div className="pt-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-[10px] text-zinc-500 font-mono">256-Bit SSL Encrypted</span>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto border-t border-zinc-800/80 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-zinc-500 font-mono">
            <p>© 2026 RedBus Master Enterprise. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>PCI-DSS Verified</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
