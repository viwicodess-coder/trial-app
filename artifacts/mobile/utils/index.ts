import { DebtType } from '@/types';
import { Language } from '@/constants/i18n';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function formatCurrency(amount: number): string {
  if (amount < 0) return `-₹${Math.abs(amount).toLocaleString('en-IN')}`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatCurrencyCompact(amount: number): string {
  const abs = Math.abs(amount);
  const prefix = amount < 0 ? '-₹' : '₹';
  if (abs >= 100000) return `${prefix}${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `${prefix}${(abs / 1000).toFixed(1)}K`;
  return `${prefix}${abs.toLocaleString('en-IN')}`;
}

export function getDebtTypeColor(type: DebtType): string {
  switch (type) {
    case 'bank_emi': return '#4895EF';
    case 'gold_loan': return '#E9C46A';
    case 'chitty': return '#F4A261';
    case 'personal': return '#A78BFA';
  }
}

export function getDebtTypeBg(type: DebtType): string {
  switch (type) {
    case 'bank_emi': return '#EBF4FF';
    case 'gold_loan': return '#FDF8EC';
    case 'chitty': return '#FEF4EB';
    case 'personal': return '#F5F0FF';
  }
}

export function getDebtTypeLabel(type: DebtType, lang: Language): string {
  const labels: Record<DebtType, Record<Language, string>> = {
    bank_emi: { en: 'Bank EMI', ml: 'ബാങ്ക് EMI' },
    gold_loan: { en: 'Gold Loan', ml: 'സ്വർണ വായ്പ' },
    chitty: { en: 'Chitty / Kuri', ml: 'ചിട്ടി / കുറി' },
    personal: { en: 'Personal', ml: 'വ്യക്തിഗത' },
  };
  return labels[type][lang];
}

export function getDueDaysLabel(days: number, lang: Language): string {
  if (days < 0) return lang === 'ml' ? 'കാലഹരണം' : 'Overdue';
  if (days === 0) return lang === 'ml' ? 'ഇന്ന്' : 'Today';
  if (days === 1) return lang === 'ml' ? 'നാളെ' : 'Tomorrow';
  if (lang === 'ml') return `${days} ദിവസം`;
  return `${days} days`;
}

export function getUrgencyColor(days: number): string {
  if (days < 0) return '#E63946';
  if (days <= 3) return '#E63946';
  if (days <= 7) return '#F4A261';
  return '#40916C';
}

export function getNextDueDate(dueDayOfMonth: number): Date {
  const today = new Date();
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), dueDayOfMonth);
  if (thisMonth >= today) return thisMonth;
  return new Date(today.getFullYear(), today.getMonth() + 1, dueDayOfMonth);
}

export function getDaysUntilDue(dueDayOfMonth: number): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = getNextDueDate(dueDayOfMonth);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getGreeting(lang: Language): string {
  const hour = new Date().getHours();
  if (hour < 12) return lang === 'ml' ? 'സുപ്രഭാതം' : 'Good morning';
  if (hour < 17) return lang === 'ml' ? 'ശുഭ ഉച്ചക്ക്' : 'Good afternoon';
  return lang === 'ml' ? 'ശുഭ സന്ധ്യ' : 'Good evening';
}

export function getStartOfMonth(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
  return dateStr;
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${parseInt(day, 10)} ${months[parseInt(month, 10) - 1]} ${year}`;
}

export function getPriorityScore(debt: any): number {
  let score = 0;
  // Auction risk: highest priority
  if (debt.type === 'gold_loan' && debt.auctionRiskDate) {
    const riskDate = new Date(debt.auctionRiskDate);
    const daysToAuction = Math.round((riskDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysToAuction <= 30) score += 1000 - daysToAuction;
  }
  // Interest rate
  const rate = debt.interestRate ?? 0;
  score += rate * 10;
  // Due soon
  const daysUntilDue = getDaysUntilDue(debt.dueDayOfMonth);
  if (daysUntilDue <= 7) score += 50;
  return score;
}

export function getPriorityLabel(debt: any, lang: Language): string {
  if (debt.type === 'gold_loan' && debt.auctionRiskDate) {
    const riskDate = new Date(debt.auctionRiskDate);
    const days = Math.round((riskDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days <= 30) return lang === 'ml' ? 'ഉയർന്ന റിസ്ക്' : 'High Risk';
  }
  const rate = debt.interestRate ?? 0;
  if (rate >= 18) return lang === 'ml' ? 'ഉയർന്ന പലിശ' : 'High Interest';
  const days = getDaysUntilDue(debt.dueDayOfMonth);
  if (days <= 7) return lang === 'ml' ? 'ഉടൻ അടക്കണം' : 'Due Soon';
  return '';
}
