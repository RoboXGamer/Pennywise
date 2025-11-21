import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import AddTransactionForm from './components/AddTransactionForm';
import Settings from './components/Settings';
import { Transaction, User, AppSettings, DEFAULT_CATEGORIES, SavingsGoal } from './types';
import { LogOut, LayoutDashboard, List as ListIcon, Settings as SettingsIcon, Eye, EyeOff } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const STORAGE_KEY = 'pennywise_transactions_v1';
const USER_KEY = 'pennywise_user_v1';
const SETTINGS_KEY = 'pennywise_settings_v1';
const CATEGORIES_KEY = 'pennywise_categories_v1';
const GOALS_KEY = 'pennywise_goals_v1';

const DEFAULT_SETTINGS: AppSettings = {
  currency: '$',
  monthlyBudget: 0,
  privacyMode: false,
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'settings'>('dashboard');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [viewDate, setViewDate] = useState<Date>(new Date());

  useEffect(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    const storedTransactions = localStorage.getItem(STORAGE_KEY);
    const storedSettings = localStorage.getItem(SETTINGS_KEY);
    const storedCategories = localStorage.getItem(CATEGORIES_KEY);
    const storedGoals = localStorage.getItem(GOALS_KEY);

    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedTransactions) setTransactions(JSON.parse(storedTransactions));
    if (storedSettings) setSettings(JSON.parse(storedSettings));
    if (storedCategories) setCategories(JSON.parse(storedCategories));
    if (storedGoals) setGoals(JSON.parse(storedGoals));
  }, []);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem(GOALS_KEY, JSON.stringify(goals)); }, [goals]);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  };

  const handleRegister = (newUser: User, newSettings: AppSettings) => {
    setUser(newUser);
    setSettings(newSettings);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    // Settings will be saved by the useEffect hook when state updates
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
    setActiveTab('dashboard');
  };

  // --- Actions ---
  const addTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = { ...newTx, id: crypto.randomUUID() };
    setTransactions((prev) => [transaction, ...prev]);
  };

  const updateTransaction = (updatedTx: Transaction) => {
    setTransactions((prev) => prev.map(t => t.id === updatedTx.id ? updatedTx : t));
    setEditingTransaction(null);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const duplicateTransaction = (tx: Transaction) => {
    const cloned: Transaction = {
      ...tx,
      id: crypto.randomUUID(),
      note: tx.note ? `${tx.note} (Copy)` : '(Copy)',
    };
    setTransactions(prev => [cloned, ...prev]);
  };

  const handleEditClick = (tx: Transaction) => {
    setEditingTransaction(tx);
    // If on mobile, maybe scroll to top or open modal. For now, desktop sidebar handles it.
  };

  const handleAddCategory = (newCat: string) => {
    if (!categories.includes(newCat)) setCategories(prev => [...prev, newCat]);
  };

  const addGoal = (newGoal: Omit<SavingsGoal, 'id' | 'savedAmount'>) => {
    setGoals(prev => [...prev, { ...newGoal, id: crypto.randomUUID(), savedAmount: 0 }]);
  };

  const updateGoal = (updatedGoal: SavingsGoal) => {
    setGoals(prev => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g));
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const togglePrivacyMode = () => {
    setSettings(prev => ({ ...prev, privacyMode: !prev.privacyMode }));
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
           setTransactions(json);
           alert('Data imported successfully!');
        } else {
           alert('Invalid file format. Expected an array of transactions.');
        }
      } catch (error) {
        alert('Error parsing JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    if (window.confirm('Are you sure you want to delete all data? This cannot be undone.')) {
      setTransactions([]);
      setSettings(DEFAULT_SETTINGS);
      setCategories(DEFAULT_CATEGORIES);
      setGoals([]);
      localStorage.clear();
      window.location.reload();
    }
  };

  if (!user) {
    return <Auth onLogin={handleLogin} onRegister={handleRegister} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-10 font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-30 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-9 w-9 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">PennyWise</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={togglePrivacyMode}
              className={`p-2.5 rounded-xl transition-all duration-200 ${settings.privacyMode ? 'text-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'text-gray-500 hover:bg-gray-100'}`}
              title="Toggle Privacy Mode"
            >
              {settings.privacyMode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
            
            <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>
            
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900">{user.username}</p>
                <p className="text-xs text-gray-500">Pro Member</p>
              </div>
              <button
                onClick={handleLogout}
                className="text-gray-400 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <nav className="flex space-x-1 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'transactions', label: 'History', icon: ListIcon },
              { id: 'settings', label: 'Settings', icon: SettingsIcon },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center px-6 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <tab.icon className={`w-4 h-4 mr-2 ${activeTab === tab.id ? 'text-brand-600' : 'text-gray-400'}`} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Content (Dashboard/List/Settings) */}
          <div className={`lg:col-span-${activeTab === 'settings' ? '12' : '8'} w-full`}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'dashboard' && (
                  <Dashboard 
                    transactions={transactions} 
                    currentDate={viewDate}
                    onDateChange={setViewDate}
                    currency={settings.currency}
                    monthlyBudget={settings.monthlyBudget}
                    goals={goals}
                    onAddGoal={addGoal}
                    onUpdateGoal={updateGoal}
                    onDeleteGoal={deleteGoal}
                    privacyMode={settings.privacyMode}
                  />
                )}
                {activeTab === 'transactions' && (
                  <TransactionList 
                    transactions={transactions} 
                    onDelete={deleteTransaction}
                    onEdit={handleEditClick}
                    onDuplicate={duplicateTransaction}
                    categories={categories}
                    currency={settings.currency}
                    privacyMode={settings.privacyMode}
                  />
                )}
                {activeTab === 'settings' && (
                  <Settings 
                    settings={settings}
                    onSave={(newSettings) => {
                      setSettings(newSettings);
                      alert('Settings updated successfully!');
                    }}
                    onResetData={handleResetData}
                    onImportData={handleImportData}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Sidebar (Add Form) */}
          {activeTab !== 'settings' && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-4 w-full sticky top-24"
            >
              <AddTransactionForm 
                onAdd={addTransaction}
                onUpdate={updateTransaction}
                onCancelEdit={() => setEditingTransaction(null)}
                initialData={editingTransaction}
                categories={categories}
                onAddCategory={handleAddCategory}
                currency={settings.currency}
              />
              
              {/* Info Card */}
              <div className="mt-6 bg-gradient-to-br from-brand-500 to-brand-600 rounded-2xl p-5 text-white shadow-lg shadow-brand-500/20">
                 <h4 className="font-bold text-lg mb-2 flex items-center">
                   Pro Tip
                 </h4>
                 <p className="text-brand-50 text-sm leading-relaxed opacity-90">
                   You can use the voice input to say natural phrases like "Starbucks coffee 5 dollars" and AI will categorize it for you automatically.
                 </p>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;