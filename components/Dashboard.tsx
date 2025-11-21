import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Transaction, SavingsGoal } from '../types';
import { TrendingUp, TrendingDown, Wallet, Sparkles, ChevronLeft, ChevronRight, AlertCircle, Target } from 'lucide-react';
import { getFinancialInsights } from '../services/geminiService';
import SavingsGoals from './SavingsGoals';
import { motion } from 'framer-motion';

interface DashboardProps {
  transactions: Transaction[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  currency: string;
  monthlyBudget: number;
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id' | 'savedAmount'>) => void;
  onUpdateGoal: (goal: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  privacyMode: boolean;
}

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const Dashboard: React.FC<DashboardProps> = ({ 
  transactions, 
  currentDate, 
  onDateChange, 
  currency, 
  monthlyBudget,
  goals,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  privacyMode
}) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const monthlyTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear]);

  const { totalIncome, totalExpense, netBalance } = useMemo(() => {
    return monthlyTransactions.reduce(
      (acc, t) => {
        if (t.type === 'INCOME') {
          acc.totalIncome += t.amount;
          acc.netBalance += t.amount;
        } else {
          acc.totalExpense += t.amount;
          acc.netBalance -= t.amount;
        }
        return acc;
      },
      { totalIncome: 0, totalExpense: 0, netBalance: 0 }
    );
  }, [monthlyTransactions]);

  const trendData = useMemo(() => {
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentDate);
      d.setMonth(d.getMonth() - i);
      const monthName = d.toLocaleString('default', { month: 'short' });
      const m = d.getMonth();
      const y = d.getFullYear();
      
      const monthTx = transactions.filter(t => {
         const td = new Date(t.date);
         return td.getMonth() === m && td.getFullYear() === y;
      });
      
      const inc = monthTx.filter(t => t.type === 'INCOME').reduce((sum, t) => sum + t.amount, 0);
      const exp = monthTx.filter(t => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amount, 0);
      
      data.push({ name: monthName, Income: inc, Expense: exp });
    }
    return data;
  }, [transactions, currentDate]);

  const categoryData = useMemo(() => {
    const data: Record<string, number> = {};
    monthlyTransactions
      .filter((t) => t.type === 'EXPENSE')
      .forEach((t) => {
        data[t.category] = (data[t.category] || 0) + t.amount;
      });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [monthlyTransactions]);

  const handleGenerateInsight = async () => {
    setLoadingInsight(true);
    const result = await getFinancialInsights(monthlyTransactions);
    setInsight(result);
    setLoadingInsight(false);
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    onDateChange(newDate);
    setInsight(null); 
  };

  const budgetPercentage = monthlyBudget > 0 ? Math.min((totalExpense / monthlyBudget) * 100, 100) : 0;
  const isOverBudget = totalExpense > monthlyBudget && monthlyBudget > 0;

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Date Navigation */}
      <motion.div variants={itemVariants} className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-500 hover:text-brand-600">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold text-gray-900">
          {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h2>
        <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-500 hover:text-brand-600">
          <ChevronRight className="w-5 h-5" />
        </button>
      </motion.div>

      {/* Summary Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute right-0 top-0 h-24 w-24 bg-blue-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Net Balance</p>
            <p className={`text-3xl font-extrabold mt-2 ${netBalance >= 0 ? 'text-gray-900' : 'text-red-600'} ${privacyMode ? 'blur-md' : ''}`}>
              {currency}{netBalance.toFixed(2)}
            </p>
            <div className="mt-4 flex items-center text-sm text-blue-600 font-medium">
              <Wallet className="w-4 h-4 mr-1" />
              Current Status
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute right-0 top-0 h-24 w-24 bg-green-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Income</p>
            <p className={`text-3xl font-extrabold mt-2 text-green-600 ${privacyMode ? 'blur-md' : ''}`}>
              +{currency}{totalIncome.toFixed(2)}
            </p>
            <div className="mt-4 flex items-center text-sm text-green-700 font-medium">
              <TrendingUp className="w-4 h-4 mr-1" />
              +{(totalIncome > 0) ? '100%' : '0%'} this month
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute right-0 top-0 h-24 w-24 bg-red-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Expenses</p>
            <p className={`text-3xl font-extrabold mt-2 text-red-600 ${privacyMode ? 'blur-md' : ''}`}>
              -{currency}{totalExpense.toFixed(2)}
            </p>
            <div className="mt-4 flex items-center text-sm text-red-700 font-medium">
              <TrendingDown className="w-4 h-4 mr-1" />
              Tracked Activity
            </div>
          </div>
        </div>
      </motion.div>

      {/* Budget Progress */}
      {monthlyBudget > 0 && (
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-end mb-3">
            <div>
              <p className="text-sm font-bold text-gray-900">Monthly Budget</p>
              <p className="text-xs text-gray-500 mt-1">
                <span className={privacyMode ? 'blur-sm' : ''}>{currency}{totalExpense.toFixed(0)}</span> / <span className={privacyMode ? 'blur-sm' : ''}>{currency}{monthlyBudget.toFixed(0)}</span>
              </p>
            </div>
            {isOverBudget ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                <AlertCircle className="w-3 h-3 mr-1" /> Over Budget
              </span>
            ) : (
               <span className="text-xs font-medium text-gray-500">{Math.round(budgetPercentage)}% Used</span>
            )}
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${budgetPercentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-3 rounded-full ${
                isOverBudget ? 'bg-red-500' : budgetPercentage > 80 ? 'bg-yellow-500' : 'bg-brand-500'
              }`}
            />
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Financial Trend Chart */}
         <motion.div variants={itemVariants} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Financial Trends</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => privacyMode ? '***' : `${value}`} tick={{fontSize: 12, fill: '#9ca3af'}} />
                <Tooltip 
                  formatter={(value: number) => privacyMode ? '***' : `${currency}${value}`}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Area type="monotone" dataKey="Income" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorInc)" />
                <Area type="monotone" dataKey="Expense" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Spending Pie Chart */}
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Where your money goes</h3>
          {categoryData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => privacyMode ? '***' : `${currency}${value.toFixed(2)}`} />
                  <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px' }}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400 text-sm bg-gray-50 rounded-xl border border-dashed border-gray-200 mt-4">
              <Wallet className="w-8 h-8 mb-2 opacity-50" />
              No expenses yet
            </div>
          )}
        </motion.div>

        {/* Right Column: Goals & AI */}
        <motion.div variants={itemVariants} className="space-y-6">
           {/* Savings Goals */}
           <SavingsGoals 
             goals={goals} 
             onAddGoal={onAddGoal} 
             onUpdateGoal={onUpdateGoal} 
             onDeleteGoal={onDeleteGoal} 
             currency={currency}
             privacyMode={privacyMode}
           />

           {/* AI Insights */}
           <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 rounded-2xl shadow-lg shadow-indigo-500/20 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="flex items-center space-x-2 mb-4">
                <Sparkles className="w-5 h-5 text-yellow-300" />
                <h3 className="text-lg font-bold">AI Financial Coach</h3>
              </div>
              
              {!insight ? (
                <div className="text-center py-4">
                  <p className="text-sm text-indigo-100 mb-4 leading-relaxed">
                    Analyze your spending patterns to find ways to save more effectively.
                  </p>
                  <button
                    onClick={handleGenerateInsight}
                    disabled={loadingInsight}
                    className="w-full py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-sm font-semibold hover:bg-white/20 transition-colors disabled:opacity-50"
                  >
                    {loadingInsight ? 'Analyzing...' : 'Get Insights'}
                  </button>
                </div>
              ) : (
                 <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                   <div className="text-sm text-indigo-50 whitespace-pre-line leading-relaxed mb-4">
                     {insight}
                   </div>
                   <button
                      onClick={() => setInsight(null)}
                      className="text-xs text-indigo-200 hover:text-white underline decoration-indigo-400/50 hover:decoration-white"
                   >
                     Clear Analysis
                   </button>
                 </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;