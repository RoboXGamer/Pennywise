import React, { useState } from 'react';
import { User, AppSettings } from '../types';
import { Lock, User as UserIcon, ArrowRight, Check, Wallet, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuthProps {
  onLogin: (user: User) => void;
  onRegister: (user: User, settings: AppSettings) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin, onRegister }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [step, setStep] = useState(1); // 1: Credentials, 2: Preferences (Only for signup)
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [currency, setCurrency] = useState('$');
  const [monthlyBudget, setMonthlyBudget] = useState<string>('');

  const currencies = [
    { code: '$', name: 'USD ($)' },
    { code: '€', name: 'EUR (€)' },
    { code: '£', name: 'GBP (£)' },
    { code: '¥', name: 'JPY (¥)' },
    { code: '₹', name: 'INR (₹)' },
  ];

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering && step === 1 && username && password) {
      setStep(2);
    } else {
      handleSubmit(e);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) {
      const initialSettings: AppSettings = {
        currency,
        monthlyBudget: monthlyBudget ? parseFloat(monthlyBudget) : 0,
        privacyMode: false,
      };
      onRegister({ username, isLoggedIn: true }, initialSettings);
    } else {
      onLogin({ username, isLoggedIn: true });
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setStep(1);
    // Reset fields if needed, but keeping them is friendlier UX
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden px-4">
      {/* Animated Background Elements */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-brand-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 relative z-10 border border-white/20"
      >
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="mx-auto h-16 w-16 bg-gradient-to-br from-brand-400 to-brand-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-brand-500/30"
          >
            <Lock className="h-8 w-8 text-white" />
          </motion.div>
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
            {isRegistering ? (step === 1 ? 'Create Account' : 'Setup Finances') : 'Welcome Back'}
          </h2>
          <p className="mt-2 text-sm text-gray-600 font-medium">
            {isRegistering
              ? (step === 1 ? 'Start your wealth journey' : 'Customize your experience')
              : 'Manage your finances with ease'}
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleNext}>
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="credentials"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 ml-1">
                    Username
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserIcon className="h-5 w-5 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      required
                      className="block w-full pl-10 pr-3 py-3 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all bg-gray-50/50 focus:bg-white"
                      placeholder="johndoe"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 ml-1">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                    </div>
                    <input
                      type="password"
                      required
                      className="block w-full pl-10 pr-3 py-3 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all bg-gray-50/50 focus:bg-white"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="preferences"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                 <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 ml-1">
                    Preferred Currency
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Settings className="h-5 w-5 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                    </div>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all bg-gray-50/50 focus:bg-white appearance-none"
                    >
                      {currencies.map(c => (
                        <option key={c.code} value={c.code}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 ml-1">
                    Monthly Budget Goal
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Wallet className="h-5 w-5 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                    </div>
                    <input
                      type="number"
                      min="0"
                      className="block w-full pl-10 pr-3 py-3 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all bg-gray-50/50 focus:bg-white"
                      placeholder="e.g. 2000"
                      value={monthlyBudget}
                      onChange={(e) => setMonthlyBudget(e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1 ml-1">Optional. Set 0 to disable.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-all shadow-lg shadow-brand-500/30"
            >
              <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                {isRegistering && step === 1 ? (
                   <ArrowRight className="h-5 w-5 text-brand-200 group-hover:text-white transition-colors" />
                ) : (
                   <Check className="h-5 w-5 text-brand-200 group-hover:text-white transition-colors" />
                )}
              </span>
              {isRegistering ? (step === 1 ? 'Next Step' : 'Complete Setup') : 'Sign In'}
            </motion.button>
          </div>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={toggleMode}
            className="text-sm font-medium text-gray-500 hover:text-brand-600 transition-colors"
          >
            {isRegistering
              ? 'Already have an account? Sign in'
              : "Don't have an account? Sign up"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;