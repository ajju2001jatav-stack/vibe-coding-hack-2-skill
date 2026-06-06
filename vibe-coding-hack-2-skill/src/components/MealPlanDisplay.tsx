import { useState, useEffect, useRef } from 'react';
import { Meal } from '../types';
import { Clock, Flame, DollarSign, ChevronDown, ChevronUp, CheckCircle, FlameKindling, Timer, Play, Pause, RotateCcw } from 'lucide-react';

interface MealPlanDisplayProps {
  mealPlan: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snacks: Meal | null;
  };
}

export default function MealPlanDisplay({ mealPlan }: MealPlanDisplayProps) {
  const [expandedMeal, setExpandedMeal] = useState<string | null>('breakfast');
  // Store completed steps for each meal: { 'breakfast-0': true, 'breakfast-1': false }
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  // Timer states
  const [timerDuration, setTimerDuration] = useState<number>(300); // 5 mins in seconds default
  const [timeLeft, setTimeLeft] = useState<number>(300);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const meals = [
    { id: 'breakfast', label: 'Breakfast 🍳', data: mealPlan.breakfast },
    { id: 'lunch', label: 'Lunch 🥗', data: mealPlan.lunch },
    { id: 'dinner', label: 'Dinner 🍲', data: mealPlan.dinner },
    { id: 'snacks', label: 'Snacks 🍎', data: mealPlan.snacks },
  ].filter(item => item.data !== null) as { id: string; label: string; data: Meal }[];

  const toggleExpand = (mealId: string) => {
    setExpandedMeal(expandedMeal === mealId ? null : mealId);
  };

  const handleToggleStep = (mealId: string, index: number) => {
    const stepKey = `${mealId}-${index}`;
    setCompletedSteps(prev => ({
      ...prev,
      [stepKey]: !prev[stepKey],
    }));
  };

  // Kitchen custom Timer logic
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setTimerRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            // Trigger browser non-invasive check alert
            try {
              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
              const osc = audioCtx.createOscillator();
              osc.type = 'sine';
              osc.frequency.value = 880; // A5 pitch
              osc.connect(audioCtx.destination);
              osc.start();
              setTimeout(() => osc.stop(), 500);
            } catch (err) {
              console.log("Audio alert blocked by strict browser interaction policy");
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const selectTimerPreset = (minutes: number) => {
    setTimerDuration(minutes * 60);
    setTimeLeft(minutes * 60);
    setTimerRunning(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FlameKindling className="w-5 h-5 text-amber-500" />
            Daily Meal Schedule
          </h2>
          <p className="text-sm text-gray-500">Tap a meal card to view recipes, ingredients, and step-by-step cooking steps.</p>
        </div>

        {/* Dynamic Kitchen Timer overlay device header */}
        <div className="bg-slate-900 text-white rounded-xl py-2.5 px-4 flex items-center gap-3.5 shadow-md flex-shrink-0">
          <div className="flex items-center gap-2">
            <Timer className={`w-4.5 h-4.5 ${timerRunning ? 'text-emerald-400 animate-spin' : 'text-amber-400'}`} />
            <div>
              <span className="text-[9px] uppercase tracking-wider block text-gray-400 font-bold">Kitchen Timer</span>
              <span className="text-sm font-black font-mono">{formatTime(timeLeft)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setTimerRunning(!timerRunning)}
              className={`p-1.5 rounded-md transition text-xs ${
                timerRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
              } text-white cursor-pointer`}
              title={timerRunning ? "Pause" : "Start"}
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => {
                setTimerRunning(false);
                setTimeLeft(timerDuration);
              }}
              className="p-1.5 bg-gray-850 hover:bg-gray-800 rounded-md text-xs text-gray-300 transition cursor-pointer"
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick presets */}
          <div className="hidden sm:flex items-center gap-1 border-l border-gray-800 pl-3">
            {[1, 3, 5, 10].map(p => (
              <button
                key={p}
                onClick={() => selectTimerPreset(p)}
                className={`px-1.5 py-1 text-[9px] font-bold rounded hover:bg-gray-800 transition cursor-pointer ${
                  timerDuration === p * 60 ? 'bg-gray-800 text-amber-400' : 'text-gray-400'
                }`}
              >
                {p}m
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Preset small timer bar for ultra small mobile screens */}
      <div className="sm:hidden flex items-center justify-between bg-gray-100 p-2 rounded-lg text-xs font-semibold gap-2">
        <span className="text-gray-500 text-[10px]">Quick Presets:</span>
        <div className="flex gap-1.5">
          {[1, 3, 5, 10].map(p => (
            <button
              key={p}
              onClick={() => selectTimerPreset(p)}
              className="px-2 py-1 bg-white border border-gray-250 rounded text-[10px] hover:bg-gray-55 cursor-pointer text-gray-700"
            >
              {p} Mins
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {meals.map((meal) => {
          const isExpanded = expandedMeal === meal.id;
          const totalSteps = meal.data.instructions.length;
          const completedCount = meal.data.instructions.filter((_, idx) => completedSteps[`${meal.id}-${idx}`]).length;
          const pctComplete = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

          return (
            <div
              key={meal.id}
              className={`border rounded-2xl overflow-hidden transition-all duration-200 ${
                isExpanded ? 'border-emerald-500 bg-emerald-50/5' : 'border-gray-100 bg-white hover:border-gray-200 shadow-xs'
              }`}
            >
              {/* Header Toggle bar */}
              <button
                type="button"
                id={`meal-header-${meal.id}`}
                onClick={() => toggleExpand(meal.id)}
                className="w-full text-left p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer focus:outline-none"
              >
                <div className="space-y-1.5">
                  <span className="text-xs font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
                    {meal.label}
                  </span>
                  <h3 className="text-lg font-bold text-gray-800">{meal.data.name}</h3>
                </div>

                <div className="flex items-center gap-4 flex-wrap self-end sm:self-auto text-xs text-gray-600 font-medium">
                  {/* Preparation Duration */}
                  <div className="flex items-center gap-1.5 py-1 px-2.5 bg-gray-50 rounded-lg border border-gray-100">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    <span>{meal.data.prepTimeMinutes} mins</span>
                  </div>

                  {/* Estimated Calories */}
                  <div className="flex items-center gap-1.5 py-1 px-2.5 bg-gray-50 rounded-lg border border-gray-100">
                    <Flame className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                    <span>{meal.data.calories} kcal</span>
                  </div>

                  {/* Estimated Cost */}
                  <div className="flex items-center gap-1 py-1 px-2.5 bg-gray-50 rounded-lg border border-gray-100">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                    <span>${meal.data.estimatedCost === 0 ? '0 (At Home)' : meal.data.estimatedCost.toFixed(2)}</span>
                  </div>

                  {/* Expanded Dropdown Icon */}
                  <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 ml-2">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </button>

              {/* Expandable Recipe instruction section */}
              {isExpanded && (
                <div className="px-5 pb-6 pt-2 border-t border-dashed border-gray-100 bg-white">
                  {/* Progress Indicator */}
                  {totalSteps > 0 && (
                    <div className="mb-4 bg-gray-50 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border border-gray-100">
                      <div className="text-xs font-medium text-gray-600 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                        <span>Interactive cooking checklist: {completedCount} of {totalSteps} tasks done</span>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-1/3">
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-600 h-full transition-all duration-300"
                            style={{ width: `${pctComplete}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-700 min-w-[32px]">{pctComplete}%</span>
                      </div>
                    </div>
                  )}

                  {/* Step list description */}
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Step-By-Step Cooking Guide</h4>
                    <ol className="divide-y divide-gray-100">
                      {meal.data.instructions.map((step, index) => {
                        const isDone = completedSteps[`${meal.id}-${index}`];
                        return (
                          <li
                            key={index}
                            id={`meal-step-${meal.id}-${index}`}
                            onClick={() => handleToggleStep(meal.id, index)}
                            className={`py-3.5 flex gap-3 text-sm cursor-pointer select-none transition ${
                              isDone ? 'text-gray-400 line-through text-slate-400 bg-slate-50/20' : 'text-gray-700 hover:bg-gray-50/50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={!!isDone}
                              onChange={() => {}} // handled by outer click
                              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-0.5 cursor-pointer flex-shrink-0"
                            />
                            <div className="space-y-0.5 flex-1">
                              <span className="font-bold text-emerald-600 mr-2">Step {index + 1}</span>
                              <span>{step}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
