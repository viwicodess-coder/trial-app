import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Language } from '@/constants/i18n';
import { Debt, Expense } from '@/types';
import { generateId, getDaysUntilDue, getNextDueDate, getPriorityScore, getStartOfMonth } from '@/utils';

const STORAGE_KEY = 'kadam_data_v1';

interface AppData {
  monthlyIncome: number;
  debts: Debt[];
  expenses: Expense[];
  language: Language;
  onboardingComplete: boolean;
}

interface AppContextType extends AppData {
  isLoading: boolean;
  addDebt: (debt: Omit<Debt, 'id' | 'createdAt'>) => Promise<void>;
  updateDebt: (id: string, updates: Partial<Debt>) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  setMonthlyIncome: (income: number) => Promise<void>;
  setLanguage: (lang: Language) => Promise<void>;
  completeOnboarding: (income: number, lang: Language) => Promise<void>;
  clearAllData: () => Promise<void>;
  totalMonthlyObligations: number;
  totalExpensesThisMonth: number;
  safeToSpend: number;
  upcomingDebts: (Debt & { daysUntilDue: number; nextDueDate: Date })[];
  recentExpenses: Expense[];
  prioritizedDebts: Debt[];
}

const defaultData: AppData = {
  monthlyIncome: 0,
  debts: [],
  expenses: [],
  language: 'en',
  onboardingComplete: false,
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setData(JSON.parse(stored) as AppData);
      } catch (_) {
        // ignore
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function persist(next: AppData) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setData(next);
  }

  async function addDebt(debt: Omit<Debt, 'id' | 'createdAt'>) {
    const d = { ...debt, id: generateId(), createdAt: new Date().toISOString() } as Debt;
    await persist({ ...data, debts: [...data.debts, d] });
  }

  async function updateDebt(id: string, updates: Partial<Debt>) {
    const debts = data.debts.map(d => (d.id === id ? ({ ...d, ...updates } as Debt) : d));
    await persist({ ...data, debts });
  }

  async function deleteDebt(id: string) {
    await persist({ ...data, debts: data.debts.filter(d => d.id !== id) });
  }

  async function addExpense(expense: Omit<Expense, 'id' | 'createdAt'>) {
    const e: Expense = { ...expense, id: generateId(), createdAt: new Date().toISOString() };
    await persist({ ...data, expenses: [...data.expenses, e] });
  }

  async function deleteExpense(id: string) {
    await persist({ ...data, expenses: data.expenses.filter(e => e.id !== id) });
  }

  async function setMonthlyIncome(income: number) {
    await persist({ ...data, monthlyIncome: income });
  }

  async function setLanguage(lang: Language) {
    await persist({ ...data, language: lang });
  }

  async function completeOnboarding(income: number, lang: Language) {
    await persist({ ...data, monthlyIncome: income, language: lang, onboardingComplete: true });
  }

  async function clearAllData() {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setData(defaultData);
  }

  const computed = useMemo(() => {
    const startOfMonth = getStartOfMonth();
    const totalMonthlyObligations = data.debts.reduce((s, d) => s + d.monthlyPayment, 0);
    const totalExpensesThisMonth = data.expenses
      .filter(e => e.date >= startOfMonth)
      .reduce((s, e) => s + e.amount, 0);
    const safeToSpend = data.monthlyIncome - totalMonthlyObligations - totalExpensesThisMonth;

    const upcomingDebts = data.debts
      .map(d => ({ ...d, daysUntilDue: getDaysUntilDue(d.dueDayOfMonth), nextDueDate: getNextDueDate(d.dueDayOfMonth) }))
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue);

    const recentExpenses = [...data.expenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 7);

    const prioritizedDebts = [...data.debts].sort((a, b) => getPriorityScore(b) - getPriorityScore(a));

    return { totalMonthlyObligations, totalExpensesThisMonth, safeToSpend, upcomingDebts, recentExpenses, prioritizedDebts };
  }, [data]);

  return (
    <AppContext.Provider
      value={{ ...data, isLoading, addDebt, updateDebt, deleteDebt, addExpense, deleteExpense, setMonthlyIncome, setLanguage, completeOnboarding, clearAllData, ...computed }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
