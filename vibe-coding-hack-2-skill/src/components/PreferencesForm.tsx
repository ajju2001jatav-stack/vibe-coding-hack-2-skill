import React, { useState } from 'react';
import { UserPreferences } from '../types';
import { 
  Users, DollarSign, Clock, Award, Target, Apple, 
  Utensils, Sparkles, ChefHat, HeartHandshake, EyeOff
} from 'lucide-react';

const DIETARY_OPTIONS = [
  { value: 'None', label: 'Balanced (No limit)' },
  { value: 'Vegetarian', label: 'Vegetarian' },
  { value: 'Vegan', label: 'Vegan' },
  { value: 'Keto', label: 'Keto' },
  { value: 'High-Protein', label: 'High-Protein' },
  { value: 'Paleo', label: 'Paleo' },
  { value: 'Mediterranean', label: 'Mediterranean' },
  { value: 'Gluten-Free', label: 'Gluten-Free' },
];

const GOAL_OPTIONS = [
  { value: 'Healthy Eating', label: 'Healthy Eating', desc: 'Balanced nutritious meals' },
  { value: 'Weight Loss', label: 'Weight Loss', desc: 'Calorie-controlled planner' },
  { value: 'Muscle Gain', label: 'Muscle Gain', desc: 'Protein-focused fuel' },
  { value: 'Family Meals', label: 'Family Meals', desc: 'Sized and pleasing for groups' },
  { value: 'Budget-Friendly', label: 'Budget-Friendly', desc: 'Maximized savings focus' },
];

const CUISINES = [
  'Italian', 'Mexican', 'Asian', 'Indian', 'American', 'Mediterranean', 'Middle Eastern', 'French', 'Tex-Mex'
];

const EQUIPMENT = [
  'Stove', 'Oven', 'Microwave', 'Air Fryer', 'Blender', 'Slow Cooker', 'Toaster'
];

interface PreferencesFormProps {
  onSubmit: (preferences: UserPreferences) => void;
  loading: boolean;
}

