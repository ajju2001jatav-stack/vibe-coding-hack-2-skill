export interface UserPreferences {
  peopleCount: number;
  dietaryPreference: string;
  allergies: string;
  availableIngredients: string;
  dailyBudget: number;
  cookingSkill: 'Beginner' | 'Intermediate' | 'Advanced';
  availableTimeMinutes: number;
  preferredCuisines: string[];
  kitchenEquipment: string[];
  goal: 'Weight Loss' | 'Muscle Gain' | 'Healthy Eating' | 'Family Meals' | 'Budget-Friendly';
}

export interface Meal {
  name: string;
  instructions: string[];
  prepTimeMinutes: number;
  calories: number;
  estimatedCost: number;
}

export interface GroceryItem {
  name: string;
  category: 'Produce' | 'Proteins' | 'Dairy' | 'Pantry' | 'Other';
  quantity: string;
  estimatedCost: number;
}

export interface Substitution {
  originalIngredient: string;
  suggestedAlternative: string;
  reason: string;
}

export interface BudgetAnalysis {
  isFeasible: boolean;
  totalEstimatedCost: number;
  userBudget: number;
  difference: number;
  savingsTips: string[];
  evaluationText: string;
}

export interface CookingPlanResponse {
  mealPlan: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snacks: Meal | null;
  };
  groceryList: GroceryItem[];
  substitutions: Substitution[];
  budgetAnalysis: BudgetAnalysis;
}
