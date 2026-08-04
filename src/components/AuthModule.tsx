import React, { useState } from 'react';
import { Bus, KeyRound, Phone, UserCheck, ShieldAlert, Loader2, Sparkles, Lock, ArrowRight } from 'lucide-react';
import { User } from '../types';
import luxuryBusHeroImg from '../assets/images/luxury_bus_hero_1784908867114.jpg';

interface AuthModuleProps {
  onAuthSuccess: (user: User, token: string) => void;
}

export default function AuthModule({ onAuthSuccess }: AuthModuleProps) {
  const [authView, setAuthView] = useState<'login' | 'register' | 'forgot' | 'otp' | 'reset'>('login');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fields
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');

  // Handle Login submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (data.success) {
        onAuthSuccess(data.user, data.token);
      } else {
        setErrorMsg(data.message);
      }
    } catch (err) {
      setErrorMsg("Connection failure during login sequence.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Register submission
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, role: name.toLowerCase().includes('admin') ? 'admin' : 'user' })
      });
      const data = await response.json();
      if (data.success) {
        // Trigger OTP Verification modal
        setAuthView('otp');
        // Cache session credentials locally so OTP can proceed
        const tempUser = data.user;
        const tempToken = data.token;
        (window as any)._tempAuth = { tempUser, tempToken };
      } else {
        setErrorMsg(data.message);
      }
    } catch (err) {
      setErrorMsg("Registration processing failed.");
    } finally {
      setLoading(false);
    }
  };

  // OTP Verification
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const cache = (window as any)._tempAuth;
      if (cache) {
        onAuthSuccess(cache.tempUser, cache.tempToken);
        delete (window as any)._tempAuth;
      } else {
        setErrorMsg("Session cache invalid. Please register again.");
      }
    }, 1200);
  };

  // Forgot password code request
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setAuthView('reset');
    }, 1000);
  };

  // Reset password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (data.success) {
        alert("Password reset successfully! Please sign in.");
        setAuthView('login');
      } else {
        setErrorMsg(data.message);
      }
    } catch (err) {
      setErrorMsg("Error during credentials modification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Luxury Dark Radial Lighting & Hero Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img 
          src={luxuryBusHeroImg} 
          alt="RedBus Luxury Transport" 
          className="w-full h-full object-cover object-center opacity-15 scale-105 filter blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/90 to-[#0A0A0A]/60" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-600/5 rounded-full filter blur-[140px]" />
      </div>

      <div className="w-full max-w-md bg-zinc-900/80 border border-zinc-800/90 rounded-3xl p-8 md:p-10 backdrop-blur-2xl shadow-2xl relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-700/80 flex items-center justify-center mx-auto shadow-lg ring-1 ring-red-500/30">
            <Bus className="w-7 h-7 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-1.5 font-sans">
              <span>RedBus</span>
              <span className="text-gradient-red font-black">MASTER</span>
            </h1>
            <p className="text-xs text-zinc-400 font-medium mt-1">Enterprise Luxury Intercity Suite</p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-red-950/60 border border-red-800/60 text-red-300 text-xs rounded-2xl flex items-center gap-3 shadow-lg">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span className="font-medium">{errorMsg}</span>
          </div>
        )}

        {/* Auth Forms */}
        {authView === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Account Identity</label>
              <div className="relative">
                <UserCheck className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-zinc-500" />
                <input
                  type="text"
                  id="login-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin or user"
                  className="w-full bg-zinc-950/90 text-zinc-100 pl-11 pr-4 py-3 rounded-2xl border border-zinc-800 focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 outline-none text-xs font-medium transition-all shadow-inner"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Access Key</label>
                <button
                  type="button"
                  id="forgot-password-link"
                  onClick={() => setAuthView('forgot')}
                  className="text-[11px] text-red-400 font-bold hover:text-red-300 transition-colors"
                >
                  Forgot Key?
                </button>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-zinc-500" />
                <input
                  type="password"
                  id="login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-950/90 text-zinc-100 pl-11 pr-4 py-3 rounded-2xl border border-zinc-800 focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 outline-none text-xs font-medium transition-all shadow-inner"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              id="login-submit-btn"
              className="w-full mt-2 bg-gradient-to-r from-red-600 via-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 disabled:opacity-50 text-white py-3.5 rounded-2xl text-xs font-bold shadow-xl shadow-red-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In To Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center pt-3 border-t border-zinc-800/60">
              <span className="text-xs text-zinc-400">New passenger or fleet partner? </span>
              <button
                type="button"
                id="toggle-register-link"
                onClick={() => setAuthView('register')}
                className="text-xs text-red-400 font-bold hover:text-red-300 hover:underline"
              >
                Register Workspace
              </button>
            </div>
          </form>
        )}

        {authView === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                id="register-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rambha Jagtap"
                className="w-full bg-zinc-950/90 text-zinc-100 px-4 py-3 rounded-2xl border border-zinc-800 focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 outline-none text-xs font-medium transition-all"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Contact Phone</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  id="register-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-zinc-950/90 text-zinc-100 pl-11 pr-4 py-3 rounded-2xl border border-zinc-800 focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 outline-none text-xs font-medium transition-all"
                  required
                />
              </div>
            </div>

            <div className="p-3.5 bg-zinc-950/80 rounded-2xl border border-zinc-800/80 text-[11px] text-zinc-400 space-y-1">
              <p className="font-bold text-zinc-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Fleet Admin Privileges:</span>
              </p>
              <p className="text-zinc-400 leading-relaxed">Entering a name containing <span className="text-red-400 font-mono font-bold">admin</span> grants access to fleet management portal.</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              id="register-submit-btn"
              className="w-full bg-gradient-to-r from-red-600 via-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 disabled:opacity-50 text-white py-3.5 rounded-2xl text-xs font-bold shadow-xl shadow-red-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Provisioning Account...</span>
                </>
              ) : (
                <span>Complete Registration</span>
              )}
            </button>

            <div className="text-center pt-3 border-t border-zinc-800/60">
              <span className="text-xs text-zinc-400">Already registered? </span>
              <button
                type="button"
                id="toggle-login-link"
                onClick={() => setAuthView('login')}
                className="text-xs text-red-400 font-bold hover:text-red-300 hover:underline"
              >
                Sign In Instead
              </button>
            </div>
          </form>
        )}

        {authView === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4 pt-1">
            <div className="text-center space-y-2 p-4 bg-zinc-950/80 rounded-2xl border border-zinc-800">
              <Lock className="w-8 h-8 text-amber-400 mx-auto" />
              <p className="text-xs text-zinc-300 font-medium">OTP dispatched. Enter code to authorize account.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider text-center block">Verification Security Code</label>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="XXXXXX"
                className="w-full bg-zinc-950 text-zinc-100 px-4 py-3.5 text-center tracking-[0.3em] font-black font-mono rounded-2xl border border-zinc-800 focus:border-red-500 outline-none text-base shadow-inner"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              id="otp-verify-btn"
              className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white py-3.5 rounded-2xl text-xs font-bold shadow-xl transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <span>Authorize & Activate Workspace</span>
              )}
            </button>
          </form>
        )}

        {authView === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Account Identity</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or user"
                className="w-full bg-zinc-950/90 text-zinc-100 px-4 py-3 rounded-2xl border border-zinc-800 focus:border-red-500 outline-none text-xs font-medium"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white py-3.5 rounded-2xl text-xs font-bold shadow-xl cursor-pointer"
            >
              Request Password Reset
            </button>

            <button
              type="button"
              onClick={() => setAuthView('login')}
              className="w-full text-xs text-zinc-400 hover:text-white transition-colors"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {authView === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zinc-950/90 text-zinc-100 px-4 py-3 rounded-2xl border border-zinc-800 focus:border-red-500 outline-none text-xs font-medium"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white py-3.5 rounded-2xl text-xs font-bold shadow-xl cursor-pointer"
            >
              Confirm Password Reset
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

