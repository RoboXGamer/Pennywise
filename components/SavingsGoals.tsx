import React, { useState } from 'react';
import { SavingsGoal } from '../types';
import { Target, Plus, Trash2, Trophy, X } from 'lucide-react';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id' | 'savedAmount'>) => void;
  onUpdateGoal: (goal: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  currency: string;
  privacyMode: boolean;
}

const COLORS = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'];

const SavingsGoals: React.FC<SavingsGoalsProps> = ({ 
  goals, 
  onAddGoal, 
  onUpdateGoal, 
  onDeleteGoal,
  currency,
  privacyMode
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGoalName && newGoalTarget) {
      onAddGoal({
        name: newGoalName,
        targetAmount: parseFloat(newGoalTarget),
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
      setNewGoalName('');
      setNewGoalTarget('');
      setIsAdding(false);
    }
  };

  const handleAddFunds = (goal: SavingsGoal) => {
    const amount = prompt(`Add funds to ${goal.name}:`);
    if (amount) {
      const val = parseFloat(amount);
      if (!isNaN(val)) {
        onUpdateGoal({ ...goal, savedAmount: goal.savedAmount + val });
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-2">
          <Target className="w-5 h-5 text-brand-600" />
          <h3 className="text-lg font-bold text-gray-900">Savings Goals</h3>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="p-2 hover:bg-gray-100 rounded-xl text-gray-500 hover:text-brand-600 transition-colors"
        >
          {isAdding ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <input
              type="text"
              placeholder="Goal Name (e.g. New Car)"
              value={newGoalName}
              onChange={(e) => setNewGoalName(e.target.value)}
              className="rounded-lg border-gray-200 border p-2.5 text-sm focus:ring-2 focus:ring-brand-500 bg-white"
              required
            />
            <input
              type="number"
              placeholder={`Target (${currency})`}
              value={newGoalTarget}
              onChange={(e) => setNewGoalTarget(e.target.value)}
              className="rounded-lg border-gray-200 border p-2.5 text-sm focus:ring-2 focus:ring-brand-500 bg-white"
              required
              min="1"
            />
          </div>
          <button type="submit" className="w-full bg-brand-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-brand-700 transition-colors shadow-sm">
            Create Goal
          </button>
        </form>
      )}

      <div className="space-y-5">
        {goals.length === 0 && !isAdding && (
          <div className="text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
             <Target className="w-8 h-8 text-gray-300 mx-auto mb-2" />
             <p className="text-gray-400 text-sm font-medium">No goals set yet.</p>
          </div>
        )}
        {goals.map(goal => {
          const progress = Math.min((goal.savedAmount / goal.targetAmount) * 100, 100);
          return (
            <div key={goal.id} className="relative group">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold text-gray-700">{goal.name}</span>
                <div className="flex items-center space-x-3">
                   <span className={`text-xs font-bold text-gray-500 ${privacyMode ? 'blur-sm' : ''}`}>
                     {currency}{goal.savedAmount.toFixed(0)} / {currency}{goal.targetAmount.toFixed(0)}
                   </span>
                   <button 
                     onClick={() => onDeleteGoal(goal.id)} 
                     className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                   >
                     <Trash2 className="w-3.5 h-3.5" />
                   </button>
                </div>
              </div>
              <div 
                className="w-full bg-gray-100 rounded-full h-4 overflow-hidden cursor-pointer relative"
                onClick={() => handleAddFunds(goal)}
                title="Click to add funds"
              >
                 <div 
                   className={`h-4 ${goal.color} transition-all duration-700 ease-out relative`} 
                   style={{ width: `${progress}%` }} 
                 >
                   <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                 </div>
                 <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/5 backdrop-blur-[1px]">
                    <Plus className="w-3 h-3 text-white drop-shadow-md" />
                 </div>
              </div>
              {progress >= 100 && (
                <div className="absolute -right-2 -top-2 bg-yellow-100 text-yellow-600 p-1.5 rounded-full shadow-sm animate-bounce border border-yellow-200 z-10">
                  <Trophy className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SavingsGoals;