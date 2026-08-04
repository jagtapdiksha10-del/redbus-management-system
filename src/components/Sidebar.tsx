import React from 'react';
import { 
  Bus, LayoutDashboard, Search, History, Wallet, 
  Tag, Bell, Star, Heart, Users, Settings, 
  LogOut, ShieldAlert, Moon, Sun, ShieldCheck,
  Calendar, CreditCard, Gift,
  FileText, BarChart3, UserCheck, Bot, Sparkles
} from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  user: User | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onLogout: () => void;
  notificationsCount: number;
  onOpenAiAssistant?: () => void;
}

export default function Sidebar({ 
  user, 
  activeTab, 
  setActiveTab, 
  darkMode, 
  setDarkMode, 
  onLogout,
  notificationsCount,
  onOpenAiAssistant
}: SidebarProps) {
  if (!user) return null;

  const userMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'search', label: 'Search Buses', icon: Search },
    { id: 'bookings', label: 'My Bookings', icon: History },
    { id: 'wallet', label: 'My Wallet', icon: Wallet },
    { id: 'offers', label: 'Offers & Coupons', icon: Tag },
    { id: 'notifications', label: 'Alerts', icon: Bell, count: notificationsCount },
    { id: 'favorites', label: 'Favorite Routes', icon: Heart },
    { id: 'referral', label: 'Refer & Earn ₹150', icon: Gift },
    { id: 'saved-passengers', label: 'Saved Passengers', icon: Users },
    { id: 'profile', label: 'Profile Settings', icon: Settings },
  ];

  const adminMenuItems = [
    { id: 'admin-dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'admin-bookings', label: 'Booking Management', icon: History },
    { id: 'admin-users', label: 'User Management', icon: Users },
    { id: 'admin-buses', label: 'Bus Fleet', icon: Bus },
    { id: 'admin-drivers', label: 'Driver Staff', icon: ShieldAlert },
    { id: 'admin-payments', label: 'Payments & Refunds', icon: CreditCard },
    { id: 'admin-reviews', label: 'Reviews & Feedback', icon: Star },
    { id: 'admin-settings', label: 'System Settings', icon: Settings },
    { id: 'admin-profile', label: 'Admin Profile', icon: UserCheck },
  ];

  return (
    <aside id="app-sidebar" className="w-64 bg-zinc-950/90 backdrop-blur-2xl border-r border-zinc-800/80 text-zinc-100 flex flex-col justify-between h-screen sticky top-0 z-40 shadow-2xl transition-all duration-300 font-sans">
      {/* Header / Brand */}
      <div>
        <div className="p-5 border-b border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative group cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="w-10 h-10 rounded-2xl bg-zinc-900 border border-zinc-700/80 flex items-center justify-center shadow-md ring-1 ring-red-500/30">
                <Bus className="w-5 h-5 text-red-500" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-zinc-950 animate-pulse" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-black tracking-tight text-white flex items-center gap-1 font-sans">
                <span>RedBus</span>
                <span className="text-gradient-red font-black">MASTER</span>
              </h1>
              <span className="text-[9px] text-zinc-400 font-mono tracking-wider font-bold uppercase bg-zinc-900/90 px-2 py-0.5 rounded-md border border-zinc-800 block w-fit">Enterprise SaaS</span>
            </div>
          </div>
        </div>

        {/* User Badge */}
        <div className="p-3 mx-3 my-3.5 rounded-2xl bg-zinc-900/90 border border-zinc-800/90 flex items-center gap-3 shadow-inner">
          <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700/80 flex items-center justify-center font-extrabold text-red-400 uppercase text-xs shrink-0 shadow-sm">
            {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden min-w-0 flex-1">
            <h4 className="text-xs font-bold truncate text-zinc-100">{user.name}</h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-2 h-2 rounded-full ${user.role === 'admin' ? 'bg-indigo-400 animate-pulse' : 'bg-emerald-400'}`} />
              <p className="text-[10px] text-zinc-400 capitalize font-mono font-medium truncate">{user.role} Member</p>
            </div>
          </div>
        </div>

        {/* AI Assistant Banner */}
        {onOpenAiAssistant && (
          <div className="mx-3 mb-3">
            <button
              onClick={onOpenAiAssistant}
              className="w-full p-2.5 rounded-2xl bg-zinc-900/90 hover:bg-zinc-850 border border-zinc-800 text-left flex items-center gap-2.5 group transition-all duration-200 cursor-pointer shadow-md"
            >
              <div className="w-7 h-7 rounded-xl bg-red-950/60 text-red-400 border border-red-800/40 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-white flex items-center gap-1">
                  AI Concierge <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                </span>
                <span className="text-[9px] text-zinc-400 block truncate font-mono">Travel & Schedule Support</span>
              </div>
            </button>
          </div>
        )}

        {/* Menu Items */}
        <nav className="px-3 space-y-1 overflow-y-auto max-h-[calc(100vh-340px)] text-xs font-medium">
          {user.role === 'admin' ? (
            <div className="space-y-1">
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-2 mb-2 font-mono">Enterprise Fleet Control</p>
              {adminMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`sidebar-tab-${item.id}`}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 group cursor-pointer ${
                      isActive 
                        ? 'bg-zinc-900 text-white font-bold shadow-lg shadow-black/40 border border-red-500/40 scale-[1.01]' 
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900/90 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-red-400' : 'text-zinc-400 group-hover:text-red-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                  </button>
                );
              })}
              
              <div className="pt-3 mt-3 border-t border-zinc-800/80">
                <button
                  onClick={() => setActiveTab('search')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all cursor-pointer"
                >
                  <Search className="w-4 h-4 text-zinc-400" />
                  <span>Passenger View</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-2 mb-2 font-mono">Passenger Workspace</p>
              {userMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`sidebar-tab-${item.id}`}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 group cursor-pointer ${
                      isActive 
                        ? 'bg-zinc-900 text-white font-bold shadow-lg shadow-black/40 border border-red-500/40 scale-[1.01]' 
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900/90 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-red-400' : 'text-zinc-400 group-hover:text-red-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.count !== undefined && item.count > 0 && (
                      <span className="bg-red-950/80 border border-red-800/60 text-red-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full font-mono shadow-sm">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </nav>
      </div>

      {/* Footer Controls */}
      <div className="p-3 border-t border-zinc-800/80 space-y-2 bg-zinc-950/90">
        {/* Wallet Balance Display */}
        <div 
          onClick={() => setActiveTab('wallet')}
          className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-zinc-900 border border-emerald-900/50 hover:border-emerald-500/60 flex items-center justify-between cursor-pointer transition-all duration-200 shadow-inner group"
        >
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] text-zinc-300 font-semibold">Wallet Balance</span>
          </div>
          <span className="text-xs font-black text-emerald-400 font-mono">₹{user.walletBalance.toLocaleString('en-IN')}</span>
        </div>

        {/* Theme Switcher and Logout */}
        <div className="flex items-center justify-between gap-2">
          <button
            id="theme-switcher-btn"
            onClick={() => setDarkMode(!darkMode)}
            className="flex-1 py-2.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-850 transition-all duration-200 cursor-pointer"
            title="Toggle theme mode"
          >
            {darkMode ? (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light UI</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Dark UI</span>
              </div>
            )}
          </button>

          <button
            id="logout-button"
            onClick={onLogout}
            className="p-2.5 rounded-2xl bg-zinc-900/90 hover:bg-red-950/80 border border-zinc-800 hover:border-red-800 text-zinc-400 hover:text-red-400 transition-all duration-200 cursor-pointer"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

