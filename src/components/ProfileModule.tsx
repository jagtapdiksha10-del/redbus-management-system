import React, { useState } from 'react';
import { 
  User, Wallet, CreditCard, Heart, Users, 
  Trash2, Plus, CheckCircle2, ShieldCheck, Mail, Phone, Settings, AlertCircle,
  Lock, Key
} from 'lucide-react';
import { User as UserType, SavedPassenger, WalletTransaction } from '../types';

interface ProfileModuleProps {
  user: UserType | null;
  walletHistory: WalletTransaction[];
  onRefreshWallet: () => void;
  onRefreshPassengers: () => void;
  onAddPassenger: (name: string, age: number, gender: 'Male' | 'Female' | 'Other') => Promise<void>;
  onDeletePassenger: (id: string) => Promise<void>;
  onToggleFavorite: (routeName: string) => Promise<void>;
}

export default function ProfileModule({
  user,
  walletHistory,
  onRefreshWallet,
  onRefreshPassengers,
  onAddPassenger,
  onDeletePassenger,
  onToggleFavorite
}: ProfileModuleProps) {
  const [loadAmount, setLoadAmount] = useState<number>(1000);
  const [loadingWallet, setLoadingWallet] = useState(false);

  // New passenger states
  const [newPassName, setNewPassName] = useState('');
  const [newPassAge, setNewPassAge] = useState<number | ''>('');
  const [newPassGender, setNewPassGender] = useState<'Male' | 'Female' | 'Other'>('Male');

  // App preference notifications alerts
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);

  // Profile Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updateError, setUpdateError] = useState('');

  if (!user) return null;

  const handleStartEditing = () => {
    setEditName(user.name);
    setEditEmail(user.email || '');
    setEditPhone(user.phone || '');
    setEditPassword('');
    setUpdateError('');
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim() || !editPhone.trim() || !editEmail.trim()) {
      setUpdateError('Name, Email and Phone number are required.');
      return;
    }
    setUpdatingProfile(true);
    setUpdateError('');
    try {
      const payload: any = { 
        name: editName, 
        email: editEmail, 
        phone: editPhone 
      };
      if (editPassword.trim()) {
        payload.password = editPassword;
      }

      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setIsEditing(false);
        onRefreshWallet(); // Reload dashboard (and therefore user details) in the App.tsx state
        alert("Profile details & security credentials updated successfully!");
      } else {
        setUpdateError(data.message || 'Failed to update profile.');
      }
    } catch (err) {
      setUpdateError('Connection error while updating profile.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleLoadWallet = async (amountToLoad: number) => {
    setLoadingWallet(true);
    try {
      const res = await fetch('/api/wallet/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, amount: amountToLoad })
      });
      const data = await res.json();
      if (data.success) {
        alert(`₹${amountToLoad} successfully topped up to your digital wallet!`);
        onRefreshWallet();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingWallet(false);
    }
  };

  const handleAddNewPassenger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassName || !newPassAge) return;

    await onAddPassenger(newPassName, Number(newPassAge), newPassGender);
    setNewPassName('');
    setNewPassAge('');
    alert("New Saved passenger profile added!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Profile Details and Settings */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl text-center space-y-4">
          {!isEditing ? (
            <>
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-red-600 to-indigo-600 flex items-center justify-center font-bold text-white text-3xl mx-auto border-2 border-zinc-700 shadow-xl">
                {user.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-md font-bold text-zinc-100">{user.name}</h3>
                <p className="text-xs text-zinc-500 font-mono mt-0.5 capitalize">{user.role} Member</p>
              </div>

              <div className="border-t border-zinc-800/60 pt-4 space-y-3 text-left text-xs text-zinc-300">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-zinc-500 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-zinc-500 shrink-0" />
                  <span>{user.phone}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-emerald-400 font-bold">Verified Account Active</span>
                </div>
              </div>

              <button
                onClick={handleStartEditing}
                className="w-full mt-2 py-2 px-4 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-bold text-zinc-300 hover:text-red-500 hover:border-red-500/40 transition-all font-mono flex items-center justify-center gap-2 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Edit Profile & Security</span>
              </button>
            </>
          ) : (
            <div className="text-left space-y-3">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-red-500" />
                <span>Update Account Details</span>
              </h4>
              
              {updateError && (
                <div className="p-2.5 bg-red-950/40 border border-red-900/30 text-red-400 text-xs rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <span>{updateError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider font-mono">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-zinc-950 text-zinc-200 px-3 py-2 rounded-lg border border-zinc-800 text-xs font-mono focus:outline-none focus:border-red-500"
                  placeholder="Enter your name"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider font-mono">Email Address</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-zinc-950 text-zinc-200 px-3 py-2 rounded-lg border border-zinc-800 text-xs font-mono focus:outline-none focus:border-red-500"
                  placeholder="Enter email address"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider font-mono">Phone Number</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-zinc-950 text-zinc-200 px-3 py-2 rounded-lg border border-zinc-800 text-xs font-mono focus:outline-none focus:border-red-500"
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider font-mono flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-500" /> New Password
                  </label>
                  <span className="text-[9px] text-zinc-600 font-mono">(Optional)</span>
                </div>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full bg-zinc-950 text-zinc-200 px-3 py-2 rounded-lg border border-zinc-800 text-xs font-mono focus:outline-none focus:border-red-500"
                  placeholder="Leave blank to keep unchanged"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="py-2 px-3 bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-bold rounded-lg transition-all font-mono text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={updatingProfile}
                  className="py-2 px-3 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition-all font-mono text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  {updatingProfile ? "Saving..." : "Save Details"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Global Notifications Alert Switcher */}
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
          <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-mono">Alert Configurations</h4>
          
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between text-zinc-300 cursor-pointer">
              <span>SMS Alert Notifications</span>
              <input 
                type="checkbox" 
                checked={smsAlerts} 
                onChange={(e) => setSmsAlerts(e.target.checked)} 
                className="accent-red-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between text-zinc-300 cursor-pointer">
              <span>WhatsApp Live Updates</span>
              <input 
                type="checkbox" 
                checked={whatsappAlerts} 
                onChange={(e) => setWhatsappAlerts(e.target.checked)} 
                className="accent-red-600 rounded"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Right Wallet Ledger and saved traveller lists */}
      <div className="lg:col-span-8 space-y-6">
        {/* Wallet Loader Card */}
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
          <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-400" />
              <span>SaaS Digital Wallet Broker</span>
            </h3>
            <span className="text-lg font-mono font-bold text-emerald-400">₹{user.walletBalance.toLocaleString('en-IN')}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[500, 1000, 2000].map(amount => (
              <button
                key={amount}
                onClick={() => handleLoadWallet(amount)}
                className="py-2 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-500/40 text-xs font-bold text-zinc-300 hover:text-emerald-400 font-mono transition-all cursor-pointer"
              >
                + ₹{amount}
              </button>
            ))}
          </div>

          {/* Wallet Ledger Logs list */}
          <div className="space-y-2 pt-2">
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block">Wallet Ledger Statements</span>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {walletHistory.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-4">No transactions logged in this cycle.</p>
              ) : (
                walletHistory.map(w => (
                  <div key={w.id} className="text-xs flex justify-between p-2.5 bg-zinc-950 rounded border border-zinc-900 font-mono">
                    <span className="text-zinc-300">{w.description}</span>
                    <span className={`font-bold ${w.type === 'credit' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {w.type === 'credit' ? '+' : '-'}₹{w.amount}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Saved Passengers registry */}
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
          <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Users className="w-4 h-4 text-zinc-400" />
            <span>Saved Passengers Registry</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Existing passenger listings */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {user.savedPassengers.length === 0 ? (
                <p className="text-xs text-zinc-500 py-4">No passenger profiles saved yet.</p>
              ) : (
                user.savedPassengers.map(p => (
                  <div key={p.id} className="p-3 bg-zinc-950 rounded border border-zinc-900 flex justify-between items-center text-xs">
                    <div>
                      <h4 className="font-bold text-zinc-200">{p.name}</h4>
                      <p className="text-[10px] text-zinc-500 mt-0.5">{p.age} years old • {p.gender}</p>
                    </div>
                    <button
                      onClick={() => onDeletePassenger(p.id)}
                      className="p-1.5 bg-zinc-900 hover:bg-red-950/40 border border-zinc-850 hover:border-red-900 text-zinc-500 hover:text-red-400 rounded transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Quick Add Form */}
            <form onSubmit={handleAddNewPassenger} className="p-4 bg-zinc-950 rounded-xl border border-zinc-900 space-y-3">
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block">Add Passenger</span>
              <input
                type="text"
                placeholder="Full Name"
                value={newPassName}
                onChange={(e) => setNewPassName(e.target.value)}
                className="w-full bg-zinc-900 text-zinc-200 px-3 py-2 rounded border border-zinc-800 text-xs"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Age"
                  value={newPassAge}
                  onChange={(e) => setNewPassAge(e.target.value === '' ? '' : Number(e.target.value))}
                  className="bg-zinc-900 text-zinc-200 px-3 py-2 rounded border border-zinc-800 text-xs font-mono"
                  required
                />
                <select
                  value={newPassGender}
                  onChange={(e) => setNewPassGender(e.target.value as any)}
                  className="bg-zinc-900 text-zinc-300 px-2 py-2 rounded border border-zinc-800 text-xs"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition-all"
              >
                Save Passenger
              </button>
            </form>
          </div>
        </div>

        {/* Saved favorite routes toggle listings */}
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
          <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Heart className="w-4 h-4 text-red-500" />
            <span>Favorite Express Routes</span>
          </h3>

          {user.favoriteRoutes.length === 0 ? (
            <p className="text-xs text-zinc-500 py-2">No favorite routes bookmarked yet. Search buses and toggle heart cards.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {user.favoriteRoutes.map((rt, idx) => (
                <div key={idx} className="bg-zinc-950 border border-zinc-800 text-zinc-200 px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2">
                  <span>{rt}</span>
                  <button
                    onClick={() => onToggleFavorite(rt)}
                    className="text-red-500 hover:text-red-400 font-bold ml-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
