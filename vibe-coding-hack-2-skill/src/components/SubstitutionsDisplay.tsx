import { Substitution } from '../types';
import { ArrowLeftRight, HelpCircle, AlertCircle } from 'lucide-react';

interface SubstitutionsDisplayProps {
  substitutions: Substitution[];
}

export default function SubstitutionsDisplay({ substitutions }: SubstitutionsDisplayProps) {
  if (!substitutions || substitutions.length === 0) {
    return (
      <div className="bg-gray-50 text-gray-500 border border-gray-100 p-6 rounded-xl text-center text-sm">
        No active ingredient substitutions required for this plan.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-3">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <ArrowLeftRight className="w-5 h-5 text-amber-500" />
          Smart Ingredient Substitutions
        </h2>
        <p className="text-sm text-gray-500">Need swaps for allergies, missing ingredients, or budget adjustments? Try these options.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {substitutions.map((sub, index) => (
          <div key={index} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              {/* Substitution Swapping visual */}
              <div className="flex items-center gap-3 bg-gray-50 px-3 py-2.5 rounded-xl border border-gray-100">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Original</span>
                  <p className="text-xs font-semibold text-rose-700 line-through truncate max-w-[90px] md:max-w-xs">{sub.originalIngredient}</p>
                </div>

                <div className="h-8 w-8 rounded-full bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center font-bold flex-shrink-0 animate-pulse">
                  ➜
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Alternative</span>
                  <p className="text-xs font-bold text-emerald-800 truncate max-w-[90px] md:max-w-xs">{sub.suggestedAlternative}</p>
                </div>
              </div>

              {/* Subst reason text */}
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Context / Reason</span>
                <p className="text-xs text-gray-600 font-medium leading-relaxed bg-amber-50/30 p-2.5 rounded-lg border border-amber-50/50">
                  {sub.reason}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 mt-2 border-t border-gray-50 pt-3">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Perfect for allergen & vegan checks</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
