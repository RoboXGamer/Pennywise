import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { 
  Coffee, Home, Zap, ShoppingBag, Heart, Briefcase, Car, DollarSign, Music, 
  HelpCircle, Search, Download, Edit2, Copy, Trash2, Filter, Calendar as CalendarIcon, List as ListIcon
} from 'lucide-react';
import { motion } from 'framer-motion';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onDuplicate: (transaction: Transaction) => void;
  categories: string[];
  currency: string;
  privacyMode: boolean;
}

const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case 'food': return <Coffee className="w-5 h-5" />;
    case 'housing': return <Home className="w-5 h-5" />;
    case 'utilities': return <Zap className="w-5 h-5" />;
    case 'shopping': return <ShoppingBag className="w-5 h-5" />;
    case 'health': return <Heart className="w-5 h-5" />;
    case 'salary': return <Briefcase className="w-5 h-5" />;
    case 'transport': return <Car className="w-5 h-5" />;
    case 'entertainment': return <Music className="w-5 h-5" />;
    case 'freelance': return <DollarSign className="w-5 h-5" />;
    case 'gift': return <DollarSign className="w-5 h-5" />;
    default: return <HelpCircle className="w-5 h-5" />;
  }
};

const TransactionList: React.FC<TransactionListProps> = ({ 
  transactions, 
  onDelete, 
  onEdit, 
  onDuplicate,
  categories,
  currency,
  privacyMode
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterType, setFilterType] = useState<string>('All');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => {
        const matchesSearch = (t.note?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                              t.amount.toString().includes(searchTerm) ||
                              (t.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ?? false);
        const matchesCategory = filterCategory === 'All' || t.category === filterCategory;
        const matchesType = filterType === 'All' || t.type === filterType;
        
        const txDate = new Date(t.date);
        const matchesStart = !startDate || txDate >= new Date(startDate);
        const matchesEnd = !endDate || txDate <= new Date(endDate);
        
        return matchesSearch && matchesCategory && matchesType && matchesStart && matchesEnd;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchTerm, filterCategory, filterType, startDate, endDate]);

  const handleExportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Note', 'Tags'];
    const csvContent = [
      headers.join(','),
      ...filteredTransactions.map(t => 
        [t.date, t.type, t.category, t.amount, `"${t.note || ''}"`, `"${t.tags?.join(';') || ''}"`].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'pennywise_transactions.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calendar Logic
  const calendarDays = useMemo(() => {
    if (viewMode !== 'calendar') return [];
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];
    
    for (let i = 0; i < firstDay.getDay(); i++) days.push(null);
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayTx = transactions.filter(t => t.date === dateStr);
      days.push({ date: i, transactions: dayTx });
    }
    return days;
  }, [viewMode, transactions]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-3">
             <h3 className="text-lg font-bold text-gray-900">History</h3>
             <div className="flex bg-gray-100 rounded-lg p-1">
               <button 
                 onClick={() => setViewMode('list')}
                 className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 <ListIcon className="w-4 h-4" />
               </button>
               <button 
                 onClick={() => setViewMode('calendar')}
                 className={`p-1.5 rounded-md transition-all ${viewMode === 'calendar' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 <CalendarIcon className="w-4 h-4" />
               </button>
             </div>
          </div>
          <button 
            onClick={handleExportCSV}
            className="flex items-center text-xs font-semibold text-brand-600 bg-brand-50 px-3 py-1.5 rounded-lg hover:bg-brand-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export CSV
          </button>
        </div>
        
        {/* Advanced Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 text-sm border-gray-200 rounded-xl border p-2.5 focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-gray-50/50 focus:bg-white transition-all"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="block w-full text-sm border-gray-200 rounded-xl border p-2.5 focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-white"
          >
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="block w-full text-sm border-gray-200 rounded-xl border p-2.5 focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-white"
          >
            <option value="All">All Types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
          <div className="flex space-x-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="block w-full text-xs border-gray-200 rounded-xl border p-2.5 text-gray-500 focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="block w-full text-xs border-gray-200 rounded-xl border p-2.5 text-gray-500 focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {viewMode === 'calendar' ? (
         <div className="p-6">
           <h4 className="text-center font-bold text-gray-700 mb-6 text-lg">
             {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
           </h4>
           <div className="grid grid-cols-7 gap-2 text-center mb-3">
             {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
               <div key={d} className="text-xs font-bold text-gray-400 uppercase tracking-wider">{d}</div>
             ))}
           </div>
           <div className="grid grid-cols-7 gap-2">
             {calendarDays.map((day, idx) => (
               <div key={idx} className={`min-h-[6rem] border border-gray-100 rounded-xl p-1.5 overflow-y-auto transition-colors ${day ? 'bg-white hover:border-brand-200' : 'bg-gray-50/50'}`}>
                 {day && (
                   <>
                     <span className="text-xs font-semibold text-gray-400 block mb-1.5">{day.date}</span>
                     <div className="space-y-1">
                       {day.transactions.map(t => (
                         <div key={t.id} className={`text-[10px] px-1.5 py-0.5 rounded-md truncate font-medium ${t.type === 'INCOME' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                           {t.type === 'INCOME' ? '+' : '-'}{currency}{t.amount}
                         </div>
                       ))}
                     </div>
                   </>
                 )}
               </div>
             ))}
           </div>
         </div>
      ) : (
        filteredTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium">No transactions found matching your criteria.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {filteredTransactions.map((transaction, index) => (
              <motion.li 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                key={transaction.id} 
                className="p-5 hover:bg-gray-50/80 transition-colors flex items-center justify-between group"
              >
                <div className="flex items-center space-x-5">
                  <div className={`p-3 rounded-2xl ${
                    transaction.type === 'INCOME' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {getCategoryIcon(transaction.category)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-bold text-gray-900">{transaction.category}</p>
                      {transaction.tags?.map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-medium rounded-full">#{tag}</span>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 flex items-center">
                      {transaction.date}
                      {transaction.note && <span className="mx-1.5 text-gray-300">•</span>}
                      {transaction.note}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <span className={`font-bold text-base ${
                    transaction.type === 'INCOME' ? 'text-green-600' : 'text-gray-900'
                  } ${privacyMode ? 'blur-md' : ''}`}>
                    {transaction.type === 'INCOME' ? '+' : '-'}{currency}{transaction.amount.toFixed(2)}
                  </span>
                  
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0 duration-200">
                    <button
                      onClick={() => onEdit(transaction)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDuplicate(transaction)}
                      className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(transaction.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>
        )
      )}
    </div>
  );
};

export default TransactionList;