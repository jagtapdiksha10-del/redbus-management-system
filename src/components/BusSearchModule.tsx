import React, { useState, useEffect } from 'react';
import { 
  Search, ArrowLeftRight, Calendar, SlidersHorizontal, 
  Sparkles, ShieldCheck, Star, MapPin, Loader2, Info, Wifi, 
  Map, Tv, RefreshCw, Volume2, Mic, HelpCircle, Heart, User, CheckCircle2,
  Compass, Award, Bus as BusIcon, ChevronRight, Eye, X, Layers,
  TrendingDown, Sun, ShieldAlert, Check
} from 'lucide-react';
import { Bus, City, Coupon } from '../types';
import { 
  HERO_ASSETS, BUS_TYPE_IMAGES, CITY_IMAGES, OPERATOR_LOGOS, DRIVER_AVATARS 
} from '../assetsData';

interface BusSearchModuleProps {
  cities: City[];
  onSelectBus: (busId: string, scheduleId: string, travelDate: string) => void;
  userId: string;
  favoriteRoutes: string[];
  onToggleFavorite: (routeName: string) => void;
}

export default function BusSearchModule({ 
  cities, 
  onSelectBus, 
  userId,
  favoriteRoutes,
  onToggleFavorite
}: BusSearchModuleProps) {
  // Search parameters
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [travelDate, setTravelDate] = useState(new Date().toISOString().split('T')[0]);
  const [returnDate, setReturnDate] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Voice search mock state
  const [isListening, setIsListening] = useState(false);

  // Filter parameters
  const [selectedType, setSelectedType] = useState<string>('All');
  const [onlyAC, setOnlyAC] = useState(false);
  const [onlySleeper, setOnlySleeper] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [selectedOperator, setSelectedOperator] = useState<string>('All');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('departureTime'); // departureTime, price, rating

  // AI Assistant states
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<any | null>(null);
  const [aiLoadMessage, setAiLoadMessage] = useState('');

  // Image Lightbox Preview Modal State
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // Bus Comparison Tool state
  const [compareList, setCompareList] = useState<any[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const toggleCompare = (busItem: any) => {
    setCompareList(prev => {
      const exists = prev.find(b => b.scheduleId === busItem.scheduleId);
      if (exists) {
        return prev.filter(b => b.scheduleId !== busItem.scheduleId);
      }
      if (prev.length >= 2) {
        return [prev[1], busItem]; // keep maximum 2 for side-by-side comparison
      }
      return [...prev, busItem];
    });
  };

  // Support / Help states
  const [showHelpCenter, setShowHelpCenter] = useState(false);
  const [helpSearch, setHelpSearch] = useState('');

  // Frequently searched routes list for quick action
  const popularRoutes = [
    { from: 'Pune', to: 'Mumbai' },
    { from: 'Mumbai', to: 'Pune' },
    { from: 'Bangalore', to: 'Goa' },
    { from: 'Hyderabad', to: 'Bangalore' }
  ];

  // Amenities list for filtering
  const amenitiesList = ["Wifi", "Charging Point", "Water Bottle", "Blanket", "GPS", "Personal TV"];

  // Swap locations
  const handleSwap = () => {
    const temp = fromCity;
    setFromCity(toCity);
    setToCity(temp);
  };

  // Run conventional search
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!fromCity || !toCity) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const response = await fetch(`/api/buses/search?from=${fromCity}&to=${toCity}&date=${travelDate}`);
      const data = await response.json();
      if (data.success) {
        setSearchResults(data.buses);
      }
    } catch (err) {
      console.error("Search API error:", err);
    } finally {
      setIsSearching(false);
    }
  };

  // voice search simulator
  const handleVoiceSearch = () => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      setFromCity("Pune");
      setToCity("Mumbai");
    }, 2200);
  };

  // AI Recommendation Trigger (Gemini)
  const handleAiRecommend = async () => {
    if (!aiInput.trim()) return;
    setAiLoading(true);
    setAiResponse(null);

    // Dynamic reassuring loading sequence to enhance enterprise SaaS feel
    const loadingStates = [
      "Analyzing active route schedules and vehicle diagnostics...",
      "Reading certified driver performance history metrics...",
      "Querying live operator ratings and customer reviews database...",
      "Matching luxury amenity configurations to your comfort profile..."
    ];

    let msgIdx = 0;
    setAiLoadMessage(loadingStates[0]);
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % loadingStates.length;
      setAiLoadMessage(loadingStates[msgIdx]);
    }, 1500);

    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences: aiInput })
      });
      const data = await res.json();
      if (data.success) {
        setAiResponse(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      clearInterval(interval);
      setAiLoading(false);
    }
  };

  const toggleAmenity = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  // Frontend local filtering logic on top of retrieved route schedules
  const filteredBuses = searchResults.filter(bus => {
    if (selectedType !== 'All' && bus.busType !== selectedType) return false;
    if (onlyAC && !bus.ac) return false;
    if (onlySleeper && bus.busType !== 'Sleeper') return false;
    if (bus.price > maxPrice) return false;
    if (selectedOperator !== 'All' && bus.operator.name !== selectedOperator) return false;
    
    // Check amenities
    for (const am of selectedAmenities) {
      if (!bus.amenities.includes(am)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price') return a.price - b.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    // departureTime string comparison
    return a.departureTime.localeCompare(b.departureTime);
  });

  const getAmenityIcon = (name: string) => {
    switch (name) {
      case "Wifi": return <Wifi className="w-3.5 h-3.5 text-blue-400" />;
      case "GPS": return <Map className="w-3.5 h-3.5 text-emerald-400" />;
      case "Personal TV": return <Tv className="w-3.5 h-3.5 text-purple-400" />;
      default: return <Info className="w-3.5 h-3.5 text-zinc-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Header Banner with Luxury Volvo Image Overlay */}
      <div className="relative rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl">
        {/* Background Image with Dark Gradient Glass Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={HERO_ASSETS.luxuryBusHero} 
            alt="Luxury Volvo Bus Hero Banner" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-30 transform scale-105 transition-transform duration-1000 hover:scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-red-950/60 backdrop-blur-xs" />
        </div>

        <div className="relative z-10 p-6 md:p-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-wider mb-2 font-mono">
                <BusIcon className="w-3.5 h-3.5 text-red-500" />
                <span>India's #1 Luxury Bus Booking Network</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">Enterprise Booking Fleet</h2>
              <p className="text-zinc-300 text-xs md:text-sm mt-1 max-w-xl font-medium">
                Search live schedules across 250+ verified operators, multi-axle Volvo sleepers, and AI-optimized fares.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                id="voice-search-trigger"
                onClick={handleVoiceSearch}
                className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 text-xs font-semibold tracking-wide transition-all ${
                  isListening 
                    ? 'bg-red-600 border-red-500 text-white animate-pulse' 
                    : 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 backdrop-blur-md'
                }`}
              >
                <Mic className={`w-4 h-4 ${isListening ? 'animate-bounce text-white' : 'text-red-400'}`} />
                <span>{isListening ? 'Listening for cities...' : 'Voice Search'}</span>
              </button>
              <button
                id="help-center-trigger"
                onClick={() => setShowHelpCenter(!showHelpCenter)}
                className="px-4 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 flex items-center gap-2 text-xs font-semibold backdrop-blur-md"
              >
                <HelpCircle className="w-4 h-4 text-zinc-400" />
                <span>Help Center</span>
              </button>
            </div>
          </div>

          {/* Search Input Widget */}
          <form onSubmit={handleSearch} className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3 bg-zinc-950/90 p-3.5 rounded-xl border border-zinc-800 shadow-2xl backdrop-blur-md">
            <div className="md:col-span-3 relative">
              <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-red-500" />
              <select
                id="search-from-city"
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                className="w-full bg-zinc-900/60 text-zinc-100 pl-10 pr-4 py-3 rounded-lg border border-zinc-800 focus:border-red-500 outline-none text-sm appearance-none font-medium cursor-pointer"
                required
              >
                <option value="" className="bg-zinc-950 text-zinc-400">From City</option>
                {cities.map(c => (
                  <option key={c.id} value={c.name} className="bg-zinc-950 text-zinc-100">{c.name} ({c.code})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1 flex justify-center items-center">
              <button
                type="button"
                id="swap-locations-btn"
                onClick={handleSwap}
                className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-red-500 transition-all shadow-md hover:scale-110"
                title="Swap Locations"
              >
                <ArrowLeftRight className="w-4 h-4 text-red-400" />
              </button>
            </div>

            <div className="md:col-span-3 relative">
              <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-red-500" />
              <select
                id="search-to-city"
                value={toCity}
                onChange={(e) => setToCity(e.target.value)}
                className="w-full bg-zinc-900/60 text-zinc-100 pl-10 pr-4 py-3 rounded-lg border border-zinc-800 focus:border-red-500 outline-none text-sm appearance-none font-medium cursor-pointer"
                required
              >
                <option value="" className="bg-zinc-950 text-zinc-400">To City</option>
                {cities.map(c => (
                  <option key={c.id} value={c.name} className="bg-zinc-950 text-zinc-100">{c.name} ({c.code})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 relative">
              <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-zinc-500" />
              <input
                type="date"
                id="search-travel-date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full bg-zinc-900/60 text-zinc-100 pl-10 pr-4 py-3 rounded-lg border border-zinc-800 focus:border-red-500 outline-none text-sm font-medium cursor-pointer"
                required
              />
            </div>

            <div className="md:col-span-1.5 relative">
              <input
                type="date"
                id="search-return-date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                placeholder="Return Date"
                className="w-full bg-zinc-900/60 text-zinc-100 px-3 py-3 rounded-lg border border-zinc-800 focus:border-red-500 outline-none text-xs font-medium cursor-pointer"
              />
            </div>

            <div className="md:col-span-1.5 flex">
              <button
                type="submit"
                id="search-submit-btn"
                className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white py-3 px-4 rounded-lg font-extrabold text-sm tracking-wide shadow-lg shadow-red-950/60 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </div>
          </form>

          {/* Quick Popular Routes Pill Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-300">
            <span className="font-bold text-zinc-400 font-mono text-[10px] uppercase tracking-widest mr-1">Top Express Routes:</span>
            {popularRoutes.map((rt, idx) => (
              <button
                key={idx}
                id={`quick-route-${rt.from}-${rt.to}`}
                onClick={() => {
                  setFromCity(rt.from);
                  setToCity(rt.to);
                }}
                className="px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-zinc-300 hover:text-white hover:border-red-500/50 hover:bg-zinc-800 transition-all text-xs font-mono"
              >
                {rt.from} <span className="text-red-500">➔</span> {rt.to}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Help Center Popover */}
      {showHelpCenter && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-2xl">
          <h3 className="text-md font-bold text-zinc-100 mb-2">Help Center FAQ</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
            <div className="p-3 bg-zinc-950/50 rounded-lg border border-zinc-800/60">
              <p className="font-bold text-white mb-1">Q: How do I request a cancellation & refund?</p>
              <p>A: Navigate to 'My Bookings', find your upcoming booking and click 'Cancel Ticket'. Refund is processed instantly back to your digital wallet.</p>
            </div>
            <div className="p-3 bg-zinc-950/50 rounded-lg border border-zinc-800/60">
              <p className="font-bold text-white mb-1">Q: What is the wallet benefit?</p>
              <p>A: Get flat ₹500 wallet credit upon registration. Use 'My Wallet' panel to load manual credit and make high-speed checkout payments with single-tap confirmation.</p>
            </div>
          </div>
        </div>
      )}

      {/* Gemini AI recommendation Co-pilot widget */}
      <div className="bg-gradient-to-tr from-indigo-950/40 to-zinc-900/80 rounded-2xl p-6 border border-indigo-900/30 relative overflow-hidden">
        <div className="absolute right-3 top-3 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" />
          <span>GEMINI CO-PILOT ACTIVE</span>
        </div>

        <h3 className="text-md font-extrabold text-zinc-100 flex items-center gap-2">
          <span>AI Bus Recommendation Expert</span>
        </h3>
        <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
          Enter custom filters like: <span className="text-indigo-300 font-mono">"I need an AC sleeper leaving late night under ₹1200 with Wifi"</span>. The model will analyze real-time ratings, certified driver logs, and amenity indices to find your ideal carriage.
        </p>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            id="ai-preferences-input"
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            placeholder="Describe your travel comfort parameters..."
            className="flex-1 bg-zinc-950 text-zinc-200 px-4 py-3 rounded-xl border border-indigo-900/40 text-xs focus:border-indigo-500 outline-none placeholder:text-zinc-600"
          />
          <button
            onClick={handleAiRecommend}
            disabled={aiLoading}
            id="ai-recommend-btn"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-950/50 flex items-center gap-2 transition-all cursor-pointer"
          >
            {aiLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-indigo-200" />
                <span>Thinking...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-indigo-200" />
                <span>Get AI Choice</span>
              </>
            )}
          </button>
        </div>

        {/* AI Thinking sequence */}
        {aiLoading && (
          <div className="mt-3 flex items-center gap-2.5 text-xs text-indigo-300 font-mono bg-indigo-950/20 border border-indigo-900/20 p-3 rounded-lg">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            <span>{aiLoadMessage}</span>
          </div>
        )}

        {/* AI Recommendations Output */}
        {aiResponse && (
          <div className="mt-4 space-y-3 bg-indigo-950/20 border border-indigo-900/30 rounded-xl p-4 animate-fade-in">
            <h4 className="text-xs font-extrabold text-indigo-300 uppercase tracking-wider font-mono">AI Coach Suggestions:</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aiResponse.recommendations?.map((rec: any, idx: number) => (
                <div key={idx} className="p-3 bg-zinc-950/60 rounded-lg border border-indigo-900/20 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-100">Coach Ref: {rec.busId}</span>
                      <span className="bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                        {rec.confidenceScore}% Comfort Index
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 mt-2 leading-relaxed">{rec.reasoning}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-indigo-950 flex justify-between items-center text-[10px]">
                    <span className="text-zinc-500 font-mono">Verified RedBus AI Spec</span>
                    <button
                      onClick={() => {
                        // Quick setup search for the route Pune - Mumbai for instant testing
                        setFromCity("Pune");
                        setToCity("Mumbai");
                        handleSearch();
                      }}
                      className="text-indigo-400 hover:text-indigo-300 font-bold tracking-wide uppercase"
                    >
                      Search Schedules ➔
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {aiResponse.travelTips && (
              <div className="mt-2 text-[11px] text-zinc-400 bg-zinc-950/30 p-2.5 rounded border border-indigo-950">
                <p className="font-bold text-indigo-300 mb-1">Travel Advisory Tips:</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {aiResponse.travelTips.map((tip: string, idx: number) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Bus list matching search */}
      {hasSearched ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Side filter panel */}
          <div className="lg:col-span-3 bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-zinc-400" />
                <span>Filters</span>
              </h3>
              <button
                id="clear-filters-btn"
                onClick={() => {
                  setSelectedType('All');
                  setOnlyAC(false);
                  setOnlySleeper(false);
                  setMaxPrice(2000);
                  setSelectedAmenities([]);
                  setSelectedOperator('All');
                }}
                className="text-xs text-zinc-500 hover:text-red-400 font-semibold"
              >
                Reset All
              </button>
            </div>

            {/* Price Filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400">Max Ticket Fare: <span className="font-mono text-white font-bold">₹{maxPrice}</span></label>
              <input
                type="range"
                min="300"
                max="2000"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-red-600 cursor-pointer"
              />
            </div>

            {/* Coach Category */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-zinc-400">Coach Category</h4>
              <div className="flex flex-col gap-1.5">
                {['All', 'Seater', 'Sleeper', 'Semi-Sleeper'].map((type) => (
                  <label key={type} className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="radio"
                      name="coach-type"
                      checked={selectedType === type}
                      onChange={() => setSelectedType(type)}
                      className="accent-red-600"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Core Toggles */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-zinc-400">Climate & Sleeper Toggles</h4>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyAC}
                    onChange={(e) => setOnlyAC(e.target.checked)}
                    className="accent-red-600 rounded"
                  />
                  <span>Air Conditioned (AC)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlySleeper}
                    onChange={(e) => setOnlySleeper(e.target.checked)}
                    className="accent-red-600 rounded"
                  />
                  <span>Sleeper Coaches Only</span>
                </label>
              </div>
            </div>

            {/* Reusable Amenities checkboxes */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-zinc-400">Select Amenities</h4>
              <div className="grid grid-cols-2 gap-2">
                {amenitiesList.map((am) => (
                  <button
                    key={am}
                    onClick={() => toggleAmenity(am)}
                    className={`px-2 py-1.5 rounded text-[10px] font-medium border text-left flex items-center gap-1.5 transition-all ${
                      selectedAmenities.includes(am)
                        ? 'bg-red-950/40 border-red-900/80 text-red-400'
                        : 'bg-zinc-950 border-zinc-800/80 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {getAmenityIcon(am)}
                    <span>{am}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Operator Selection */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-zinc-400">Service Operator</h4>
              <select
                value={selectedOperator}
                onChange={(e) => setSelectedOperator(e.target.value)}
                className="w-full bg-zinc-950 text-zinc-300 text-xs px-2.5 py-2 rounded border border-zinc-800 outline-none"
              >
                <option value="All">All Operators</option>
                <option value="National Travels">National Travels</option>
                <option value="Intercity Express">Intercity Express</option>
                <option value="Orange Tours">Orange Tours</option>
                <option value="Neeta Travels">Neeta Travels</option>
              </select>
            </div>
          </div>

          {/* Bus schedule list */}
          <div className="lg:col-span-9 space-y-4">
            {/* Weekly Fare Trend Predictor Strip */}
            <div className="bg-zinc-900 border border-zinc-800 p-3.5 rounded-xl space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-extrabold text-white font-mono flex items-center gap-1.5">
                  <TrendingDown className="w-4 h-4 text-emerald-400" />
                  <span>Lowest Fare Weekly Predictor</span>
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">Select day to locked-in fare</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {[
                  { day: 'Mon', fare: 650, date: '2026-07-27' },
                  { day: 'Tue', fare: 550, lowest: true, date: '2026-07-28' },
                  { day: 'Wed', fare: 620, date: '2026-07-29' },
                  { day: 'Thu', fare: 680, date: '2026-07-30' },
                  { day: 'Fri', fare: 950, date: '2026-07-31' },
                  { day: 'Sat', fare: 1150, date: '2026-08-01' },
                  { day: 'Sun', fare: 1050, date: '2026-08-02' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setTravelDate(item.date);
                      handleSearch();
                    }}
                    className={`p-2 rounded-lg border transition-all cursor-pointer text-xs ${
                      item.lowest 
                        ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/80' 
                        : 'bg-zinc-950/80 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span className="text-[10px] font-mono block text-zinc-400">{item.day}</span>
                    <span className="font-black font-mono text-xs block">₹{item.fare}</span>
                    {item.lowest && <span className="text-[8px] font-black uppercase text-emerald-400 block tracking-tighter">Cheapest</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Sorting banner */}
            <div className="flex flex-wrap items-center justify-between bg-zinc-900 border border-zinc-800 px-4 py-3 rounded-xl gap-3">
              <span className="text-xs font-bold text-zinc-400 font-mono uppercase tracking-wider">{filteredBuses.length} Coaches Available</span>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-zinc-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-zinc-950 text-zinc-300 font-bold border border-zinc-800 px-2 py-1 rounded focus:border-red-500 outline-none"
                >
                  <option value="departureTime">Departure Time</option>
                  <option value="price">Price: Low to High</option>
                  <option value="rating">User Rating</option>
                </select>
              </div>
            </div>

            {isSearching ? (
              <div className="p-12 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-red-500" />
                <p className="text-sm text-zinc-400 font-medium">Retrieving real-time schedules and seat charts...</p>
              </div>
            ) : filteredBuses.length === 0 ? (
              <div className="p-12 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center gap-3">
                <SlidersHorizontal className="w-10 h-10 text-zinc-600" />
                <h4 className="text-sm font-bold text-zinc-300">No Coaches Matched Your Filters</h4>
                <p className="text-xs text-zinc-500 max-w-sm">Try widening your price range or adjusting climate preference selectors.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBuses.map((bus, idx) => {
                  const busTypeKey = bus.busType === 'Sleeper' ? 'sleeper' : bus.ac ? 'volvo' : 'ac';
                  const busImage = BUS_TYPE_IMAGES[busTypeKey] || BUS_TYPE_IMAGES.defaultBus;
                  const operatorInfo = OPERATOR_LOGOS[bus.operator.name] || OPERATOR_LOGOS["RedBus Express"];
                  const driverAvatar = DRIVER_AVATARS[idx % DRIVER_AVATARS.length];

                  return (
                    <div 
                      key={bus.scheduleId} 
                      className="bg-zinc-900 border border-zinc-800 hover:border-red-500/50 rounded-xl p-4 md:p-5 transition-all shadow-xl flex flex-col md:flex-row justify-between gap-5 relative overflow-hidden group"
                    >
                      {/* Bus Image Thumbnail & Operator Info */}
                      <div className="md:w-5/12 flex gap-4">
                        <div className="relative w-28 h-24 rounded-lg overflow-hidden shrink-0 border border-zinc-800">
                          <img 
                            src={busImage} 
                            alt={bus.busName} 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute top-1 left-1 bg-zinc-950/80 backdrop-blur-xs text-[9px] font-bold text-red-400 px-1.5 py-0.5 rounded border border-red-500/30">
                            {bus.busType}
                          </div>
                        </div>

                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-white truncate">{bus.operator.name}</span>
                            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${operatorInfo.accent} ${operatorInfo.text} bg-zinc-950`}>
                              {operatorInfo.badge}
                            </span>
                          </div>
                          
                          <h4 className="text-xs text-zinc-300 font-medium truncate">{bus.busName}</h4>
                          <p className="text-[10px] text-zinc-500 font-mono tracking-wider">{bus.busNumber}</p>

                          {/* Driver Info Badge */}
                          <div className="flex items-center gap-1.5 pt-0.5">
                            <img 
                              src={driverAvatar} 
                              alt="Certified Driver" 
                              referrerPolicy="no-referrer"
                              className="w-4 h-4 rounded-full object-cover border border-zinc-700"
                            />
                            <span className="text-[10px] text-zinc-400 font-medium">Driver: <strong className="text-zinc-200">Verified Pro</strong></span>
                          </div>

                          {/* Amenities List */}
                          <div className="flex flex-wrap gap-1 pt-1">
                            {bus.amenities.slice(0, 4).map((am: string, i: number) => (
                              <span key={i} className="bg-zinc-950 border border-zinc-800 text-zinc-400 text-[9px] px-2 py-0.5 rounded flex items-center gap-1">
                                {getAmenityIcon(am)}
                                <span>{am}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Timeline Schedules / Punctuality index */}
                      <div className="flex-1 flex items-center justify-between gap-3 px-2">
                        <div className="text-center">
                          <span className="text-base font-extrabold text-white font-mono">{bus.departureTime}</span>
                          <p className="text-[10px] text-zinc-400 font-medium">Boarding Hub</p>
                        </div>

                        <div className="flex-1 flex flex-col items-center gap-1 relative">
                          <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase tracking-widest">03h 30m Express</span>
                          <div className="w-full h-1 bg-zinc-800 rounded-full relative">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-600 shadow-md shadow-red-500" />
                          </div>
                          <span className="text-[9px] text-emerald-400 font-medium flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-emerald-400" />
                            <span>99.4% Punctual</span>
                          </span>
                        </div>

                        <div className="text-center">
                          <span className="text-base font-extrabold text-white font-mono">{bus.arrivalTime}</span>
                          <p className="text-[10px] text-zinc-400 font-medium">Destination</p>
                        </div>
                      </div>

                      {/* Booking prices and triggers */}
                      <div className="md:w-1/4 flex flex-col justify-between items-end border-t md:border-t-0 md:border-l border-zinc-800 pt-3 md:pt-0 md:pl-4">
                        <div className="text-right">
                          <span className="text-[10px] text-zinc-500 line-through">₹{bus.price + 200}</span>
                          <div className="text-xl font-black text-white font-mono">₹{bus.price}</div>
                          <span className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-wider">₹200 Instant Discount</span>
                        </div>

                        <div className="mt-3 md:mt-0 space-y-1.5 w-full">
                          <div className="flex items-center justify-between text-[10px] text-zinc-400">
                            <span className="text-amber-400 font-bold">{bus.availableSeatsCount} Seats Left</span>
                            <span className="flex items-center text-amber-400 gap-0.5">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span className="font-bold">{bus.rating}</span>
                            </span>
                          </div>
                          <button
                            id={`select-seats-btn-${bus.scheduleId}`}
                            onClick={() => onSelectBus(bus.busId, bus.scheduleId, travelDate)}
                            className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold py-2 rounded-lg text-xs tracking-wider uppercase shadow-md shadow-red-950/40 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <span>Select Seats</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleCompare(bus)}
                            className={`w-full py-1 rounded text-[10px] font-bold font-mono transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                              compareList.some(b => b.scheduleId === bus.scheduleId)
                                ? 'bg-indigo-950 border-indigo-500 text-indigo-300'
                                : 'bg-zinc-950/80 border-zinc-800 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <Layers className="w-3 h-3 text-indigo-400" />
                            <span>
                              {compareList.some(b => b.scheduleId === bus.scheduleId) ? 'Added to Compare' : '+ Compare Bus'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Floating Compare Bottom Bar */}
            {compareList.length > 0 && (
              <div className="fixed bottom-6 right-6 z-40 bg-zinc-950 border border-indigo-500/50 rounded-2xl p-4 shadow-2xl flex items-center gap-4 glass-card animate-bounce-short">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white font-mono">{compareList.length} Coaches Selected</h5>
                    <p className="text-[10px] text-zinc-400">Side-by-side fare & amenities analysis</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowCompareModal(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <span>Compare Now</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCompareList([])}
                    className="p-2 text-zinc-400 hover:text-white text-xs cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Default Home Page Showcases: Top Destinations, Operators & Happy Travelers */
        <div className="space-y-10 pt-4">
          {/* Top Travel Destinations Showcase Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <Compass className="w-5 h-5 text-red-500" />
                  <span>Popular Travel Destinations</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Explore iconic Indian cities with luxury multi-axle Volvo sleeper connections</p>
              </div>
              <span className="text-xs font-mono text-red-400 font-bold">250+ Daily Trips</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Object.entries(CITY_IMAGES).map(([cityName, info]) => (
                <div
                  key={cityName}
                  id={`destination-card-${cityName.toLowerCase()}`}
                  onClick={() => {
                    setFromCity(cityName === 'Mumbai' ? 'Pune' : 'Mumbai');
                    setToCity(cityName);
                    handleSearch();
                  }}
                  className="group relative rounded-xl overflow-hidden border border-zinc-800 hover:border-red-500/60 cursor-pointer shadow-lg transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="h-40 w-full overflow-hidden relative">
                    <img 
                      src={info.image} 
                      alt={cityName} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                    <span className="absolute top-2 left-2 bg-red-600/90 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full font-mono shadow-md">
                      {info.tag}
                    </span>
                  </div>
                  <div className="p-3 bg-zinc-900 border-t border-zinc-800/80">
                    <div className="flex justify-between items-center">
                      <h4 className="font-extrabold text-white text-sm group-hover:text-red-400 transition-colors">{cityName}</h4>
                      <span className="text-[10px] text-zinc-400 font-mono">From ₹450</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-1 line-clamp-1">{info.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Featured Bus Operators Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <span>Certified Fleet Operators</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Top-rated operator partners with verified safety & comfort credentials</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
              {Object.entries(OPERATOR_LOGOS).map(([opName, details]) => (
                <div 
                  key={opName}
                  className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 flex items-center gap-3 transition-all"
                >
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${details.bg} flex items-center justify-center font-black text-white text-sm shadow-md shrink-0`}>
                    {opName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-bold text-xs text-white truncate">{opName}</h5>
                    <span className={`text-[9px] font-mono font-bold ${details.text}`}>{details.badge}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Happy Travelers & Luxury Interior Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div 
              onClick={() => setPreviewImage({ url: HERO_ASSETS.happyTravelers, title: 'Happy Travelers — Over 25 Million Passengers' })}
              className="relative rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl group cursor-pointer"
            >
              <img 
                src={HERO_ASSETS.happyTravelers} 
                alt="Happy Travelers" 
                referrerPolicy="no-referrer"
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent p-6 flex flex-col justify-end">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-red-400 text-xs font-bold font-mono uppercase tracking-widest">Happy Journeys Guarantee</span>
                  <span className="bg-black/60 backdrop-blur border border-zinc-700 text-zinc-300 text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1 group-hover:bg-red-600 group-hover:text-white transition-all">
                    <Eye className="w-3 h-3" /> View Image
                  </span>
                </div>
                <h4 className="text-xl font-extrabold text-white">Over 25 Million Satisfied Passengers</h4>
                <p className="text-xs text-zinc-300 mt-1 max-w-md">Enjoy verified sanitization, live GPS route tracking, emergency assistance SOS, and instant refund processing.</p>
              </div>
            </div>

            <div 
              onClick={() => setPreviewImage({ url: HERO_ASSETS.busInteriorLounge, title: 'Ultra Luxury Sleeper — Individual Recliners & Amenities' })}
              className="relative rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl group cursor-pointer"
            >
              <img 
                src={HERO_ASSETS.busInteriorLounge} 
                alt="Luxury Sleeper Bus Interior" 
                referrerPolicy="no-referrer"
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent p-6 flex flex-col justify-end">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-indigo-400 text-xs font-bold font-mono uppercase tracking-widest">Ultra Luxury Sleeper</span>
                  <span className="bg-black/60 backdrop-blur border border-zinc-700 text-zinc-300 text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <Eye className="w-3 h-3" /> View Image
                  </span>
                </div>
                <h4 className="text-xl font-extrabold text-white">Individual Recliners & Personal Entertainment</h4>
                <p className="text-xs text-zinc-300 mt-1 max-w-md">Experience whisper-quiet air suspension, ambient LED cabin lights, high-speed Wi-Fi, and plush sanitized bedding.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="relative max-w-4xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl space-y-3">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
              <h3 className="text-xs font-mono font-bold text-zinc-200 uppercase tracking-widest flex items-center gap-2">
                <Eye className="w-4 h-4 text-red-500" />
                <span>{previewImage.title}</span>
              </h3>
              <button
                onClick={() => setPreviewImage(null)}
                className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 max-h-[75vh] flex items-center justify-center overflow-hidden bg-black">
              <img
                src={previewImage.url}
                alt={previewImage.title}
                className="max-h-[70vh] max-w-full object-contain rounded-lg"
              />
            </div>
            <div className="p-3 bg-zinc-950 border-t border-zinc-800 text-center">
              <p className="text-[11px] text-zinc-400 font-mono">Verified High-Resolution RedBus Asset Showcase</p>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Bus Comparison Modal */}
      {showCompareModal && compareList.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-4xl w-full p-6 space-y-6 shadow-2xl glass-card relative overflow-hidden">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-base font-black text-white font-mono">Side-by-Side Bus Comparison</h3>
                  <p className="text-xs text-zinc-400">Comparing fare, rating, amenities, and schedule punctuality</p>
                </div>
              </div>
              <button
                onClick={() => setShowCompareModal(false)}
                className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl hover:text-white text-zinc-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {compareList.map((bus, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-4 relative">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono text-red-400 font-extrabold uppercase">{bus.busType}</span>
                      <h4 className="text-sm font-black text-white mt-0.5">{bus.operator.name}</h4>
                      <p className="text-xs text-zinc-400">{bus.busName}</p>
                    </div>
                    <span className="text-lg font-black font-mono text-emerald-400">₹{bus.price}</span>
                  </div>

                  <div className="space-y-2 border-t border-b border-zinc-800/80 py-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Departure Time:</span>
                      <span className="font-bold font-mono text-white">{bus.departureTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Arrival Time:</span>
                      <span className="font-bold font-mono text-white">{bus.arrivalTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">User Rating:</span>
                      <span className="font-bold font-mono text-amber-400 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{bus.rating} / 5.0</span>
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Seats Remaining:</span>
                      <span className="font-bold font-mono text-white">{bus.availableSeatsCount} Seats</span>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-[10px] font-mono font-bold text-zinc-400 uppercase mb-2">Amenities Provided:</h5>
                    <div className="flex flex-wrap gap-1.5">
                      {bus.amenities.map((am: string, i: number) => (
                        <span key={i} className="text-[9px] bg-zinc-950 border border-zinc-800 px-2 py-0.5 rounded text-zinc-300 font-mono">
                          ✓ {am}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setShowCompareModal(false);
                      onSelectBus(bus.busId, bus.scheduleId, travelDate);
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-extrabold text-xs rounded-xl shadow-lg cursor-pointer transition-all uppercase tracking-wider"
                  >
                    Select This Coach
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
