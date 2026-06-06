import { useState, useEffect } from 'react';
import { UserPreferences, CookingPlanResponse } from './types';
import PreferencesForm from './components/PreferencesForm';
import MealPlanDisplay from './components/MealPlanDisplay';
import GroceryListDisplay from './components/GroceryListDisplay';
import SubstitutionsDisplay from './components/SubstitutionsDisplay';
import BudgetCheckDisplay from './components/BudgetCheckDisplay';
import { 
  Sparkles, ChefHat, RefreshCw, Calendar, 
  ShoppingCart, ArrowLeftRight, Landmark, Heart, ShieldAlert 
} from 'lucide-react';

export default function App() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cookingPlan, setCookingPlan] = useState<CookingPlanResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'meals' | 'grocery' | 'subs' | 'budget'>('meals');

  // Load plan and last preferences from localStorage to provide offline persistence
  useEffect(() => {
    const cachedPlan = localStorage.getItem('active_cooking_plan');
    if (cachedPlan) {
      try {
        setCookingPlan(JSON.parse(cachedPlan));
      } catch (e) {
        console.error('Failed to parse cached plan', e);
      }
    }
  }, []);

  const handleGeneratePlan = async (preferences: UserPreferences) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to generate meal plan from backend.');
      }

      const data: CookingPlanResponse = await response.json();
      setCookingPlan(data);
      localStorage.setItem('active_cooking_plan', JSON.stringify(data));
      setActiveTab('meals'); // Default tab on generation
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred during cooking plan assembly.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to discard this cooking plan and start a new one?')) {
      setCookingPlan(null);
      localStorage.removeItem('active_cooking_plan');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 antialiased selection:bg-emerald-100 selection:text-emerald-950">
      {/* Header Bar */}
      <header className="bg-white border-b border-gray-150 sticky top-0 z-15 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-200">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase block">AI SousChef</span>
              <h1 className="text-base font-bold text-gray-900 tracking-tight leading-none">Daily Cooking Planner</h1>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Gemini-3.5-Flash Active
            </span>
          </div>
        </div>
      </header>

      {/* Main body area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Notification Alert */}
        {error && (
          <div className="mb-6 bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-950 shadow-xs animate-fade-in">
            <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold">Generation Outage</h4>
              <p className="text-xs opacity-90 leading-relaxed">{error}</p>
              <button 
                onClick={() => setError(null)}
                className="text-xs font-bold underline hover:opacity-80 pt-1 block cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* LOADING ANIMATED STATE */}
        {loading && (
          <div className="bg-white border border-gray-100 rounded-2xl p-8 max-w-2xl mx-auto text-center space-y-6 shadow-sm py-12 my-8">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 border-4 border-emerald-100 rounded-full" />
              <div className="absolute inset-0 border-4 border-emerald-600 rounded-full border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-emerald-600 animate-pulse" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-gray-900">Assembling Personalized Cooking Blueprint...</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Gemini is selecting optimal recipes, verifying ingredient prices, performing allergen checks, and designing grocery budget feasibility logic.
              </p>
            </div>
            
            {/* Playful cooking tip loading block */}
            <div className="p-4 bg-emerald-50/50 rounded-xl max-w-sm mx-auto border border-emerald-100/50">
              <p className="text-[11px] uppercase tracking-widest font-extrabold text-emerald-700">Healthy Kitchen Tip</p>
              <p className="text-xs text-emerald-900 italic mt-1 leading-relaxed">
                "Prepping ingredients ahead of time saves up to 40% of standard household kitchen cleanups."
              </p>
            </div>
          </div>
        )}

        {/* APP BODY COGNITIVE LAYOUT STATES */}
        {!loading && (
          <>
            {cookingPlan ? (
              /* RESULTS VIEWER SCREEN */
              <div className="space-y-6 animate-fade-in">
                {/* Results Overview Bar */}
                <div className="bg-white border border-gray-150 rounded-2xl p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xs">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase block">Generation Confirmed</span>
                    <h2 className="text-lg font-black text-gray-900 tracking-tight">Your 1-Day Custom Meal Blueprint is Ready!</h2>
                    <p className="text-xs text-gray-500 leading-none">
                      Includes 3 balanced dishes and a target grocery list.
                    </p>
                  </div>

                  <button
                    type="button"
                    id="btn-replan"
                    onClick={handleReset}
                    className="px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow-xs active:scale-95"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-gray-500" />
                    Reset & Generate New Plan
                  </button>
                </div>

                {/* TABS SELECTOR */}
                <div className="bg-white border border-gray-200 rounded-xl p-1.5 flex gap-1 shadow-2xs overflow-x-auto">
                  <button
                    id="tab-meals"
                    onClick={() => setActiveTab('meals')}
                    className={`flex-1 min-w-[100px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === 'meals'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    Meal Plan
                  </button>
                  <button
                    id="tab-grocery"
                    onClick={() => setActiveTab('grocery')}
                    className={`flex-1 min-w-[100px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === 'grocery'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Grocery Shopping List
                  </button>
                  <button
                    id="tab-subs"
                    onClick={() => setActiveTab('subs')}
                    className={`flex-1 min-w-[100px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === 'subs'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    Ingredient Substitutions
                  </button>
                  <button
                    id="tab-budget"
                    onClick={() => setActiveTab('budget')}
                    className={`flex-1 min-w-[100px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === 'budget'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Landmark className="w-4 h-4" />
                    Budget Feasibility
                  </button>
                </div>

                {/* RENDER ACTIVE TAB */}
                <div className="bg-white border border-gray-150 rounded-2xl p-6 md:p-8 shadow-xs">
                  {activeTab === 'meals' && (
                    <MealPlanDisplay mealPlan={cookingPlan.mealPlan} />
                  )}
                  {activeTab === 'grocery' && (
                    <GroceryListDisplay groceryList={cookingPlan.groceryList} />
                  )}
                  {activeTab === 'subs' && (
                    <SubstitutionsDisplay substitutions={cookingPlan.substitutions} />
                  )}
                  {activeTab === 'budget' && (
                    <BudgetCheckDisplay analysis={cookingPlan.budgetAnalysis} />
                  )}
                </div>
              </div>
            ) : (
              /* INPUT AND SETUP VIEW SCREEN */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Visual Intro Hero Card */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-emerald-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[360px]">
                    {/* Background decorations */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-800 rounded-full filter blur-xl opacity-20 transform translate-x-12 -translate-y-12" />
                    
                    <div className="space-y-4 relative">
                      <div className="inline-flex py-1 px-3 bg-emerald-800/60 rounded-full border border-emerald-500/20 text-xs font-bold text-emerald-300">
                        ⭐ Smart Kitchen Assistant
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black tracking-tight leading-tight">
                        Wreck food waste. Eat delicious meals. Keep your budget.
                      </h2>
                      <p className="text-emerald-200 text-xs md:text-sm leading-relaxed font-medium">
                        Fill in your preferences to generate custom recipe guides matched specifically to your target price, culinary tools, and diet goals.
                      </p>
                    </div>

                    <div className="pt-6 border-t border-emerald-900/60 flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                        <Heart className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                        <span>Created for smart kitchens</span>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic interactive facts */}
                  <div className="bg-white border border-gray-150 p-5 rounded-2xl space-y-3 shadow-2xs">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-400">Why structure-planned prep works</h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2 text-xs text-gray-650">
                        <span className="text-emerald-600 font-extrabold">●</span>
                        <span><strong>Zero waste</strong>: We prioritize what you have at home first to offset grocery bills.</span>
                      </div>
                      <div className="flex items-start gap-2 text-xs text-gray-650">
                        <span className="text-emerald-600 font-extrabold">●</span>
                        <span><strong>Allergy safety</strong>: Explicit allergy bounds ensure your recipe instructions contain no unexpected hazards.</span>
                      </div>
                      <div className="flex items-start gap-2 text-xs text-gray-650">
                        <span className="text-emerald-600 font-extrabold">●</span>
                        <span><strong>Equipment matched</strong>: No oven? No problem. Gemini limits tasks based on your tool list constraints.</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preference setup Input Form container panel */}
                <div className="lg:col-span-8">
                  <PreferencesForm onSubmit={handleGeneratePlan} loading={loading} />
                </div>

              </div>
            )}
          </>
        )}
      </main>

      {/* Humble, Professional Footer */}
      <footer className="bg-white border-t border-gray-150 py-6 mt-16 text-center text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p>© 2026 Daily Cooking Plan · Powered reliably by Gemini AI.</p>
          <p>Please review allergy substitutions physically to maintain optimal dietary safety margins.</p>
        </div>
      </footer>
    </div>
  );
}
