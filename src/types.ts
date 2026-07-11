export interface Activity {
  title: string;
  description: string;
  transportMethod: string;
  safetyTip: string;
}

export interface DaySchedule {
  dayNumber: number;
  dayTitle: string;
  morningActivity: Activity;
  afternoonActivity: Activity;
  eveningActivity: Activity;
}

export interface SafetyTip {
  siteName: string;
  tipText: string;
}

export interface LocalTransport {
  primaryOptions: string[];
  overview: string;
  costRange: string;
  tips: string;
}

export interface Destination {
  id: string;
  name: string;
  matchingScore: number;
  tagline: string;
  description: string;
  bestTimeToVisit: string;
  approximateCostEstimation: string;
  currency: string;
  language: string;
  packingEssentials: string[];
  localTransportGuide: LocalTransport;
  safetyTips: SafetyTip[];
  itinerary: DaySchedule[];
}

export interface RecommendationResponse {
  destinations: Destination[];
}

export interface TravelPreferences {
  currentLocation: string;
  companions: string;
  budget: string;
  vibe: string;
  activities: string[];
  duration: string;
  approxMonth: string;
}

export interface TravelTheme {
  title: string;
  description: string;
  vibe: string;
  activities: string[];
  budget: string;
  duration: string;
  companions: string;
  image: string;
}
