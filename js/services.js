import { recipeTemplates, defaultSubstitutions } from './data.js';
import { hasAllergen } from './utils.js';

/**
 * Service managing local matching and live Gemini API queries
 */
export class PlannerService {
  /**
   * Generates a cooking plan locally using cached recipe templates
   * @param {Object} params - User preferences
   * @returns {Object} Structured plan containing meals and substitutions
   */
  static generatePlanFromLocal(params) {
    const { diets, goal, skill, timeLimit, allergies, cuisines, equipment } = params;

    const allergyList = allergies.toLowerCase().split(',').map(a => a.trim()).filter(Boolean);
    const cuisineList = cuisines.toLowerCase().split(',').map(c => c.trim()).filter(Boolean);

    // Filter by type pools
    const bPool = recipeTemplates.filter(r => r.meal === 'Breakfast');
    const lPool = recipeTemplates.filter(r => r.meal === 'Lunch');
    const dPool = recipeTemplates.filter(r => r.meal === 'Dinner');
    const sPool = recipeTemplates.filter(r => r.meal === 'Snack');

    const scorePool = (pool) => {
      // Filter out recipes with allergens
      let candidates = pool.filter(recipe => !hasAllergen(recipe, allergyList));
      if (candidates.length === 0) candidates = pool;

      return candidates.map(recipe => {
        let score = 0;
        
        // Match diets
        diets.forEach(d => {
          if (recipe.diet.includes(d)) score += 5;
        });

        // Match goal
        if (recipe.diet.includes(goal)) score += 3;

        // Match skill
        if (recipe.skill === skill) score += 2;

        // Match cuisines
        if (cuisineList.some(c => recipe.cuisine.includes(c))) score += 4;

        // Match equipment
        const hasEquipment = recipe.equipment.every(eq => equipment.includes(eq));
        if (hasEquipment) score += 3;

        // Match cook time bounds
        const prepTimeMin = parseInt(recipe.time);
        if (prepTimeMin <= timeLimit) score += 2;

        return { recipe, score };
      }).sort((a, b) => b.score - a.score).map(x => x.recipe);
    };

    const chosenMeals = [
      scorePool(bPool)[0],
      scorePool(lPool)[0],
      scorePool(dPool)[0],
      scorePool(sPool)[0]
    ].filter(Boolean);

    // Compute substitutions
    const subs = [];
    const allIngredients = chosenMeals.flatMap(m => m.ingredients);
    allIngredients.forEach(ing => {
      for (const key in defaultSubstitutions) {
        if (ing.name.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(ing.name.toLowerCase())) {
          if (!subs.some(s => s.ingredient === ing.name)) {
            subs.push({
              ingredient: ing.name,
              substitutes: defaultSubstitutions[key]
            });
          }
        }
      }
    });

    return {
      meals: chosenMeals,
      substitutions: subs
    };
  }

  /**
   * Generates a cooking plan by calling the Google Gemini API with a strict JSON schema
   * @param {Object} params - User preferences
   * @param {string} apiKey - Gemini API Key
   * @returns {Promise<Object>} Structured plan containing meals and substitutions
   */
  static async generatePlanFromGemini(params, apiKey) {
    const { peopleCount, diets, goal, skill, timeLimit, budgetLimit, allergies, homeIngredients, cuisines, equipment } = params;

    const prompt = `
      You are a professional chef. Generate a daily cooking plan for a client.
      
      Client Parameters:
      - Servings size: Cook for ${peopleCount} people.
      - Dietary preferences: [${diets.join(', ')}].
      - Nutritional Goal: "${goal}" (Weight Loss: low calorie, Muscle Gain: high protein/calorie, Healthy Eating: balanced).
      - Skill Level: "${skill}".
      - Cook time limit: Max ${timeLimit} minutes prep per meal.
      - Target daily grocery budget limit: $${budgetLimit} USD.
      - Exclude allergens / disliked items: "${allergies}".
      - Pantry items already at home (free to use): "${homeIngredients}".
      - Preferred cuisines: "${cuisines}".
      - Kitchen equipment available: [${equipment.join(', ')}].
      
      Provide the output in strict JSON format. You MUST include exactly one Breakfast, one Lunch, one Dinner, and one Snack.
    `;

    const schema = {
      type: "OBJECT",
      properties: {
        meals: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              meal: { type: "STRING", enum: ["Breakfast", "Lunch", "Dinner", "Snack"] },
              name: { type: "STRING" },
              time: { type: "STRING" },
              calories: { type: "NUMBER" },
              cost: { type: "NUMBER" },
              ingredients: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    name: { type: "STRING" },
                    qty: { type: "STRING" },
                    cost: { type: "NUMBER" },
                    category: { type: "STRING", enum: ["Produce", "Proteins", "Dairy", "Pantry"] }
                  },
                  required: ["name", "qty", "cost", "category"]
                }
              },
              instructions: {
                type: "ARRAY",
                items: { type: "STRING" }
              },
              tasks: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    time: { type: "STRING" },
                    task: { type: "STRING" }
                  },
                  required: ["time", "task"]
                }
              }
            },
            required: ["meal", "name", "time", "calories", "cost", "ingredients", "instructions", "tasks"]
          }
        },
        substitutions: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              ingredient: { type: "STRING" },
              substitutes: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    name: { type: "STRING" },
                    diet: { type: "STRING" },
                    notes: { type: "STRING" }
                  },
                  required: ["name", "diet", "notes"]
                }
              }
            },
            required: ["ingredient", "substitutes"]
          }
        }
      },
      required: ["meals", "substitutions"]
    };

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: schema
        }
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `API Request Error (${response.status})`);
    }

    const rawData = await response.json();
    const textResponse = rawData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResponse) {
      throw new Error("No data returned from the Gemini API model");
    }

    return JSON.parse(textResponse);
  }
}
