import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client to prevent start-up failure if the key is missing.
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in your Secrets Panel (Settings > Secrets).");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint to generate meal plan
app.post("/api/generate-plan", async (req, res) => {
  try {
    const preferences = req.body;

    if (!preferences || typeof preferences.peopleCount !== "number") {
      return res.status(400).json({ error: "Invalid user preferences received." });
    }

    const ai = getAiClient();

    const prompt = `
      Generate a detailed cooking plan for 1 day based on these exact user preferences and conditions:
      - Cooking for: ${preferences.peopleCount} people
      - Dietary Preference: ${preferences.dietaryPreference}
      - Food Allergies/Restrictions: ${preferences.allergies || "None"}
      - Available Ingredients at Home: ${preferences.availableIngredients || "None"}
      - Daily Food Budget limit: $${preferences.dailyBudget} USD
      - Cooking Skill Level: ${preferences.cookingSkill}
      - Max Available Cooking Time per Meal: ${preferences.availableTimeMinutes} minutes
      - Preferred Cuisines: ${Array.isArray(preferences.preferredCuisines) && preferences.preferredCuisines.length > 0 ? preferences.preferredCuisines.join(", ") : "Any"}
      - Kitchen Equipment Available: ${Array.isArray(preferences.kitchenEquipment) ? preferences.kitchenEquipment.join(", ") : "Standard Kitchen"}
      - Overall Goal: ${preferences.goal}

      Guidelines:
      1. Tailor all meals (breakfast, lunch, dinner, snacks) specifically to the user's dietary preferences and skill level. Ensure no allergen is used.
      2. If certain ingredients are listed as "Available Ingredients at Home", prioritize utilizing them in the recipes. For those ingredients, their cost in the recipes/grocery list should be $0 since they are already available.
      3. Propose actual actionable cooking steps in the "instructions" array. Keep each step clear and numbered or ordered.
      4. Ensure prepTimeMinutes does not exceed the user's limit of ${preferences.availableTimeMinutes} minutes.
      5. The categorized groceryList must contain items they have to buy (i.e. those missing from home). Ensure logical, realistic USD prices and portion quantities for ${preferences.peopleCount} people.
      6. Substitutions list should suggest smart alternatives for: missing ingredients, allergens, dietary preferences, or cheaper alternatives to fit budget guidelines.
      7. Perform a strict budget check in budgetAnalysis. Calculate totalEstimatedCost (sum of estimated cost of all items in groceryList to purchase) and compare with dailyBudget. Define isFeasible = true if totalEstimatedCost <= dailyBudget, else false. Give practical, helpful money-saving tips matching their exact context.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite, highly practical culinary consultant, structural nutritionist, and budget meal planner. You excel at creating recipes and grocery lists that are hyper-specific to budget thresholds, kitchen gear, and allergy constraints.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mealPlan: {
              type: Type.OBJECT,
              properties: {
                breakfast: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prepTimeMinutes: { type: Type.INTEGER },
                    calories: { type: Type.INTEGER },
                    estimatedCost: { type: Type.NUMBER }
                  },
                  required: ["name", "instructions", "prepTimeMinutes", "calories", "estimatedCost"]
                },
                lunch: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prepTimeMinutes: { type: Type.INTEGER },
                    calories: { type: Type.INTEGER },
                    estimatedCost: { type: Type.NUMBER }
                  },
                  required: ["name", "instructions", "prepTimeMinutes", "calories", "estimatedCost"]
                },
                dinner: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prepTimeMinutes: { type: Type.INTEGER },
                    calories: { type: Type.INTEGER },
                    estimatedCost: { type: Type.NUMBER }
                  },
                  required: ["name", "instructions", "prepTimeMinutes", "calories", "estimatedCost"]
                },
                snacks: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prepTimeMinutes: { type: Type.INTEGER },
                    calories: { type: Type.INTEGER },
                    estimatedCost: { type: Type.NUMBER }
                  },
                  required: ["name", "instructions", "prepTimeMinutes", "calories", "estimatedCost"]
                }
              },
              required: ["breakfast", "lunch", "dinner", "snacks"]
            },
            groceryList: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  category: { type: Type.STRING, description: "Must be exactly one of: Produce, Proteins, Dairy, Pantry, or Other" },
                  quantity: { type: Type.STRING },
                  estimatedCost: { type: Type.NUMBER }
                },
                required: ["name", "category", "quantity", "estimatedCost"]
              }
            },
            substitutions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  originalIngredient: { type: Type.STRING },
                  suggestedAlternative: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["originalIngredient", "suggestedAlternative", "reason"]
              }
            },
            budgetAnalysis: {
              type: Type.OBJECT,
              properties: {
                isFeasible: { type: Type.BOOLEAN },
                totalEstimatedCost: { type: Type.NUMBER },
                userBudget: { type: Type.NUMBER },
                difference: { type: Type.NUMBER },
                savingsTips: { type: Type.ARRAY, items: { type: Type.STRING } },
                evaluationText: { type: Type.STRING }
              },
              required: ["isFeasible", "totalEstimatedCost", "userBudget", "difference", "savingsTips", "evaluationText"]
            }
          },
          required: ["mealPlan", "groceryList", "substitutions", "budgetAnalysis"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from AI partner.");
    }

    const parsedData = JSON.parse(resultText.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error("AI Cooking Plan Error:", error);
    return res.status(500).json({
      error: error.message || "An unexpected error occurred while generating the cooking plan."
    });
  }
});

// Configure Vite middleware for dev mode and static deployment serving
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware initiated for development mode.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static asset mapping active for production mode.");
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening at http://0.0.0.0:${PORT}`);
  });
});
