import React, { useState, useEffect } from "react";
import {
  Compass,
  MapPin,
  Calendar,
  DollarSign,
  Heart,
  Users,
  Search,
  AlertTriangle,
  Navigation,
  CheckCircle,
  Briefcase,
  Layers,
  ArrowRight,
  Info,
  ChevronRight,
  RefreshCw,
  Locate,
  HelpCircle,
  Clock,
  Sparkles
} from "lucide-react";
import {
  TRAVEL_THEMES,
  MONTHS,
  VIBES,
  COMPANIONS,
  BUDGET_TIERS,
  DURATIONS,
  ACTIVITY_OPTIONS,
  LOADING_TIPS
} from "./data";
import { TravelPreferences, Destination } from "./types";

export default function App() {
  // Form State
  const [preferences, setPreferences] = useState<TravelPreferences>({
    currentLocation: "New York, USA",
    companions: "Solo Traveler",
    budget: "Moderate",
    vibe: "Bustling City",
    activities: ["Culinary & Foodie", "Cultural & Heritage"],
    duration: "Short stay (4-7 days)",
    approxMonth: "October"
  });

  // UI Flow & Active elements
  const [loading, setLoading] = useState(false);
  const [loadingTipIndex, setLoadingTipIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [selectedDestIndex, setSelectedDestIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<"itinerary" | "transport" | "safety">("itinerary");
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [locating, setLocating] = useState(false);

  // Cycling loading tips
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingTipIndex((prev) => (prev + 1) % LOADING_TIPS.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Attempt to auto-detect location on load
  const handleAutoLocate = async () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await res.json();
            if (data && data.address) {
              const city = data.address.city || data.address.town || data.address.village || data.address.state;
              const country = data.address.country;
              if (city && country) {
                setPreferences((prev) => ({
                  ...prev,
                  currentLocation: `${city}, ${country}`
                }));
              } else if (country) {
                setPreferences((prev) => ({
                  ...prev,
                  currentLocation: country
                }));
              }
            }
          } catch (e) {
            console.error("Failed reverse geocoding location", e);
          } finally {
            setLocating(false);
          }
        },
        (err) => {
          console.warn("Geolocation permission denied or error:", err);
          setLocating(false);
        },
        { timeout: 8000 }
      );
    } else {
      setLocating(false);
    }
  };

  // Toggle activity selection
  const handleToggleActivity = (activity: string) => {
    setPreferences((prev) => {
      const exists = prev.activities.includes(activity);
      if (exists) {
        return {
          ...prev,
          activities: prev.activities.filter((a) => a !== activity)
        };
      } else {
        return {
          ...prev,
          activities: [...prev.activities, activity]
        };
      }
    });
  };

  // Apply Quick Theme
  const handleApplyTheme = (theme: typeof TRAVEL_THEMES[0]) => {
    setPreferences({
      currentLocation: preferences.currentLocation || "New York, USA",
      companions: theme.companions,
      budget: theme.budget,
      vibe: theme.vibe,
      activities: theme.activities,
      duration: theme.duration,
      approxMonth: "September" // Default nice season
    });
  };

  // Handle recommendation query
  const handleGetRecommendations = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!preferences.currentLocation.trim()) {
      setError("Please specify your current starting location.");
      return;
    }

    setLoading(true);
    setError(null);
    setDestinations([]);

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(preferences)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Server error generating recommendations.");
      }

      const data = await response.json();
      if (!data.destinations || data.destinations.length === 0) {
        throw new Error("No destinations returned from travel planner.");
      }

      setDestinations(data.destinations);
      setSelectedDestIndex(0);
      setActiveDayIndex(0);
      setActiveTab("itinerary");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while planning your trip.");
    } finally {
      setLoading(false);
    }
  };

  const selectedDestination = destinations[selectedDestIndex];

  return (
    <div id="app-root" className="min-h-screen bg-[#070708] text-zinc-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-black">
      {/* Top Header */}
      <header id="app-header" className="h-16 flex items-center justify-between px-6 border-b border-zinc-800/60 bg-[#0a0a0c]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <Compass className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-display font-bold tracking-tight">
              VOYA<span className="text-emerald-500">.AI</span>
            </span>
            <span className="text-[9px] text-zinc-500 tracking-wider -mt-1 font-mono uppercase">Travel Co-Pilot</span>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-6 text-xs uppercase tracking-widest font-semibold text-zinc-400">
          <span className="text-emerald-400">Destination Discovery</span>
          <span className="hover:text-zinc-200 transition-colors cursor-pointer">Live Itineraries</span>
          <span className="hover:text-zinc-200 transition-colors cursor-pointer">Safety Guides</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-semibold text-zinc-300">Welcome, Explorer</div>
            <div className="text-[10px] text-zinc-500 font-mono">Ready to travel?</div>
          </div>
          <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700/80 flex items-center justify-center font-bold text-zinc-300 text-xs shadow-inner">
            EX
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
      <div id="app-main-container" className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        
        {/* SIDEBAR: Travel questionnaire & Quick templates */}
        <aside id="planner-sidebar" className="lg:col-span-4 xl:col-span-3.5 bg-[#09090b] border-r border-zinc-800/60 p-5 md:p-6 flex flex-col gap-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs uppercase tracking-widest text-emerald-400 font-bold font-display">
                Trip Parameters
              </h3>
              <button 
                onClick={handleAutoLocate}
                disabled={locating}
                className="text-[10px] text-zinc-400 hover:text-emerald-400 transition-all flex items-center gap-1 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 px-2 py-0.5 rounded"
              >
                <Locate className={`w-3 h-3 ${locating ? 'animate-spin text-emerald-400' : ''}`} />
                {locating ? "Locating..." : "Auto Geolocation"}
              </button>
            </div>
            
            <p className="text-xs text-zinc-500 mb-4">
              Tune your holiday filters or load pre-made travel recipes to discover tailored getaways.
            </p>

            <form onSubmit={handleGetRecommendations} className="space-y-4">
              {/* Current Location */}
              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase font-semibold text-zinc-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400" /> Current Location
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={preferences.currentLocation}
                    onChange={(e) => setPreferences({ ...preferences, currentLocation: e.target.value })}
                    placeholder="e.g., Tokyo, Japan or London, UK"
                    className="w-full p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-800 text-sm focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 text-zinc-100 placeholder:text-zinc-600 transition-all"
                  />
                </div>
              </div>

              {/* Companions */}
              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase font-semibold text-zinc-500 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-zinc-400" /> Companions
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {COMPANIONS.map((comp) => {
                    const isSelected = preferences.companions === comp.name;
                    return (
                      <button
                        type="button"
                        key={comp.name}
                        onClick={() => setPreferences({ ...preferences, companions: comp.name })}
                        className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden ${
                          isSelected
                            ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-300"
                            : "bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <div className="text-lg mb-1">{comp.icon}</div>
                        <div className="text-xs font-medium leading-tight">{comp.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Budget Tiers */}
              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase font-semibold text-zinc-500 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-zinc-400" /> Budget Tier
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {BUDGET_TIERS.map((tier) => {
                    const isSelected = preferences.budget === tier.name;
                    return (
                      <button
                        type="button"
                        key={tier.name}
                        onClick={() => setPreferences({ ...preferences, budget: tier.name })}
                        className={`py-2 px-1.5 rounded-lg border text-center transition-all ${
                          isSelected
                            ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-300 font-semibold"
                            : "bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs"
                        }`}
                        title={tier.range}
                      >
                        <div className="text-xs mb-0.5">{tier.icon}</div>
                        <div className="text-[10px] tracking-tight truncate leading-none">{tier.name.split(" ")[0]}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Vibe selection */}
              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase font-semibold text-zinc-500 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-zinc-400" /> Desired Vibe
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {VIBES.map((vb) => {
                    const isSelected = preferences.vibe === vb.name;
                    return (
                      <button
                        type="button"
                        key={vb.name}
                        onClick={() => setPreferences({ ...preferences, vibe: vb.name })}
                        className={`p-2 rounded-lg border text-left transition-all ${
                          isSelected
                            ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-300"
                            : "bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200"
                        }`}
                        title={vb.desc}
                      >
                        <div className="text-xs font-semibold flex items-center gap-1">
                          <span>{vb.icon}</span>
                          <span className="truncate">{vb.name}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Timeline duration */}
              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase font-semibold text-zinc-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" /> Trip Duration
                </label>
                <select
                  value={preferences.duration}
                  onChange={(e) => setPreferences({ ...preferences, duration: e.target.value })}
                  className="w-full p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-800 text-sm focus:outline-none focus:border-emerald-500/60 text-zinc-100"
                >
                  {DURATIONS.map((dur) => (
                    <option key={dur.name} value={dur.name} className="bg-zinc-950">
                      {dur.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Approximate Travel Month */}
              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase font-semibold text-zinc-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" /> Travel Season
                </label>
                <select
                  value={preferences.approxMonth}
                  onChange={(e) => setPreferences({ ...preferences, approxMonth: e.target.value })}
                  className="w-full p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-800 text-sm focus:outline-none focus:border-emerald-500/60 text-zinc-100"
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m} className="bg-zinc-950">
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Preferred Activities (Multiple selection) */}
              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase font-semibold text-zinc-500 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5 text-zinc-400" /> Activities Interests
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ACTIVITY_OPTIONS.map((act) => {
                    const isSelected = preferences.activities.includes(act.name);
                    return (
                      <button
                        type="button"
                        key={act.name}
                        onClick={() => handleToggleActivity(act.name)}
                        className={`px-2.5 py-1 text-xs rounded-full border transition-all flex items-center gap-1 ${
                          isSelected
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/35"
                            : "bg-zinc-900/40 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                        }`}
                      >
                        <span>{act.icon}</span>
                        <span>{act.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Action Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/50 disabled:text-zinc-500 text-zinc-950 font-bold rounded-xl shadow-lg shadow-emerald-950/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-zinc-950" />
                    <span>CALCULATING CO-PILOT...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 text-zinc-950" />
                    <span>FIND DESTINATIONS</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <hr className="border-zinc-800/60" />

          {/* Quick inspiration recipes */}
          <div>
            <h4 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold font-display mb-3">
              Need Quick Inspiration?
            </h4>
            <div className="space-y-2.5">
              {TRAVEL_THEMES.map((theme, i) => (
                <div
                  key={i}
                  onClick={() => handleApplyTheme(theme)}
                  className="p-3 bg-zinc-900/30 hover:bg-zinc-900/75 border border-zinc-850 hover:border-zinc-700/80 rounded-xl cursor-pointer transition-all flex items-start gap-3"
                >
                  <span className="text-xl p-1 bg-zinc-800/50 rounded-lg">{theme.image}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-zinc-200 flex items-center justify-between">
                      <span className="truncate">{theme.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-500 hover:text-emerald-400 shrink-0 transition-transform" />
                    </div>
                    <p className="text-[10.5px] text-zinc-500 leading-tight truncate">{theme.description}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-[9px] text-emerald-400/85">
                      <span className="bg-emerald-950/20 px-1.5 py-0.5 rounded border border-emerald-500/10">
                        {theme.vibe}
                      </span>
                      <span className="text-zinc-500">•</span>
                      <span className="truncate text-zinc-400">{theme.companions}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* MAIN RESULTS DISPLAY */}
        <main id="results-display-area" className="lg:col-span-8 xl:col-span-9 flex flex-col h-full overflow-y-auto max-h-[calc(100vh-4rem)] bg-[#070708]">
          
          {/* Default Empty State */}
          {!loading && !selectedDestination && !error && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-2xl mx-auto my-auto space-y-6">
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center animate-pulse">
                <Compass className="w-8 h-8 text-emerald-400" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-display font-bold tracking-tight text-zinc-100">
                  Plan Your Next Escape
                </h2>
                <p className="text-zinc-400 text-sm max-w-md mx-auto">
                  Provide your starting point, ideal budget, companions, and vibe.
                  Our AI engine will formulate perfect itineraries, transit guides, and localized site-safety protocols.
                </p>
              </div>

              {/* Direct Quick-start Button */}
              <button
                onClick={() => handleGetRecommendations()}
                className="px-6 py-3 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 hover:bg-zinc-900/80 rounded-xl text-xs tracking-wider uppercase font-bold text-zinc-200 hover:text-emerald-400 transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Use Defaults to Explore Now</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-4">
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex flex-col items-center">
                  <span className="text-2xl mb-1">🗺️</span>
                  <span className="text-xs font-semibold text-zinc-300">Custom Itinerary</span>
                  <span className="text-[10px] text-zinc-500 text-center mt-1">Full 3-to-5 day smart activity timelines</span>
                </div>
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex flex-col items-center">
                  <span className="text-2xl mb-1">🚇</span>
                  <span className="text-xs font-semibold text-zinc-300">Local Transport</span>
                  <span className="text-[10px] text-zinc-500 text-center mt-1">Schedules, passes, costs & taxi options</span>
                </div>
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex flex-col items-center">
                  <span className="text-2xl mb-1">🛡️</span>
                  <span className="text-xs font-semibold text-zinc-300">Safety Precautions</span>
                  <span className="text-[10px] text-zinc-500 text-center mt-1">Localized scam alerts & site safety rules</span>
                </div>
              </div>
            </div>
          )}

          {/* Loading state with helpful travel tips */}
          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-xl mx-auto my-auto space-y-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-2 border-emerald-500/10 border-t-emerald-500 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Compass className="w-6 h-6 text-emerald-400 animate-pulse" />
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-lg font-display font-semibold text-zinc-200">
                  Consulting Gemini 3.5 Flash...
                </h3>
                <div className="min-h-12 flex items-center justify-center">
                  <p className="text-sm text-zinc-400 animate-fade-in italic">
                    "{LOADING_TIPS[loadingTipIndex]}"
                  </p>
                </div>
              </div>
              <div className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase bg-zinc-950 px-3 py-1.5 rounded-md border border-zinc-900">
                Building Custom Recommendations • Est. 10-15s
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto my-auto space-y-4">
              <div className="w-12 h-12 bg-red-950/20 border border-red-500/20 rounded-full flex items-center justify-center text-red-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-zinc-200">Recommendation Failed</h3>
                <p className="text-xs text-zinc-400">{error}</p>
              </div>
              <button
                onClick={() => handleGetRecommendations()}
                className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/35 transition-all"
              >
                Try Again
              </button>
            </div>
          )}

          {/* RENDER RECOMMENDATION RESULTS */}
          {selectedDestination && !loading && (
            <div className="p-5 md:p-8 space-y-6 animate-fade-in">
              
              {/* Destination Match Tabs Selector */}
              <div className="flex flex-wrap items-center gap-2 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-850/70">
                {destinations.map((dest, idx) => {
                  const isActive = idx === selectedDestIndex;
                  return (
                    <button
                      key={dest.id}
                      onClick={() => {
                        setSelectedDestIndex(idx);
                        setActiveDayIndex(0);
                      }}
                      className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl transition-all text-left flex items-center justify-between ${
                        isActive
                          ? "bg-zinc-900 border border-zinc-800 text-zinc-100 font-medium"
                          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30"
                      }`}
                    >
                      <div className="truncate">
                        <div className="text-[10px] text-zinc-500 font-bold uppercase leading-tight">
                          {idx === 0 ? "🏆 Top Match" : `Choice ${idx + 1}`}
                        </div>
                        <div className="text-xs truncate font-semibold font-display">{dest.name}</div>
                      </div>
                      <span className={`text-[10px] font-mono ml-2 px-1.5 py-0.5 rounded font-bold ${
                        isActive 
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-500/20" 
                          : "bg-zinc-900 text-zinc-500"
                      }`}>
                        {dest.matchingScore}%
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Destination Header Banner */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-800/50 pb-6">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>{selectedDestination.matchingScore}% Match For Your Vibe</span>
                  </div>
                  <h1 className="text-4xl md:text-5xl font-bold font-display tracking-tight text-zinc-50">
                    {selectedDestination.name}
                  </h1>
                  <p className="text-emerald-500/90 text-sm font-medium italic">
                    "{selectedDestination.tagline}"
                  </p>
                  <p className="text-zinc-400 text-sm max-w-2xl mt-2 leading-relaxed">
                    {selectedDestination.description}
                  </p>
                </div>
                
                {/* Cost Estimation Widget */}
                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800/80 w-full md:w-auto min-w-[200px]">
                  <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">
                    Approx. Daily Budget
                  </div>
                  <div className="text-xl font-mono font-bold text-emerald-400">
                    {selectedDestination.approximateCostEstimation}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-1 flex items-center justify-between">
                    <span>Currency: <strong className="text-zinc-200 font-mono">{selectedDestination.currency}</strong></span>
                  </div>
                </div>
              </div>

              {/* Dest Key Specs & Quick stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-zinc-900/35 p-3.5 rounded-xl border border-zinc-850 flex items-start gap-3">
                  <div className="p-1.5 bg-zinc-800 rounded-lg text-emerald-400">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Best Season</div>
                    <div className="text-xs font-medium text-zinc-200 mt-0.5">{selectedDestination.bestTimeToVisit}</div>
                  </div>
                </div>

                <div className="bg-zinc-900/35 p-3.5 rounded-xl border border-zinc-850 flex items-start gap-3">
                  <div className="p-1.5 bg-zinc-800 rounded-lg text-emerald-400">
                    <Info className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Language Helper</div>
                    <div className="text-xs font-medium text-zinc-200 mt-0.5 truncate" title={selectedDestination.language}>
                      {selectedDestination.language}
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900/35 p-3.5 rounded-xl border border-zinc-850 flex items-start gap-3">
                  <div className="p-1.5 bg-zinc-800 rounded-lg text-emerald-400">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Packing Extras</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedDestination.packingEssentials.slice(0, 2).map((item, i) => (
                        <span key={i} className="text-[9px] bg-zinc-850 text-zinc-300 px-1.5 py-0.5 rounded truncate">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900/35 p-3.5 rounded-xl border border-zinc-850 flex items-start gap-3">
                  <div className="p-1.5 bg-zinc-800 rounded-lg text-emerald-400">
                    <Navigation className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Starting Point</div>
                    <div className="text-xs font-medium text-zinc-200 mt-0.5">{preferences.currentLocation}</div>
                  </div>
                </div>
              </div>

              {/* Information Interactive Section Panel */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* Navigation Menu Tabs inside content */}
                <div className="xl:col-span-12 flex items-center border-b border-zinc-850">
                  <button
                    onClick={() => setActiveTab("itinerary")}
                    className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "itinerary"
                        ? "border-emerald-500 text-zinc-50 font-bold bg-zinc-900/10"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <span>📅</span> Detailed Itinerary ({selectedDestination.itinerary.length} Days)
                  </button>
                  <button
                    onClick={() => setActiveTab("transport")}
                    className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "transport"
                        ? "border-emerald-500 text-zinc-50 font-bold bg-zinc-900/10"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <span>🚇</span> Transit & Local Transport Guide
                  </button>
                  <button
                    onClick={() => setActiveTab("safety")}
                    className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "safety"
                        ? "border-emerald-500 text-zinc-50 font-bold bg-zinc-900/10"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <span>🛡️</span> Location Safety & Precaution Advice
                  </button>
                </div>

                {/* DETAILED ITINERARY RENDERER */}
                {activeTab === "itinerary" && (
                  <div className="xl:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Day Selection Tabs Left */}
                    <div className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
                      {selectedDestination.itinerary.map((day, idx) => {
                        const isDayActive = idx === activeDayIndex;
                        return (
                          <button
                            key={day.dayNumber}
                            onClick={() => setActiveDayIndex(idx)}
                            className={`p-3 rounded-xl border text-left min-w-[120px] shrink-0 transition-all ${
                              isDayActive
                                ? "bg-zinc-900 border-zinc-800 text-emerald-400 font-bold"
                                : "bg-zinc-950/40 border-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/10"
                            }`}
                          >
                            <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                              Day {day.dayNumber}
                            </div>
                            <div className="text-xs truncate">{day.dayTitle}</div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Day Schedule Detail Right */}
                    <div className="lg:col-span-9 bg-zinc-900/30 rounded-2xl border border-zinc-850 p-5 md:p-6 space-y-6">
                      <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xl px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg font-bold font-mono">
                            DAY {selectedDestination.itinerary[activeDayIndex].dayNumber}
                          </span>
                          <h3 className="text-base font-display font-semibold text-zinc-100">
                            {selectedDestination.itinerary[activeDayIndex].dayTitle}
                          </h3>
                        </div>
                      </div>

                      {/* Day Activities Timeline */}
                      <div className="space-y-6 relative pl-4 border-l border-zinc-800">
                        {/* Morning */}
                        <div className="relative space-y-1.5">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] tracking-wider uppercase font-bold text-emerald-400">
                              🌅 Morning Activity
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono bg-zinc-900 px-2 py-0.5 rounded border border-zinc-850">
                              Transit: {selectedDestination.itinerary[activeDayIndex].morningActivity.transportMethod}
                            </span>
                          </div>
                          <h4 className="text-sm font-semibold text-zinc-200">
                            {selectedDestination.itinerary[activeDayIndex].morningActivity.title}
                          </h4>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            {selectedDestination.itinerary[activeDayIndex].morningActivity.description}
                          </p>
                          <div className="p-2.5 bg-zinc-950/85 rounded-xl border border-zinc-900/85 text-[11px] text-zinc-400 flex items-start gap-2 max-w-2xl mt-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-zinc-300">Live Safety Advice:</strong>{" "}
                              {selectedDestination.itinerary[activeDayIndex].morningActivity.safetyTip}
                            </span>
                          </div>
                        </div>

                        {/* Afternoon */}
                        <div className="relative space-y-1.5">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500/60"></span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] tracking-wider uppercase font-bold text-emerald-400">
                              ☀️ Afternoon Activity
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono bg-zinc-900 px-2 py-0.5 rounded border border-zinc-850">
                              Transit: {selectedDestination.itinerary[activeDayIndex].afternoonActivity.transportMethod}
                            </span>
                          </div>
                          <h4 className="text-sm font-semibold text-zinc-200">
                            {selectedDestination.itinerary[activeDayIndex].afternoonActivity.title}
                          </h4>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            {selectedDestination.itinerary[activeDayIndex].afternoonActivity.description}
                          </p>
                          <div className="p-2.5 bg-zinc-950/85 rounded-xl border border-zinc-900/85 text-[11px] text-zinc-400 flex items-start gap-2 max-w-2xl mt-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-zinc-300">Live Safety Advice:</strong>{" "}
                              {selectedDestination.itinerary[activeDayIndex].afternoonActivity.safetyTip}
                            </span>
                          </div>
                        </div>

                        {/* Evening */}
                        <div className="relative space-y-1.5">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500/60"></span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] tracking-wider uppercase font-bold text-emerald-400">
                              🌙 Evening Activity
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono bg-zinc-900 px-2 py-0.5 rounded border border-zinc-850">
                              Transit: {selectedDestination.itinerary[activeDayIndex].eveningActivity.transportMethod}
                            </span>
                          </div>
                          <h4 className="text-sm font-semibold text-zinc-200">
                            {selectedDestination.itinerary[activeDayIndex].eveningActivity.title}
                          </h4>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            {selectedDestination.itinerary[activeDayIndex].eveningActivity.description}
                          </p>
                          <div className="p-2.5 bg-zinc-950/85 rounded-xl border border-zinc-900/85 text-[11px] text-zinc-400 flex items-start gap-2 max-w-2xl mt-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-zinc-300">Live Safety Advice:</strong>{" "}
                              {selectedDestination.itinerary[activeDayIndex].eveningActivity.safetyTip}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TRANSIT & LOCAL TRANSPORT GUIDE */}
                {activeTab === "transport" && (
                  <div className="xl:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Primary options left card */}
                    <div className="lg:col-span-4 bg-zinc-950 p-5 rounded-2xl border border-zinc-850 space-y-4">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Navigation className="w-5 h-5" />
                        <h4 className="text-xs font-bold uppercase tracking-wider">Top Transit Modes</h4>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        These are the absolute best, most cost-effective local systems in {selectedDestination.name} to commute between your hotel and tourist sights.
                      </p>
                      
                      <div className="space-y-2">
                        {selectedDestination.localTransportGuide.primaryOptions.map((opt, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center p-3 bg-zinc-900 rounded-xl border border-zinc-800"
                          >
                            <span className="text-xs font-semibold text-zinc-200 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                              {opt}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 bg-zinc-800 text-zinc-400 rounded">
                              Operational
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2">
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">Estimated Daily Commute Cost</div>
                        <div className="text-lg font-mono font-bold text-emerald-400 mt-0.5">
                          {selectedDestination.localTransportGuide.costRange}
                        </div>
                      </div>
                    </div>

                    {/* Operational guide right description */}
                    <div className="lg:col-span-8 bg-zinc-900/30 rounded-2xl border border-zinc-850 p-5 md:p-6 space-y-4">
                      <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                        <span>🚇</span> Navigating {selectedDestination.name}
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                            Commuter Overview & Transit Rules
                          </span>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            {selectedDestination.localTransportGuide.overview}
                          </p>
                        </div>

                        <div className="p-4 bg-emerald-950/20 rounded-xl border border-emerald-500/20 space-y-1.5">
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                            💡 Local Commuter Pro-Tip
                          </span>
                          <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                            {selectedDestination.localTransportGuide.tips}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SAFETY & PRECATION ADVICE */}
                {activeTab === "safety" && (
                  <div className="xl:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* General Safety Card left */}
                    <div className="lg:col-span-4 bg-zinc-950 p-5 rounded-2xl border border-zinc-850 space-y-4">
                      <div className="flex items-center gap-2 text-rose-400">
                        <AlertTriangle className="w-5 h-5" />
                        <h4 className="text-xs font-bold uppercase tracking-wider">Localized Precaution Guidelines</h4>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        While safety is generally straightforward, being proactive shields you from common local tourist traps, scams, and cultural misunderstandings.
                      </p>
                      
                      <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl">
                        <div className="text-[10px] text-rose-400 font-bold uppercase mb-1">🚨 Emergency Standard</div>
                        <p className="text-[11px] text-zinc-400 leading-normal">
                          Always keep copy of passport in your email, store original in hotel safety box, and write down local emergency or tourist police helpline numbers on paper.
                        </p>
                      </div>
                    </div>

                    {/* Site Specific & Scam warnings list */}
                    <div className="lg:col-span-8 bg-zinc-900/30 rounded-2xl border border-zinc-850 p-5 md:p-6 space-y-4">
                      <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider">
                        🛡️ Detailed Scam Alerts & Site Safety
                      </h3>

                      <div className="space-y-3.5">
                        {selectedDestination.safetyTips.map((tip, i) => (
                          <div key={i} className="p-3 bg-zinc-950/60 rounded-xl border border-zinc-850/80 space-y-1">
                            <div className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                              <span className="text-rose-400">•</span>
                              <span>{tip.siteName}</span>
                            </div>
                            <p className="text-xs text-zinc-400 leading-relaxed pl-3">
                              {tip.tipText}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </div>
              
              {/* Other suggestion details packing lists */}
              <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-850 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Recommended Travel Packing Essentials
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {selectedDestination.packingEssentials.map((item, i) => (
                    <div key={i} className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-800/60 flex items-center gap-2.5">
                      <span className="text-lg">🎒</span>
                      <span className="text-xs text-zinc-300 font-medium">{item}</span>
                    </div>
                  ))}
                  <div className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-850 flex items-center gap-2.5">
                    <span className="text-lg">💳</span>
                    <span className="text-xs text-zinc-300 font-medium">Card & Local Cash</span>
                  </div>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* Bottom Status bar */}
      <footer id="app-footer" className="h-12 bg-[#09090b] border-t border-zinc-800/60 px-6 flex items-center justify-between text-[10px] uppercase tracking-[0.15em] text-zinc-500 font-mono">
        <div>GEMINI 3.5 FLASH • ACTIVE SERVER REAL-TIME GENERATION</div>
        <div className="flex gap-4">
          <span>CO-PILOT VERSION 2.1</span>
        </div>
      </footer>
    </div>
  );
}
