import React, { useState, useEffect, useRef } from 'react';
import { Transaction, TransactionType } from '../types';
import { PlusCircle, MinusCircle, Save, X, Plus, Mic, Camera, Loader2, Tag, StopCircle } from 'lucide-react';
import { parseTransactionFromMedia } from '../services/geminiService';

interface AddTransactionFormProps {
  onAdd: (transaction: Omit<Transaction, 'id'>) => void;
  onUpdate: (transaction: Transaction) => void;
  onCancelEdit: () => void;
  initialData: Transaction | null;
  categories: string[];
  onAddCategory: (category: string) => void;
  currency: string;
}

const AddTransactionForm: React.FC<AddTransactionFormProps> = ({ 
  onAdd, 
  onUpdate, 
  onCancelEdit, 
  initialData, 
  categories,
  onAddCategory,
  currency
}) => {
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('Food');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState<string>('');
  const [tags, setTags] = useState<string>('');
  
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setAmount(initialData.amount.toString());
      setCategory(initialData.category);
      setDate(initialData.date);
      setNote(initialData.note || '');
      setTags(initialData.tags ? initialData.tags.join(', ') : '');
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !date) return;

    const transactionData = {
      type,
      amount: parseFloat(amount),
      category,
      date,
      note,
      tags: tags.split(',').map(t => t.trim()).filter(t => t !== ''),
    };

    if (initialData) {
      onUpdate({ ...transactionData, id: initialData.id });
    } else {
      onAdd(transactionData);
    }

    if (!initialData) resetForm();
  };

  const resetForm = () => {
    setAmount('');
    setNote('');
    setTags('');
    setCategory('Food');
    setType('EXPENSE');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const handleAddCustomCategory = () => {
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      setCategory(newCategoryName.trim());
      setNewCategoryName('');
      setIsAddingCategory(false);
    }
  };

  // --- AI Features ---
  const handleMediaData = async (base64: string, mimeType: string) => {
    setIsProcessingAI(true);
    try {
      const result = await parseTransactionFromMedia(base64, mimeType);
      if (result) {
        if (result.amount) setAmount(result.amount.toString());
        if (result.category && categories.includes(result.category)) {
          setCategory(result.category);
        } else if (result.category) {
          // Simple check, could be improved
          if (categories.some(c => c.toLowerCase() === result.category?.toLowerCase())) {
             const match = categories.find(c => c.toLowerCase() === result.category?.toLowerCase());
             if (match) setCategory(match);
          }
        }
        if (result.date) setDate(result.date);
        if (result.note) setNote(result.note);
        if (result.type) setType(result.type as TransactionType);
        if (result.tags) setTags(result.tags.join(', '));
      }
    } catch (e) {
      console.error("AI processing failed", e);
      alert("Failed to process input. Please try again.");
    } finally {
      setIsProcessingAI(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          handleMediaData(base64String, 'audio/webm');
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or not available.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      handleMediaData(base64String, file.type);
    };
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative transition-all duration-200">
      {initialData && (
        <button 
          onClick={onCancelEdit}
          className="absolute top-4 right-4 p-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-500 transition-colors"
          title="Cancel Edit"
        >
          <X className="w-4 h-4" />
        </button>
      )}
      
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-900">
          {initialData ? 'Edit Transaction' : 'Quick Add'}
        </h3>
        {isProcessingAI && (
           <div className="flex items-center px-3 py-1 bg-indigo-50 rounded-full text-xs font-medium text-indigo-600 animate-pulse border border-indigo-100">
             <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
             Analyzing...
           </div>
        )}
      </div>

      {/* AI Input Buttons */}
      {!initialData && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className={`flex items-center justify-center py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 border ${
              isRecording 
                ? 'bg-red-50 border-red-100 text-red-600 shadow-inner' 
                : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300 hover:text-brand-600 hover:shadow-sm'
            }`}
          >
            {isRecording ? <StopCircle className="w-4 h-4 mr-2 animate-pulse" /> : <Mic className="w-4 h-4 mr-2" />}
            {isRecording ? 'Stop' : 'Voice'}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center py-2.5 px-4 rounded-xl text-sm font-semibold bg-white border border-gray-200 text-gray-600 hover:border-brand-300 hover:text-brand-600 hover:shadow-sm transition-all duration-200"
          >
            <Camera className="w-4 h-4 mr-2" />
            Scan
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleImageUpload} 
          />
        </div>
      )}
      
      <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
        <button
          type="button"
          onClick={() => setType('EXPENSE')}
          className={`flex-1 py-2 flex items-center justify-center rounded-lg text-sm font-semibold transition-all duration-200 ${
            type === 'EXPENSE'
              ? 'bg-white text-red-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Expense
        </button>
        <button
          type="button"
          onClick={() => setType('INCOME')}
          className={`flex-1 py-2 flex items-center justify-center rounded-lg text-sm font-semibold transition-all duration-200 ${
            type === 'INCOME'
              ? 'bg-white text-green-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Income
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="group">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Amount ({currency})</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border-gray-200 border bg-gray-50/50 p-3 text-sm font-medium focus:ring-2 focus:ring-brand-500 focus:border-transparent focus:bg-white transition-all"
              placeholder="0.00"
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border-gray-200 border bg-gray-50/50 p-3 text-sm font-medium focus:ring-2 focus:ring-brand-500 focus:border-transparent focus:bg-white transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Category</label>
          {isAddingCategory ? (
            <div className="flex space-x-2">
              <input 
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name"
                className="flex-1 rounded-xl border-gray-200 border p-3 text-sm focus:ring-2 focus:ring-brand-500"
                autoFocus
              />
              <button
                type="button"
                onClick={handleAddCustomCategory}
                className="px-4 bg-brand-600 text-white rounded-xl hover:bg-brand-700 text-sm font-medium"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setIsAddingCategory(false)}
                className="px-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex space-x-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex-1 rounded-xl border-gray-200 border bg-gray-50/50 p-3 text-sm font-medium focus:ring-2 focus:ring-brand-500 focus:border-transparent focus:bg-white transition-all appearance-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setIsAddingCategory(true)}
                className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-brand-600 transition-colors"
                title="Add Custom Category"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Note</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-xl border-gray-200 border bg-gray-50/50 p-3 text-sm font-medium focus:ring-2 focus:ring-brand-500 focus:border-transparent focus:bg-white transition-all"
            placeholder="What was this for?"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Tags</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Tag className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full rounded-xl border-gray-200 border bg-gray-50/50 pl-10 p-3 text-sm font-medium focus:ring-2 focus:ring-brand-500 focus:border-transparent focus:bg-white transition-all"
              placeholder="vacation, work..."
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isProcessingAI}
          className={`w-full mt-4 text-white py-3.5 rounded-xl text-sm font-bold transition-all shadow-lg flex items-center justify-center ${
            initialData 
              ? 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/30' 
              : 'bg-gray-900 hover:bg-gray-800 shadow-gray-900/20'
          } ${isProcessingAI ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'}`}
        >
          <Save className="w-4 h-4 mr-2" />
          {initialData ? 'Update Transaction' : 'Save Transaction'}
        </button>
      </form>
    </div>
  );
};

export default AddTransactionForm;