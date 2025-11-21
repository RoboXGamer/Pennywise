import React from 'react';
import { AppSettings } from '../types';
import { Save, Trash2, AlertTriangle, Upload, RefreshCcw } from 'lucide-react';

interface SettingsProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onResetData: () => void;
  onImportData: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave, onResetData, onImportData }) => {
  const [formData, setFormData] = React.useState<AppSettings>(settings);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'monthlyBudget' ? parseFloat(value) : (type === 'checkbox' ? (e.target as HTMLInputElement).checked : value)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const currencies = [
    { code: '$', name: 'US Dollar ($)' },
    { code: '€', name: 'Euro (€)' },
    { code: '£', name: 'British Pound (£)' },
    { code: '¥', name: 'Japanese Yen (¥)' },
    { code: '₹', name: 'Indian Rupee (₹)' },
    { code: 'C$', name: 'Canadian Dollar (C$)' },
    { code: 'A$', name: 'Australian Dollar (A$)' },
  ];

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gray-100 rounded-lg">
            <RefreshCcw className="w-5 h-5 text-gray-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">General Preferences</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Currency Symbol</label>
              <select
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="w-full rounded-xl border-gray-200 border p-3 text-sm focus:ring-2 focus:ring-brand-500 bg-gray-50 focus:bg-white transition-colors"
              >
                {currencies.map(c => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Monthly Budget Goal</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm font-medium">{formData.currency}</span>
                </div>
                <input
                  type="number"
                  name="monthlyBudget"
                  min="0"
                  value={formData.monthlyBudget}
                  onChange={handleChange}
                  className="focus:ring-brand-500 focus:border-brand-500 block w-full pl-8 p-3 sm:text-sm border-gray-200 rounded-xl border bg-gray-50 focus:bg-white transition-colors"
                  placeholder="0.00"
                />
              </div>
              <p className="mt-2 text-xs text-gray-500">Set to 0 to disable budget tracking.</p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-50 flex justify-end">
            <button
              type="submit"
              className="flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-bold rounded-xl shadow-sm text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-all"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
           <div className="p-2 bg-red-50 rounded-lg">
             <AlertTriangle className="w-5 h-5 text-red-600" />
           </div>
           <h3 className="text-lg font-bold text-gray-900">Data Management</h3>
        </div>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
             <div>
               <h4 className="text-sm font-bold text-gray-900">Import Data</h4>
               <p className="text-xs text-gray-500 mt-1">Restore transactions from a JSON backup.</p>
             </div>
             <label className="cursor-pointer flex items-center justify-center px-4 py-2 border border-gray-200 text-xs font-bold rounded-lg text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
               <Upload className="w-3.5 h-3.5 mr-2" />
               Select File
               <input type="file" className="hidden" accept="application/json" onChange={onImportData} />
             </label>
          </div>

          <div className="p-4 bg-red-50 rounded-xl border border-red-100">
            <h4 className="text-sm font-bold text-red-800 mb-1">Danger Zone</h4>
            <p className="text-xs text-red-600 mb-4">
              Resetting data will permanently delete all your transactions, goals, and custom settings. This action cannot be undone.
            </p>
            <button
              onClick={onResetData}
              className="flex items-center justify-center px-4 py-2 border border-red-200 text-xs font-bold rounded-lg text-red-700 bg-white hover:bg-red-50 hover:border-red-300 transition-all shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5 mr-2" />
              Reset All Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;