import { TravelTheme } from "./types";

export const TRAVEL_THEMES: TravelTheme[] = [
  {
    title: "Peaceful Tropical Paradise",
    description: "Sunkissed beaches, swaying palms, and total rejuvenation.",
    vibe: "Peaceful Beach",
    activities: ["Relaxation & Wellness", "Nature & Wildlife"],
    budget: "Moderate",
    duration: "Short stay (4-7 days)",
    companions: "Couple / Partner",
    image: "🌴"
  },
  {
    title: "Bustling Urban Exploration",
    description: "Futuristic neon lights, world-class culinary art, and vibrant streets.",
    vibe: "Bustling City",
    activities: ["Culinary & Foodie", "Shopping & Nightlife", "Art & Architecture"],
    budget: "Premium / Luxury",
    duration: "Medium stay (1-2 weeks)",
    companions: "Friends",
    image: "🏙️"
  },
  {
    title: "Ancient Heritage Tour",
    description: "Centuries-old cobblestones, historic castles, and local folklore.",
    vibe: "Historical Town",
    activities: ["Cultural & Heritage", "Art & Architecture"],
    budget: "Backpacker / Budget",
    duration: "Extended exploration (2+ weeks)",
    companions: "Solo Traveler",
    image: "🏛️"
  },
  {
    title: "Wild Mountain Adventure",
    description: "Rugged hiking peaks, sweeping vistas, and sleeping under the stars.",
    vibe: "Mountain Escape",
    activities: ["Adventure & Outdoors", "Nature & Wildlife"],
    budget: "Backpacker / Budget",
    duration: "Weekend getaway (2-3 days)",
    companions: "Friends",
    image: "⛰️"
  }
];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const VIBES = [
  { name: "Bustling City", icon: "🏙️", desc: "Energy, towering skyscrapers, public transit, street food, and neon signs" },
  { name: "Peaceful Beach", icon: "🏝️", desc: "Turquoise waters, warm sea breeze, listening to waves, and complete relaxation" },
  { name: "Mountain Escape", icon: "⛰️", desc: "Crisp altitude air, towering pine forests, hiking paths, and scenic overlooks" },
  { name: "Historical Town", icon: "🏛️", desc: "Cobblestone alleys, UNESCO heritage structures, museums, and old taverns" },
  { name: "Tropical Jungle", icon: "🌿", desc: "Chasing waterfalls, dense rainforest, exotic flora, and wild trekking routes" },
  { name: "Quiet Countryside", icon: "🏡", desc: "Rolling green pastures, peaceful farming valleys, boutique cottages, and slow living" }
];

export const COMPANIONS = [
  { name: "Solo Traveler", icon: "🎒", desc: "Ultimate freedom, meeting hostel friends, and self-discovery" },
  { name: "Couple / Partner", icon: "💖", desc: "Romantic dinners, double-sharing costs, and shared memories" },
  { name: "Family (with kids/elderly)", icon: "👨‍👩‍👧‍👦", desc: "Accessible routing, kid-safe activities, and multi-room stay" },
  { name: "Friends / Group", icon: "🥳", desc: "Group booking discounts, vibrant nightlife, and split expenses" }
];

export const BUDGET_TIERS = [
  { name: "Backpacker / Budget", icon: "💵", range: "Hostels, local buses, free sites, and street food" },
  { name: "Moderate", icon: "💵💵", range: "Boutique hotels, casual restaurants, booked excursions, and regional trains" },
  { name: "Premium / Luxury", icon: "💵💵💵", range: "Five-star resorts, private vehicles, fine dining, and customized tours" }
];

export const DURATIONS = [
  { name: "Weekend getaway (2-3 days)", icon: "⚡", description: "Fast-paced, hyper-focused short trip" },
  { name: "Short stay (4-7 days)", icon: "🗓️", description: "Standard vacation, balance of sightseeing & rest" },
  { name: "Medium stay (1-2 weeks)", icon: "🗺️", description: "Deep dive, exploring regional or multi-city areas" },
  { name: "Extended exploration (2+ weeks)", icon: "🌍", description: "Slow travel, immersion, and cross-country transits" }
];

export const ACTIVITY_OPTIONS = [
  { name: "Adventure & Outdoors", icon: "🧗", category: "Active" },
  { name: "Relaxation & Wellness", icon: "🧘", category: "Rest" },
  { name: "Cultural & Heritage", icon: "🏺", category: "Culture" },
  { name: "Culinary & Foodie", icon: "🍲", category: "Food" },
  { name: "Shopping & Nightlife", icon: "💃", category: "Social" },
  { name: "Art & Architecture", icon: "🎨", category: "Culture" },
  { name: "Nature & Wildlife", icon: "🐘", category: "Active" }
];

export const LOADING_TIPS = [
  "Formulating perfect itineraries matching your personal budget...",
  "Querying global transport connectivity and airport transits...",
  "Gathering regional safety ratings and localized travel precautions...",
  "Consulting weather charts for the best seasonal windows...",
  "Sourcing packing lists specifically adapted to your chosen vibe..."
];
