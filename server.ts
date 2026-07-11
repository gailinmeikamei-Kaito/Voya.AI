import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client to prevent startup crash if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint for generating travel recommendations
app.post("/api/recommendations", async (req, res) => {
  try {
    const {
      currentLocation,
      companions,
      budget,
      vibe,
      activities,
      duration,
      approxMonth,
    } = req.body;

    // Validate inputs
    if (!currentLocation || !budget || !vibe || !duration) {
      return res.status(400).json({ error: "Missing required preferences fields" });
    }

    const ai = getGeminiClient();

    const prompt = `
      You are a world-class travel curator and safety expert. Create 3 tailored travel destinations that match the user's preferences, with the first being the primary match, and the other two as solid alternatives.
      
      User Preferences:
      - Current Location: ${currentLocation} (Use this to contextualize travel distance, estimated flight/transport feasibility)
      - Travel Companions: ${companions}
      - Budget Tier: ${budget}
      - Desired Vibe: ${vibe}
      - Preferred Activities: ${activities ? activities.join(", ") : "Any"}
      - Trip Duration: ${duration}
      - Intended Month to Travel: ${approxMonth || "Anytime"}

      For each of the 3 destinations, provide a detailed recommendation, including:
      - A match percentage (e.g., 98%) reflecting how well it fits.
      - A compelling explanation of why this destination fits their specific combination of budget, vibe, current location, companions, and duration.
      - Day-by-day itineraries (provide 3 to 5 days depending on duration preference). Each day must have structured morning, afternoon, and evening activities with specific local transportation methods and safety tips for each activity.
      - A comprehensive local transport guide with transport options, budget, and actionable tips.
      - Bulletproof safety tips including localized site safety, general precautions, and scam warnings.
      - Practical destination details: packing lists, local currency, useful phrases, and best seasons.
    `;

    // Define response schema
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        destinations: {
          type: Type.ARRAY,
          description: "List of 3 destinations matching the criteria",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Unique URL-friendly slug/ID" },
              name: { type: Type.STRING, description: "City, Country (e.g., Kyoto, Japan)" },
              matchingScore: { type: Type.INTEGER, description: "Match percentage out of 100" },
              tagline: { type: Type.STRING, description: "Catchy one-line teaser of the destination" },
              description: { type: Type.STRING, description: "Brief paragraph explaining why this matches their specific inputs (budget, companions, current location, vibe)." },
              bestTimeToVisit: { type: Type.STRING, description: "Best season or specific months to visit" },
              approximateCostEstimation: { type: Type.STRING, description: "Estimated daily cost (e.g. $40-$60/day for food and transit)" },
              currency: { type: Type.STRING, description: "Official currency with symbol" },
              language: { type: Type.STRING, description: "Primary language and 2 helpful greetings or phrases with translation" },
              packingEssentials: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 to 4 essential items to pack specifically for this trip"
              },
              localTransportGuide: {
                type: Type.OBJECT,
                properties: {
                  primaryOptions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Top transit options (e.g. Metro, Tuk-tuk, Trains)"
                  },
                  overview: { type: Type.STRING, description: "Comprehensive guide on how to navigate the city, how to buy transit passes, and what to expect." },
                  costRange: { type: Type.STRING, description: "Typical daily cost for local transport" },
                  tips: { type: Type.STRING, description: "Crucial pro-tip (e.g. download specific local taxi app or buy IC card)" }
                },
                required: ["primaryOptions", "overview", "costRange", "tips"]
              },
              safetyTips: {
                type: Type.ARRAY,
                description: "Critical safety warnings and security tips",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    siteName: { type: Type.STRING, description: "Area or scenario (e.g. Night Markets, Public Transit, General Security)" },
                    tipText: { type: Type.STRING, description: "Actionable, detailed precaution or scam warning" }
                  },
                  required: ["siteName", "tipText"]
                }
              },
              itinerary: {
                type: Type.ARRAY,
                description: "Day-by-day schedule. Provide exactly 3 days for 'Weekend/Short' durations and exactly 5 days for 'Medium/Extended' durations.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayNumber: { type: Type.INTEGER },
                    dayTitle: { type: Type.STRING, description: "Theme of the day (e.g., Cultural Heritage & Historic Shrines)" },
                    morningActivity: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        transportMethod: { type: Type.STRING, description: "Recommended transport from accommodation" },
                        safetyTip: { type: Type.STRING, description: "Safety precaution specific to this activity or location" }
                      },
                      required: ["title", "description", "transportMethod", "safetyTip"]
                    },
                    afternoonActivity: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        transportMethod: { type: Type.STRING, description: "Recommended transport from morning spot" },
                        safetyTip: { type: Type.STRING, description: "Safety precaution specific to this activity or location" }
                      },
                      required: ["title", "description", "transportMethod", "safetyTip"]
                    },
                    eveningActivity: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        transportMethod: { type: Type.STRING, description: "Recommended transport from afternoon spot" },
                        safetyTip: { type: Type.STRING, description: "Safety precaution specific to this activity or location" }
                      },
                      required: ["title", "description", "transportMethod", "safetyTip"]
                    }
                  },
                  required: ["dayNumber", "dayTitle", "morningActivity", "afternoonActivity", "eveningActivity"]
                }
              }
            },
            required: [
              "id",
              "name",
              "matchingScore",
              "tagline",
              "description",
              "bestTimeToVisit",
              "approximateCostEstimation",
              "currency",
              "language",
              "packingEssentials",
              "localTransportGuide",
              "safetyTips",
              "itinerary"
            ]
          }
        }
      },
      required: ["destinations"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }

    const data = JSON.parse(text);
    res.json(data);
  } catch (error: any) {
    console.error("Gemini recommendation generation failed:", error);
    res.status(500).json({
      error: "Failed to generate recommendations. Please try again.",
      details: error.message || error,
    });
  }
});

// Serve frontend with Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
