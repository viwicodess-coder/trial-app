export type DebtType = 'bank_emi' | 'gold_loan' | 'chitty' | 'personal';

export interface BaseDebt {
  id: string;
  type: DebtType;
  lenderName: string;
  monthlyPayment: number;
  dueDayOfMonth: number;
  notes?: string;
  createdAt: string;
}

export interface BankEmiDebt extends BaseDebt {
  type: 'bank_emi';
  principalAmount: number;
  interestRate: number;
  tenureRemainingMonths: number;
}

export interface GoldLoanDebt extends BaseDebt {
  type: 'gold_loan';
  loanAmount: number;
  goldWeightGrams: number;
  interestRate: number;
  disbursalDate: string;
  tenureMonths: number;
  auctionRiskDate?: string;
}

export interface ChittyDebt extends BaseDebt {
  type: 'chitty';
  totalKuriValue: number;
  installmentsPaid: number;
  totalInstallments: number;
  expectedPayoutMonth: string;
}

export interface PersonalDebt extends BaseDebt {
  type: 'personal';
  borrowedAmount: number;
  repaymentDate: string;
  interestRate?: number;
}

export type Debt = BankEmiDebt | GoldLoanDebt | ChittyDebt | PersonalDebt;

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  note?: string;
  date: string;
  createdAt: string;
}

export interface DebtWithDueInfo extends BaseDebt {
  daysUntilDue: number;
  nextDueDate: Date;
}