export default function PreferencesForm({ onSubmit, loading }: PreferencesFormProps) {
  const [peopleCount, setPeopleCount] = useState<number>(2);
  const [dietaryPreference, setDietaryPreference] = useState<string>('None');
  const [allergies, setAllergies] = useState<string>('');
  const [availableIngredients, setAvailableIngredients] = useState<string>('');
  const [dailyBudget, setDailyBudget] = useState<number>(30);
  const [cookingSkill, setCookingSkill] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [availableTimeMinutes, setAvailableTimeMinutes] = useState<number>(30);
  const [preferredCuisines, setPreferredCuisines] = useState<string[]>([]);
  const [kitchenEquipment, setKitchenEquipment] = useState<string[]>(['Stove', 'Microwave']);
  const [goal, setGoal] = useState<'Weight Loss' | 'Muscle Gain' | 'Healthy Eating' | 'Family Meals' | 'Budget-Friendly'>('Healthy Eating');

  const handleCuisineToggle = (cuisine: string) => {
    setPreferredCuisines(prev => 
      prev.includes(cuisine) ? prev.filter(c => c !== cuisine) : [...prev, cuisine]
    );
  };

  const handleEquipmentToggle = (item: string) => {
    setKitchenEquipment(prev => 
      prev.includes(item) ? prev.filter(e => e !== item) : [...prev, item]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      peopleCount,
      dietaryPreference,
      allergies,
      availableIngredients,
      dailyBudget,
      cookingSkill,
      availableTimeMinutes,
      preferredCuisines,
      kitchenEquipment,
      goal
    });
  };

  return (
    <form id="preferences-form" onSubmit={handleFormSubmit} className="space-y-8 bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
      <div className="border-b border-gray-100 pb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <ChefHat className="w-5 h-5 text-emerald-600" />
          Plan Customization Panel
        </h2>
        <p className="text-sm text-gray-500 mt-1">Configure your cooking settings to generate your tailored 1-day menu.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Number of People */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-gray-400" />
            Number of people to cook for
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="btn-people-dec"
              onClick={() => setPeopleCount(Math.max(1, peopleCount - 1))}
              className="w-10 h-10 border border-gray-200 rounded-lg flex items-center justify-center text-lg font-semibold hover:bg-gray-50 transition active:scale-95"
            >
              -
            </button>
            <span id="people-count" className="w-12 text-center text-lg font-bold text-gray-800">{peopleCount}</span>
            <button
              type="button"
              id="btn-people-inc"
              onClick={() => setPeopleCount(peopleCount + 1)}
              className="w-10 h-10 border border-gray-200 rounded-lg flex items-center justify-center text-lg font-semibold hover:bg-gray-50 transition active:scale-95"
            >
              +
            </button>
            <span className="text-xs text-gray-400 font-normal">{(peopleCount === 1) ? 'Person' : 'People'}</span>
          </div>
        </div>

        {/* Daily Food Budget */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5" htmlFor="input-budget">
            <DollarSign className="w-4 h-4 text-gray-400" />
            Target grocery budget for additional items ($ USD)
          </label>
          <div className="relative rounded-lg shadow-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              name="dailyBudget"
              id="input-budget"
              min="5"
              max="500"
              value={dailyBudget}
              onChange={(e) => setDailyBudget(Number(e.target.value))}
              className="block w-full pl-7 pr-3 py-2 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              required
            />
          </div>
          <span className="text-xs text-gray-400 block">Typical is $15 - $40 daily for {peopleCount} {(peopleCount === 1) ? 'person' : 'people'}.</span>
        </div>
      </div>

      {/* Dietary Preferences Grid */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
          <Apple className="w-4 h-4 text-gray-400" />
          Dietary Preference
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DIETARY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              id={`dietary-btn-${opt.value.toLowerCase()}`}
              onClick={() => setDietaryPreference(opt.value)}
              className={`p-2.5 text-xs rounded-xl border text-center font-medium transition cursor-pointer ${
                dietaryPreference === opt.value
                  ? 'border-emerald-600 bg-emerald-50/50 text-emerald-700'
                  : 'border-gray-100 hover:border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Allergies & Restrictions */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5" htmlFor="input-allergies">
          <EyeOff className="w-4 h-4 text-rose-500" />
          Food Allergies or Restrictions
        </label>
        <input
          type="text"
          id="input-allergies"
          value={allergies}
          onChange={(e) => setAllergies(e.target.value)}
          placeholder="e.g., Peanuts, shellfish, dairy-free, no cilantro"
          className="w-full px-4 py-2 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        />
        <p className="text-xs text-gray-400">GenAI will bypass these ingredients entirely when picking recipes.</p>
      </div>

      {/* Goals selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
          <Target className="w-4 h-4 text-gray-400" />
          Primary Cooking Goal
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {GOAL_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              id={`goal-btn-${opt.value.toLowerCase().replace(' ', '-')}`}
              onClick={() => setGoal(opt.value as any)}
              className={`p-3 rounded-xl border text-left transition flex flex-col justify-between h-24 ${
                goal === opt.value
                  ? 'border-emerald-600 bg-emerald-50/20 text-emerald-900 ring-1 ring-emerald-500'
                  : 'border-gray-100 hover:border-gray-200 bg-gray-50/30 text-gray-700'
              }`}
            >
              <span className="text-xs font-semibold block">{opt.label}</span>
              <span className="text-[10px] text-gray-500 font-normal leading-tight">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Prep Time slider */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-gray-400" />
              Max Cooking Time per Meal
            </span>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{availableTimeMinutes} min</span>
          </label>
          <input
            type="range"
            min="10"
            max="120"
            step="5"
            value={availableTimeMinutes}
            onChange={(e) => setAvailableTimeMinutes(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>10 min (Quick)</span>
            <span>45 min (Standard)</span>
            <span>120 min (Extended)</span>
          </div>
        </div>

        {/* Skill level */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-gray-400" />
            Your Cooking Skill level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
              <button
                key={level}
                type="button"
                id={`skill-btn-${level.toLowerCase()}`}
                onClick={() => setCookingSkill(level)}
                className={`py-2 text-xs rounded-lg border font-medium text-center transition cursor-pointer ${
                  cookingSkill === level
                    ? 'border-emerald-600 bg-emerald-50/40 text-emerald-700'
                    : 'border-gray-100 hover:border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Available Ingredients at Home */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5" htmlFor="input-ingredients">
          <Utensils className="w-4 h-4 text-gray-400" />
          Ingredients already at home (we'll prioritize using these)
        </label>
        <textarea
          id="input-ingredients"
          value={availableIngredients}
          onChange={(e) => setAvailableIngredients(e.target.value)}
          placeholder="e.g., olive oil, salt, black pepper, eggs, 2 tomatoes, bag of rice, garlic, onions"
          rows={2}
          className="w-full px-4 py-2 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        />
        <p className="text-[11px] text-gray-400">Marking items you already have automatically offsets shopping list costs to $0!</p>
      </div>

      {/* Preferred Cuisines */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-gray-400" />
          Preferred Cuisines (Optional overlay)
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CUISINES.map((cuisine) => {
            const selected = preferredCuisines.includes(cuisine);
            return (
              <button
                key={cuisine}
                type="button"
                id={`cuisine-btn-${cuisine.toLowerCase()}`}
                onClick={() => handleCuisineToggle(cuisine)}
                className={`px-3 py-1.5 text-xs rounded-full border transition cursor-pointer font-medium ${
                  selected
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {cuisine}
              </button>
            );
          })}
        </div>
      </div>

      {/* Available Kitchen Equipment */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
          <Utensils className="w-4 h-4 text-gray-400" />
          Kitchen Equipment Available
        </label>
        <div className="flex flex-wrap gap-2">
          {EQUIPMENT.map((item) => {
            const selected = kitchenEquipment.includes(item);
            return (
              <button
                key={item}
                type="button"
                id={`equipment-btn-${item.toLowerCase().replace(' ', '-')}`}
                onClick={() => handleEquipmentToggle(item)}
                className={`px-3 py-1.5 rounded-lg border text-xs transition font-semibold cursor-pointer flex items-center gap-1 ${
                  selected
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-gray-100 text-gray-500 hover:bg-gray-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  readOnly
                  className="rounded text-emerald-600 focus:ring-emerald-500 pointer-events-none"
                />
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submission Button */}
      <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
        <span className="text-[11px] text-gray-400 flex items-center gap-1">
          <HeartHandshake className="w-3.5 h-3.5 text-emerald-500" />
          AI matches recipes to your tools and goals
        </span>
        <button
          type="submit"
          id="btn-submit"
          disabled={loading}
          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-emerald-200/50 hover:shadow-lg hover:shadow-emerald-300/50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Assembling Cooking Plan...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Daily plan
            </>
          )}
        </button>
      </div>
    </form>
  );
}
