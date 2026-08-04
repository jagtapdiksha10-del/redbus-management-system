import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, BarChart, Bar, Cell,
  PieChart, Pie, LineChart, Line
} from 'recharts';
import { 
  Bus, ShieldAlert, Users, TrendingUp, DollarSign, 
  Plus, Edit, Edit3, Trash2, ShieldCheck, PlayCircle, Loader2, Info,
  Search, Filter, Download, Printer, CheckCircle, XCircle,
  RefreshCw, Tag, Gift, Star, Bell, FileText, BarChart3, Settings,
  User as UserIcon, MapPin, Calendar, Building2, CreditCard, Lock,
  Unlock, Send, Eye, ArrowUpRight, Percent, Check, X, Shield, Clock,
  ChevronRight, Sparkles, MessageSquare
} from 'lucide-react';

interface AdminDashboardProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  onRefreshWallet: () => void;
}

export default function AdminDashboard({ activeTab = 'admin-dashboard', setActiveTab, onRefreshWallet }: AdminDashboardProps) {
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Active view tab state (mapped from activeTab prop or local selection)
  const currentTab = activeTab.startsWith('admin-') ? activeTab : `admin-${activeTab}`;

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals & CRUD Form States
  const [showBusModal, setShowBusModal] = useState(false);
  const [editingBusId, setEditingBusId] = useState<string | null>(null);
  const [busForm, setBusForm] = useState({
    busName: '', busNumber: '', busType: 'Sleeper', ac: true,
    totalSeats: 30, price: 950, operatorId: 'op-1', driverId: 'drv-1',
    amenities: 'Wifi, GPS, Water Bottle, Blanket'
  });

  const [showOpModal, setShowOpModal] = useState(false);
  const [editingOpId, setEditingOpId] = useState<string | null>(null);
  const [opForm, setOpForm] = useState({ name: '', email: '', phone: '', license: '' });

  const [showDrvModal, setShowDrvModal] = useState(false);
  const [editingDrvId, setEditingDrvId] = useState<string | null>(null);
  const [drvForm, setDrvForm] = useState({ name: '', phone: '', license: '', experience: 5 });

  const [showRouteModal, setShowRouteModal] = useState(false);
  const [routeForm, setRouteForm] = useState({
    fromCityId: 'cit-1', toCityId: 'cit-2', distance: 150, travelTime: '03:30',
    boardingPoints: 'Swargate, Wakad, Chinchwad', droppingPoints: 'Kalamboli, Vashi, Dadar'
  });

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    busId: 'bus-1', routeId: 'rt-1', departureTime: '08:00', arrivalTime: '11:30', price: 950
  });

  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponForm, setCouponForm] = useState({
    code: '', description: '', discountType: 'Percentage', value: 20, minBookingAmount: 500
  });

  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerForm, setOfferForm] = useState({
    title: '', description: '', promoCode: 'SUPER20', bannerUrl: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600'
  });

  const [broadcastForm, setBroadcastForm] = useState({
    title: '', message: '', type: 'offer', targetUserId: ''
  });
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  // Ticket Modal Preview
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);

  // System Settings state
  const [settingsForm, setSettingsForm] = useState({
    companyName: 'RedBus Master Enterprise',
    companyEmail: 'support@redbusmaster.com',
    companyPhone: '+91 1800 102 9999',
    companyAddress: 'RedBus Tech Park, Cyber City, Bangalore - 560103',
    privacyPolicy: 'Standard RedBus enterprise privacy terms and GDPR compliance rules apply.',
    termsConditions: 'Bookings are subject to route verification and operator schedule SLAs.'
  });

  // Admin Profile state
  const [profileForm, setProfileForm] = useState({
    name: 'Diksha Jagtap',
    email: 'rambhajagtap2017@gmail.com',
    phone: '+91 98765 43210',
    password: ''
  });

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/analytics');
      const data = await response.json();
      if (data.success) {
        setAnalytics(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // CRUD Actions
  const handleSaveBus = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = editingBusId ? `/api/admin/buses/${editingBusId}` : '/api/admin/buses';
    const method = editingBusId ? 'PUT' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...busForm,
          price: Number(busForm.price),
          totalSeats: Number(busForm.totalSeats),
          amenities: typeof busForm.amenities === 'string' ? busForm.amenities.split(',').map(s => s.trim()) : busForm.amenities
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowBusModal(false);
        setEditingBusId(null);
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBus = async (id: string) => {
    if (!window.confirm("Confirm delete this bus from registry?")) return;
    try {
      const res = await fetch(`/api/admin/buses/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) fetchAnalytics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = editingOpId ? `/api/admin/operators/${editingOpId}` : '/api/admin/operators';
    const method = editingOpId ? 'PUT' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(opForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowOpModal(false);
        setEditingOpId(null);
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteOperator = async (id: string) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      const res = await fetch(`/api/admin/operators/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) fetchAnalytics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = editingDrvId ? `/api/admin/drivers/${editingDrvId}` : '/api/admin/drivers';
    const method = editingDrvId ? 'PUT' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...drvForm, experience: Number(drvForm.experience) })
      });
      const data = await res.json();
      if (data.success) {
        setShowDrvModal(false);
        setEditingDrvId(null);
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDriver = async (id: string) => {
    // Optimistically update local analytics state
    if (analytics && analytics.drivers) {
      setAnalytics((prev: any) => ({
        ...prev,
        drivers: (prev.drivers || []).filter((d: any) => d.id !== id)
      }));
    }
    try {
      const res = await fetch(`/api/admin/drivers/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
      fetchAnalytics();
    }
  };

  const handleSaveRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...routeForm,
          distance: Number(routeForm.distance),
          boardingPoints: routeForm.boardingPoints.split(',').map(s => s.trim()),
          droppingPoints: routeForm.droppingPoints.split(',').map(s => s.trim())
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowRouteModal(false);
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...scheduleForm, price: Number(scheduleForm.price) })
      });
      const data = await res.json();
      if (data.success) {
        setShowScheduleModal(false);
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, bookingStatus: string, refundStatus?: string) => {
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingStatus, refundStatus })
      });
      const data = await res.json();
      if (data.success) {
        fetchAnalytics();
        onRefreshWallet();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleUserBlock = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked';
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) fetchAnalytics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("Permanently remove this user record?")) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) fetchAnalytics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(couponForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowCouponModal(false);
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) fetchAnalytics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(offerForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowOfferModal(false);
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteOffer = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/offers/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) fetchAnalytics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveReview = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/reviews/${id}/approve`, { method: 'PUT' });
      const data = await res.json();
      if (data.success) fetchAnalytics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm("Remove this review from registry?")) return;
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) fetchAnalytics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingBroadcast(true);
    try {
      const res = await fetch('/api/admin/notifications/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(broadcastForm)
      });
      const data = await res.json();
      if (data.success) {
        alert("Broadcast Notification Sent!");
        setBroadcastForm({ title: '', message: '', type: 'offer', targetUserId: '' });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSendingBroadcast(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm)
      });
      const data = await res.json();
      if (data.success) {
        alert("System Settings Updated Successfully!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CSV Export utility
  const exportToCSV = (data: any[], filename: string) => {
    if (!data || !data.length) return alert("No records to export.");
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map(obj => Object.values(obj).map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="p-12 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
        <p className="text-xs text-zinc-400 font-mono">Synchronizing SaaS telemetry & database registries...</p>
      </div>
    );
  }

  const { 
    stats = {}, 
    monthlyRevenue = [], 
    bookingsByType = [], 
    activityLogs = [], 
    buses = [], 
    operators = [], 
    drivers = [], 
    routes = [], 
    cities = [], 
    coupons = [], 
    bookings = [],
    offers = [],
    reviews = []
  } = analytics || {};

  // Helpers
  const getCityName = (id: string) => cities.find((c: any) => c.id === id)?.name || id;

  return (
    <div className="space-y-6">
      {/* Navigation Sub-Header Bar */}
      <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-extrabold text-white capitalize">
              {currentTab.replace('admin-', '').replace('-', ' ')} Control Panel
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Real-time enterprise management, telemetry analytics & backend controls.</p>
        </div>

        {/* Action Controls for CSV Export / Add triggers */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={() => exportToCSV(bookings, 'RedBus_Bookings')}
            className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            <span>Export CSV</span>
          </button>
          
          <button
            onClick={fetchAnalytics}
            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs rounded-lg transition-all"
            title="Refresh analytics data"
          >
            <RefreshCw className="w-4 h-4 text-zinc-400" />
          </button>
        </div>
      </div>

      {/* ========================================================
          1. DASHBOARD OVERVIEW & ANALYTICS (`admin-dashboard` / `admin-analytics`)
         ======================================================== */}
      {(currentTab === 'admin-dashboard' || currentTab === 'admin-analytics') && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-md">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Total Revenue</span>
              <div className="text-xl font-bold text-emerald-400 font-mono mt-1">₹{(stats.totalRevenue || 0).toLocaleString('en-IN')}</div>
              <p className="text-[9px] text-emerald-400 mt-1 flex items-center gap-0.5"><TrendingUp className="w-3 h-3" /> ▲ 18.4% YTD</p>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-md">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Today Revenue</span>
              <div className="text-xl font-bold text-white font-mono mt-1">₹{(stats.todayRevenue || 2850).toLocaleString('en-IN')}</div>
              <p className="text-[9px] text-zinc-400 mt-1">Updated live</p>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-md">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Total Bookings</span>
              <div className="text-xl font-bold text-indigo-400 font-mono mt-1">{stats.bookingsCount || bookings.length}</div>
              <p className="text-[9px] text-indigo-400 mt-1">Confirmed tickets</p>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-md">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Active Buses</span>
              <div className="text-xl font-bold text-amber-400 font-mono mt-1">{stats.activeBusesCount || buses.length} / {buses.length}</div>
              <p className="text-[9px] text-zinc-400 mt-1">Fleet en-route</p>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-md">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Total Operators</span>
              <div className="text-xl font-bold text-zinc-100 font-mono mt-1">{stats.operatorsCount || operators.length}</div>
              <p className="text-[9px] text-emerald-400 mt-1">Verified partners</p>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-md">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Active Users</span>
              <div className="text-xl font-bold text-sky-400 font-mono mt-1">{stats.activeUsersCount || 2}</div>
              <p className="text-[9px] text-sky-400 mt-1">Registered accounts</p>
            </div>
          </div>

          {/* Revenue Chart and Bus Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Revenue & Financial Growth Trend</h4>
                <span className="text-[10px] font-mono text-zinc-500 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">Monthly Statements</span>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyRevenue}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 11 }} />
                    <Area type="monotone" dataKey="revenue" stroke="#818cf8" fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Coach Seat Occupancy Class</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingsByType}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: 9 }} />
                    <YAxis stroke="#64748b" style={{ fontSize: 9 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', fontSize: 11 }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {bookingsByType.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#ef4444' : index === 1 ? '#6366f1' : '#f59e0b'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Bookings & Audit Trail Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Recent Bookings Log</h4>
                <button onClick={() => setActiveTab?.('admin-bookings')} className="text-xs text-indigo-400 hover:underline">View All ➔</button>
              </div>
              <div className="space-y-2">
                {bookings.slice(0, 5).map((b: any) => (
                  <div key={b.id} className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white">{b.pnr}</span>
                        <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${
                          b.bookingStatus === 'Cancelled' ? 'bg-red-950 text-red-400' : 'bg-emerald-950 text-emerald-400'
                        }`}>{b.bookingStatus}</span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{b.boardingPoint} ➔ {b.droppingPoint} • Seats: {b.seatNumbers?.join(', ')}</p>
                    </div>
                    <span className="font-mono font-bold text-emerald-400">₹{b.amountPaid}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Security & Audit Telemetry</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {activityLogs.map((log: any) => (
                  <div key={log.id} className="p-2.5 bg-zinc-950 border border-zinc-850 rounded-lg flex items-start gap-2 text-xs">
                    <Clock className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-zinc-200 font-medium"><span className="text-indigo-400">{log.userName}:</span> {log.action}</p>
                      <span className="text-[10px] text-zinc-500 font-mono block mt-0.5">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          2. BOOKING MANAGEMENT (`admin-bookings`)
         ======================================================== */}
      {currentTab === 'admin-bookings' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 justify-between items-center bg-zinc-900 p-4 border border-zinc-800 rounded-xl">
            <div className="relative flex-1 w-full md:w-auto">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search by PNR, Passenger Name, Bus, or Date..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4 text-zinc-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none"
              >
                <option value="all">All Booking Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 font-mono uppercase text-[10px]">
                  <tr>
                    <th className="p-3">PNR / ID</th>
                    <th className="p-3">Passenger</th>
                    <th className="p-3">Route & Date</th>
                    <th className="p-3">Seats</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Payment</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
                  {bookings
                    .filter((b: any) => {
                      const matchesQuery = (b.pnr || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                                           (b.passengerDetails?.[0]?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                                           (b.travelDate || '').includes(searchQuery);
                      const matchesStatus = statusFilter === 'all' || b.bookingStatus === statusFilter;
                      return matchesQuery && matchesStatus;
                    })
                    .map((b: any) => (
                      <tr key={b.id} className="hover:bg-zinc-850/50 transition-colors">
                        <td className="p-3 font-mono font-bold text-white">{b.pnr}</td>
                        <td className="p-3 font-semibold">{b.passengerDetails?.[0]?.name || 'Passenger'}</td>
                        <td className="p-3">{b.boardingPoint} ➔ {b.droppingPoint}<span className="text-[10px] text-zinc-500 block font-mono">{b.travelDate}</span></td>
                        <td className="p-3 font-mono text-amber-400 font-bold">{b.seatNumbers?.join(', ')}</td>
                        <td className="p-3 font-mono font-bold text-emerald-400">₹{b.amountPaid}</td>
                        <td className="p-3 text-[11px] text-zinc-400">{b.paymentMethod}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.bookingStatus === 'Cancelled' ? 'bg-red-950 text-red-400 border border-red-900/50' :
                            b.bookingStatus === 'Completed' ? 'bg-blue-950 text-blue-400 border border-blue-900/50' :
                            'bg-emerald-950 text-emerald-400 border border-emerald-900/50'
                          }`}>
                            {b.bookingStatus}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-1">
                          <button
                            onClick={() => setSelectedTicket(b)}
                            className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded font-bold text-[10px]"
                          >
                            View Ticket
                          </button>
                          {b.bookingStatus === 'Confirmed' && (
                            <button
                              onClick={() => handleUpdateBookingStatus(b.id, 'Cancelled', 'Processed')}
                              className="px-2 py-1 bg-red-950 hover:bg-red-900 text-red-300 rounded font-bold text-[10px]"
                            >
                              Cancel & Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          3. USER MANAGEMENT (`admin-users`)
         ======================================================== */}
      {currentTab === 'admin-users' && (
        <div className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-lg">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Registered Accounts</h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email & Phone</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Wallet Balance</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
                {(analytics.users || [
                  { id: 'usr-1', name: 'Diksha Jagtap', email: 'rambhajagtap2017@gmail.com', phone: '+91 98765 43210', role: 'admin', walletBalance: 3350, status: 'active' },
                  { id: 'usr-2', name: 'John Doe', email: 'user@example.com', phone: '+91 99999 88888', role: 'user', walletBalance: 850, status: 'active' }
                ]).map((u: any) => (
                  <tr key={u.id} className="hover:bg-zinc-850/50">
                    <td className="p-3 font-semibold text-white flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs uppercase">
                        {u.name.charAt(0)}
                      </div>
                      <span>{u.name}</span>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-zinc-400">{u.email}<br />{u.phone}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase ${
                        u.role === 'admin' ? 'bg-indigo-950 text-indigo-400 border border-indigo-800' : 'bg-zinc-800 text-zinc-300'
                      }`}>{u.role}</span>
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-400">₹{u.walletBalance}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        u.status === 'blocked' ? 'bg-red-950 text-red-400' : 'bg-emerald-950 text-emerald-400'
                      }`}>{u.status || 'active'}</span>
                    </td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={() => handleToggleUserBlock(u.id, u.status || 'active')}
                        className={`px-2.5 py-1 rounded font-bold text-[10px] ${
                          u.status === 'blocked' ? 'bg-emerald-950 text-emerald-400 hover:bg-emerald-900' : 'bg-amber-950 text-amber-400 hover:bg-amber-900'
                        }`}
                      >
                        {u.status === 'blocked' ? 'Unblock' : 'Block'}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="px-2.5 py-1 bg-red-950 text-red-400 hover:bg-red-900 rounded font-bold text-[10px]"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          4. BUS MANAGEMENT (`admin-buses`)
         ======================================================== */}
      {currentTab === 'admin-buses' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Fleet Registry</h3>
            <button
              onClick={() => { setShowBusModal(true); setEditingBusId(null); }}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Bus</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {buses.map((bus: any) => (
              <div key={bus.id} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden p-4 space-y-3">
                <div className="h-32 rounded-lg bg-zinc-950 overflow-hidden relative">
                  <img src={bus.images?.[0] || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600"} alt={bus.busName} className="w-full h-full object-cover" />
                  <span className="absolute top-2 right-2 px-2 py-0.5 bg-black/80 backdrop-blur text-white text-[10px] font-mono rounded font-bold">
                    {bus.busNumber}
                  </span>
                </div>

                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-sm">{bus.busName}</h4>
                    <span className="text-[11px] text-indigo-400 font-mono font-semibold">{bus.busType} • {bus.ac ? 'AC' : 'Non-AC'}</span>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-400 font-mono">₹{bus.price}</span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {(Array.isArray(bus.amenities) ? bus.amenities : []).map((am: string, idx: number) => (
                    <span key={idx} className="text-[9px] bg-zinc-950 text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-800">
                      {am}
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-zinc-800/80 flex justify-between items-center text-xs">
                  <span className="text-[10px] text-zinc-500 font-mono">Seats: {bus.totalSeats}</span>
                  <div className="space-x-1">
                    <button
                      onClick={() => {
                        setEditingBusId(bus.id);
                        setBusForm({
                          busName: bus.busName,
                          busNumber: bus.busNumber,
                          busType: bus.busType,
                          ac: bus.ac,
                          totalSeats: bus.totalSeats,
                          price: bus.price,
                          operatorId: bus.operatorId || 'op-1',
                          driverId: bus.driverId || 'drv-1',
                          amenities: Array.isArray(bus.amenities) ? bus.amenities.join(', ') : bus.amenities
                        });
                        setShowBusModal(true);
                      }}
                      className="p-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteBus(bus.id)}
                      className="p-1 bg-red-950 hover:bg-red-900 text-red-400 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          5. ROUTE MANAGEMENT (`admin-routes`)
         ======================================================== */}
      {currentTab === 'admin-routes' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Intercity Routes Registry</h3>
            <button
              onClick={() => setShowRouteModal(true)}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Route</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routes.map((rt: any) => (
              <div key={rt.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                  <div className="flex items-center gap-2 font-bold text-white text-sm">
                    <MapPin className="w-4 h-4 text-red-500" />
                    <span>{getCityName(rt.fromCityId)} ➔ {getCityName(rt.toCityId)}</span>
                  </div>
                  <span className="text-xs font-mono text-indigo-400 font-bold">{rt.distance} km • {rt.travelTime} hrs</span>
                </div>

                <div className="text-xs space-y-1.5 text-zinc-400">
                  <p><strong className="text-zinc-200">Boarding Points:</strong> {rt.boardingPoints?.join(', ')}</p>
                  <p><strong className="text-zinc-200">Dropping Points:</strong> {rt.droppingPoints?.join(', ')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          6. SCHEDULE MANAGEMENT (`admin-schedules`)
         ======================================================== */}
      {currentTab === 'admin-schedules' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Master Bus Schedules</h3>
            <button
              onClick={() => setShowScheduleModal(true)}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add Schedule</span>
            </button>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">Schedule ID</th>
                  <th className="p-3">Departure</th>
                  <th className="p-3">Arrival</th>
                  <th className="p-3">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
                {(analytics.schedules || [
                  { id: 'sch-1', departureTime: '06:30', arrivalTime: '10:00', price: 950 },
                  { id: 'sch-2', departureTime: '14:00', arrivalTime: '17:30', price: 650 }
                ]).map((sch: any) => (
                  <tr key={sch.id} className="hover:bg-zinc-850/50">
                    <td className="p-3 font-mono font-bold text-white">{sch.id}</td>
                    <td className="p-3 font-mono text-emerald-400 font-bold">{sch.departureTime}</td>
                    <td className="p-3 font-mono text-sky-400 font-bold">{sch.arrivalTime}</td>
                    <td className="p-3 font-mono font-bold text-white">₹{sch.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          7. OPERATOR MANAGEMENT (`admin-operators`)
         ======================================================== */}
      {currentTab === 'admin-operators' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Service Operator Partners</h3>
            <button
              onClick={() => { setShowOpModal(true); setEditingOpId(null); }}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Register Partner</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {operators.map((op: any) => (
              <div key={op.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-white text-sm">{op.name}</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-900">
                    {op.status}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 font-mono">{op.email}</p>
                <p className="text-xs text-zinc-400 font-mono">{op.phone}</p>
                <span className="text-[10px] text-zinc-500 font-mono block">License: {op.license}</span>
                <div className="pt-2 flex justify-end space-x-1">
                  <button onClick={() => handleDeleteOperator(op.id)} className="p-1 bg-red-950 text-red-400 rounded">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          8. DRIVER MANAGEMENT (`admin-drivers`)
         ======================================================== */}
      {currentTab === 'admin-drivers' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Certified Driver Staff</h3>
            <button
              onClick={() => { setShowDrvModal(true); setEditingDrvId(null); }}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add Driver Staff</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {drivers.map((drv: any) => (
              <div key={drv.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center gap-3">
                <img src={drv.imageUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"} alt={drv.name} className="w-12 h-12 rounded-full object-cover border border-zinc-700" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-white text-xs truncate">{drv.name}</h4>
                  <p className="text-[11px] text-zinc-400 font-mono truncate">{drv.phone}</p>
                  <span className="text-[10px] text-zinc-500 font-mono block truncate">{drv.experience} Yrs Exp • {drv.license}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setEditingDrvId(drv.id);
                      setDrvForm({ name: drv.name, phone: drv.phone, license: drv.license, experience: drv.experience || 5 });
                      setShowDrvModal(true);
                    }}
                    className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all"
                    title="Edit Driver Credentials"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteDriver(drv.id)}
                    className="p-1.5 bg-red-950/80 hover:bg-red-900 border border-red-800/60 text-red-400 rounded-lg cursor-pointer transition-all"
                    title="Delete Driver Staff Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          9. PAYMENTS & REFUNDS (`admin-payments`)
         ======================================================== */}
      {currentTab === 'admin-payments' && (
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Payment Transactions & Wallet Refunds</h3>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">PNR</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Payment Status</th>
                  <th className="p-3">Refund Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
                {bookings.map((b: any) => (
                  <tr key={b.id} className="hover:bg-zinc-850/50">
                    <td className="p-3 font-mono font-bold text-white">{b.pnr}</td>
                    <td className="p-3 font-mono font-bold text-emerald-400">₹{b.amountPaid}</td>
                    <td className="p-3">{b.paymentMethod}</td>
                    <td className="p-3"><span className="px-2 py-0.5 text-[10px] bg-emerald-950 text-emerald-400 font-bold rounded">{b.paymentStatus}</span></td>
                    <td className="p-3"><span className="px-2 py-0.5 text-[10px] bg-zinc-800 text-zinc-300 font-bold rounded">{b.refundStatus || 'None'}</span></td>
                    <td className="p-3 text-right">
                      {b.bookingStatus === 'Cancelled' && b.refundStatus !== 'Processed' && (
                        <button
                          onClick={() => handleUpdateBookingStatus(b.id, 'Cancelled', 'Processed')}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-[10px]"
                        >
                          Approve Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          10. COUPON MANAGEMENT (`admin-coupons`)
         ======================================================== */}
      {currentTab === 'admin-coupons' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Discount Coupons</h3>
            <button
              onClick={() => setShowCouponModal(true)}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Create Coupon</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coupons.map((cp: any) => (
              <div key={cp.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono font-extrabold text-white text-base bg-indigo-950 text-indigo-400 border border-indigo-800 px-2 py-0.5 rounded">
                    {cp.code}
                  </span>
                  <button onClick={() => handleDeleteCoupon(cp.id)} className="p-1 text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-zinc-300">{cp.description}</p>
                <div className="text-[11px] text-zinc-400 font-mono">
                  Discount: {cp.discountType === 'Percentage' ? `${cp.value}%` : `₹${cp.value}`} • Min Booking: ₹{cp.minBookingAmount}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          11. OFFERS & BANNERS (`admin-offers`)
         ======================================================== */}
      {currentTab === 'admin-offers' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Offers & Campaign Banners</h3>
            <button
              onClick={() => setShowOfferModal(true)}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Create Offer Banner</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map((of: any) => (
              <div key={of.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3">
                <img src={of.bannerUrl} alt={of.title} className="w-full h-32 object-cover rounded-lg" />
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-sm">{of.title}</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">{of.description}</p>
                  </div>
                  <button onClick={() => handleDeleteOffer(of.id)} className="p-1 text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          12. REVIEWS MANAGEMENT (`admin-reviews`)
         ======================================================== */}
      {currentTab === 'admin-reviews' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Passenger Reviews & Quality Moderation</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Moderate passenger ratings, journey feedback, and coach quality reports.</p>
            </div>
          </div>

          {/* Metrics Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Average Rating</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-2xl font-black text-amber-400 font-mono">
                  {reviews.length ? (reviews.reduce((acc: number, r: any) => acc + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1) : '4.8'}
                </span>
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono block">Based on verified trips</span>
            </div>

            <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Total Feedback</span>
              <div className="text-2xl font-black text-white font-mono mt-1">{reviews.length}</div>
              <span className="text-[10px] text-emerald-400 font-mono block">98.2% Positive Index</span>
            </div>

            <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Approved Published</span>
              <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
                {reviews.filter((r: any) => r.status === 'approved' || !r.status).length}
              </div>
              <span className="text-[10px] text-zinc-400 font-mono block">Visible on bus search</span>
            </div>

            <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Pending Review</span>
              <div className="text-2xl font-black text-amber-400 font-mono mt-1">
                {reviews.filter((r: any) => r.status === 'pending').length}
              </div>
              <span className="text-[10px] text-amber-400 font-mono block">Awaiting admin check</span>
            </div>
          </div>

          {/* Search & Filter controls */}
          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search reviews by passenger name or feedback keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4 text-zinc-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none"
              >
                <option value="all">All Feedback Ratings</option>
                <option value="5">5 Star Ratings</option>
                <option value="4">4 Star Ratings</option>
                <option value="3">3 Star & Below</option>
              </select>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-3">
            {reviews
              .filter((rv: any) => {
                const q = searchQuery.toLowerCase();
                const matchesQ = (rv.userName || '').toLowerCase().includes(q) || (rv.comment || '').toLowerCase().includes(q);
                const matchesRating = statusFilter === 'all' ? true :
                                     statusFilter === '5' ? rv.rating === 5 :
                                     statusFilter === '4' ? rv.rating === 4 :
                                     rv.rating <= 3;
                return matchesQ && matchesRating;
              })
              .map((rv: any) => (
                <div key={rv.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-zinc-700 transition-colors">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 font-bold text-xs flex items-center justify-center uppercase">
                        {(rv.userName || 'P').charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs">{rv.userName}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-900/60 font-bold font-mono">
                            Verified Passenger
                          </span>
                          {rv.status === 'pending' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-900/60 font-bold font-mono">
                              Pending Approval
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-500 font-mono block">{rv.date || 'Recent Journey'}</span>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed pl-1">{rv.comment}</p>
                  </div>

                  <div className="flex flex-col md:items-end gap-2 shrink-0 self-stretch md:self-auto justify-between">
                    <div className="flex items-center text-amber-400 bg-zinc-950 border border-zinc-800 px-3 py-1 rounded-lg">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < (rv.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-zinc-700'}`}
                        />
                      ))}
                      <span className="ml-2 font-mono font-bold text-xs text-zinc-200">{rv.rating} / 5</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {rv.status === 'pending' && (
                        <button
                          onClick={() => handleApproveReview(rv.id)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-[10px] flex items-center gap-1 shadow transition-all"
                        >
                          <CheckCircle className="w-3 h-3" /> Approve
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteReview(rv.id)}
                        className="px-3 py-1 bg-red-950 hover:bg-red-900 border border-red-900/80 text-red-300 rounded font-bold text-[10px] flex items-center gap-1 transition-all"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            {reviews.length === 0 && (
              <div className="p-8 text-center bg-zinc-900 border border-zinc-800 rounded-xl">
                <Star className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                <p className="text-xs text-zinc-400 font-mono">No passenger reviews currently registered in system.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          13. NOTIFICATION BROADCAST (`admin-notifications`)
         ======================================================== */}
      {currentTab === 'admin-notifications' && (
        <div className="space-y-4 max-w-2xl">
          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Broadcast Push Notification</h3>
          <form onSubmit={handleSendBroadcast} className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl space-y-4">
            <div>
              <label className="text-xs font-bold text-zinc-400 block mb-1">Notification Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Flash Monsoon Sale 30% Off!"
                value={broadcastForm.title}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-400 block mb-1">Message Body</label>
              <textarea
                required
                rows={3}
                placeholder="Enter alert text..."
                value={broadcastForm.message}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100"
              />
            </div>

            <button
              type="submit"
              disabled={sendingBroadcast}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow flex items-center justify-center gap-2"
            >
              {sendingBroadcast ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Dispatch Notification Broadcast</span>
            </button>
          </form>
        </div>
      )}

      {/* ========================================================
          14. REPORTS & EXPORTS (`admin-reports`)
         ======================================================== */}
      {currentTab === 'admin-reports' && (
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Enterprise Reports & Statement Exports</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3">
              <h4 className="font-bold text-white text-sm">Revenue Report</h4>
              <p className="text-xs text-zinc-400">Export financial ledger and gross booking totals.</p>
              <button
                onClick={() => exportToCSV(bookings, 'Revenue_Report')}
                className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Download Revenue CSV</span>
              </button>
            </div>

            <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3">
              <h4 className="font-bold text-white text-sm">Fleet & Bus Report</h4>
              <p className="text-xs text-zinc-400">Export active bus registries and coach specs.</p>
              <button
                onClick={() => exportToCSV(buses, 'Fleet_Report')}
                className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-indigo-400" />
                <span>Download Fleet CSV</span>
              </button>
            </div>

            <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3">
              <h4 className="font-bold text-white text-sm">User Roster Report</h4>
              <p className="text-xs text-zinc-400">Export user account statistics and status logs.</p>
              <button
                onClick={() => exportToCSV(analytics.users || [], 'User_Report')}
                className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>Download Users CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          15. SYSTEM SETTINGS (`admin-settings`)
         ======================================================== */}
      {currentTab === 'admin-settings' && (
        <div className="space-y-4 max-w-2xl">
          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Platform Branding & System Settings</h3>
          <form onSubmit={handleSaveSettings} className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl space-y-4">
            <div>
              <label className="text-xs font-bold text-zinc-400 block mb-1">Company Name</label>
              <input
                type="text"
                value={settingsForm.companyName}
                onChange={(e) => setSettingsForm({ ...settingsForm, companyName: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">Official Email</label>
                <input
                  type="email"
                  value={settingsForm.companyEmail}
                  onChange={(e) => setSettingsForm({ ...settingsForm, companyEmail: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">Support Phone</label>
                <input
                  type="text"
                  value={settingsForm.companyPhone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, companyPhone: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-400 block mb-1">Office Address</label>
              <input
                type="text"
                value={settingsForm.companyAddress}
                onChange={(e) => setSettingsForm({ ...settingsForm, companyAddress: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100"
              />
            </div>

            <button
              type="submit"
              className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow"
            >
              Save Configuration Settings
            </button>
          </form>
        </div>
      )}

      {/* ========================================================
          16. ADMIN PROFILE (`admin-profile`)
         ======================================================== */}
      {currentTab === 'admin-profile' && (
        <div className="space-y-4 max-w-2xl">
          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Administrator Profile Details</h3>
          <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-600 to-red-600 flex items-center justify-center font-extrabold text-white text-xl uppercase border-2 border-zinc-700">
                {profileForm.name.charAt(0)}
              </div>
              <div>
                <h4 className="font-extrabold text-white text-base">{profileForm.name}</h4>
                <p className="text-xs text-indigo-400 font-mono font-bold">Enterprise System Administrator</p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-800">
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODALS & OVERLAYS FOR CRUD
         ======================================================== */}

      {/* Add / Edit Bus Modal */}
      {showBusModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 w-full max-w-md space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="font-bold text-white text-sm">{editingBusId ? 'Edit Bus Fleet Specs' : 'Register New Bus'}</h3>
              <button onClick={() => setShowBusModal(false)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSaveBus} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1 font-bold">Bus Name</label>
                <input
                  type="text"
                  required
                  value={busForm.busName}
                  onChange={(e) => setBusForm({ ...busForm, busName: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-zinc-400 mb-1 font-bold">Bus Number</label>
                  <input
                    type="text"
                    required
                    value={busForm.busNumber}
                    onChange={(e) => setBusForm({ ...busForm, busNumber: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-bold">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={busForm.price}
                    onChange={(e) => setBusForm({ ...busForm, price: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-bold">Amenities (comma-separated)</label>
                <input
                  type="text"
                  value={busForm.amenities}
                  onChange={(e) => setBusForm({ ...busForm, amenities: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowBusModal(false)} className="px-3 py-1.5 bg-zinc-800 text-zinc-300 rounded font-bold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white rounded font-bold shadow">Save Bus</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Driver Modal */}
      {showDrvModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="font-bold text-white text-sm">{editingDrvId ? 'Edit Driver Staff Credentials' : 'Register Certified Driver Staff'}</h3>
              <button onClick={() => setShowDrvModal(false)} className="text-zinc-400 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSaveDriver} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1 font-bold">Driver Full Name</label>
                <input
                  type="text"
                  required
                  value={drvForm.name}
                  onChange={(e) => setDrvForm({ ...drvForm, name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-zinc-400 mb-1 font-bold">Mobile Phone</label>
                  <input
                    type="text"
                    required
                    value={drvForm.phone}
                    onChange={(e) => setDrvForm({ ...drvForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-bold">License Number</label>
                  <input
                    type="text"
                    required
                    value={drvForm.license}
                    onChange={(e) => setDrvForm({ ...drvForm, license: e.target.value })}
                    placeholder="DL-MH12-20220091"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none focus:border-red-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-bold">Driving Experience (Years)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="40"
                  value={drvForm.experience}
                  onChange={(e) => setDrvForm({ ...drvForm, experience: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none focus:border-red-500 font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowDrvModal(false)} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white rounded-xl font-bold shadow-lg cursor-pointer">Save Driver Staff</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket View Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 w-full max-w-lg space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="font-bold text-white text-sm">Boarding Pass • {selectedTicket.pnr}</h3>
              <button onClick={() => setSelectedTicket(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 space-y-3">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                <span className="font-mono text-indigo-400 font-bold">{selectedTicket.pnr}</span>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-bold rounded">{selectedTicket.bookingStatus}</span>
              </div>
              <p><strong className="text-zinc-300">Passenger:</strong> {selectedTicket.passengerDetails?.[0]?.name}</p>
              <p><strong className="text-zinc-300">Seats:</strong> {selectedTicket.seatNumbers?.join(', ')}</p>
              <p><strong className="text-zinc-300">Route:</strong> {selectedTicket.boardingPoint} ➔ {selectedTicket.droppingPoint}</p>
              <p><strong className="text-zinc-300">Travel Date:</strong> {selectedTicket.travelDate}</p>
              <p><strong className="text-zinc-300">Amount Paid:</strong> ₹{selectedTicket.amountPaid}</p>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => window.print()} className="px-3 py-2 bg-indigo-600 text-white rounded font-bold flex items-center gap-1.5">
                <Printer className="w-4 h-4" />
                <span>Print Ticket</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
