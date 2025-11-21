export type TransactionType = 'INCOME' | 'EXPENSE';

export const DEFAULT_CATEGORIES = [
  'Salary',
  'Freelance',
  'Gift',
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Entertainment',
  'Health',
  'Shopping',
  'Other',
];

export interface Transaction {
  id: string;
  amount: number;
  date: string; // ISO string YYYY-MM-DD
  category: string;
  type: TransactionType;
  note?: string;
  tags?: string[];
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  color: string;
}

export interface User {
  username: string;
  isLoggedIn: boolean;
}

export interface AppSettings {
  currency: string;
  monthlyBudget: number;
  privacyMode: boolean;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
}