import { BudgetAnalysis } from '../types';
import { Landmark, TrendingDown, Check, AlertTriangle, ShieldCheck } from 'lucide-react';

interface BudgetCheckProps {
  analysis: BudgetAnalysis;
}

export default function BudgetCheckDisplay({ analysis }: BudgetCheckProps) {
  const { isFeasible, totalEstimatedCost, userBudget, difference, savingsTips, evaluationText } = analysis;

  const percentage = userBudget > 0 ? (totalEstimatedCost / userBudget) * 100 : 0;
  const overshoot = difference > 0;

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-3">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <Landmark className="w-5 h-5 text-emerald-600" />
          Budget Feasibility Dashboard
        </h2>
        <p className="text-sm text-gray-500">Analysis of daily grocery plan cost compared against your preferred settings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Metric panel 1: Actual Cost */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold uppercase block">Actual List Cost</span>
            <span id="actual-list-cost" className="text-2xl font-black text-gray-800">${totalEstimatedCost.toFixed(2)}</span>
            <span className="text-[10px] text-gray-400 block">Required for unchecked items</span>
          </div>
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            $
          </div>
        </div>

        {/* Metric panel 2: Budget Goal */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold uppercase block">Your Target Budget</span>
            <span id="budget-goal" className="text-2xl font-black text-gray-800">${userBudget.toFixed(2)}</span>
            <span className="text-[10px] text-gray-400 block">Daily spend limit</span>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
            🎯
          </div>
        </div>

        {/* Metric panel 3: Feasibility Status badge */}
        <div className={`rounded-2xl p-5 border flex items-center justify-between ${
          !overshoot 
            ? 'bg-emerald-50/20 border-emerald-100 text-emerald-900' 
            : 'bg-rose-50/20 border-rose-100 text-rose-900'
        }`}>
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase block opacity-65">Feasibility Status</span>
            <span id="budget-status" className="text-xl font-extrabold block">
              {!overshoot ? 'Within Budget!' : 'Exceeds target'}
            </span>
            <span className="text-[10px] font-medium block">
              {!overshoot 
                ? `Saved $${Math.abs(difference).toFixed(2)} vs target!` 
                : `Overage of $${difference.toFixed(2)}`
              }
            </span>
          </div>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            !overshoot ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
          }`}>
            {!overshoot ? <Check className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
          </div>
        </div>
      </div>

      {/* Progress slider bar comparison */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-gray-600">
          <span>Target Budget Utilization</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
            percentage <= 100 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}>
            {percentage.toFixed(0)}%
          </span>
        </div>
        <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden relative border border-gray-100">
          <div
            className={`h-full transition-all duration-300 ${percentage <= 100 ? 'bg-emerald-500' : 'bg-rose-500'}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 leading-relaxed pt-1 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          <span>{evaluationText}</span>
        </p>
      </div>

      {/* Savings tips */}
      <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-4">
        <h3 className="text-xs font-extrabold uppercase tracking-widest text-gray-400 flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-emerald-600" />
          Plan-Specific Money Saving Tactics
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {savingsTips.map((tip, index) => (
            <li key={index} className="text-xs text-gray-700 bg-white border border-gray-100 p-3 rounded-xl flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold font-mono text-[10px] flex-shrink-0">
                {index + 1}
              </span>
              <span className="leading-relaxed font-semibold">{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
