export type Role = 'Admin' | 'Accountant' | 'Viewer' | 'Investor';

export interface User {
  id: number;
  username: string;
  fullName: string;
  role: Role;
  investorId: number | null;
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface InvestorListItem {
  id: number;
  investorCode: string;
  fullName: string;
  mobile: string | null;
  cnic: string | null;
  status: 'Active' | 'Inactive';
  totalCapital: number;
  outstandingProfit: number;
  createdAt: string;
}

export interface Investor {
  id: number;
  investorCode: string;
  fullName: string;
  fatherName: string | null;
  mobile: string | null;
  cnic: string | null;
  address: string | null;
  bankAccount: string | null;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
  username: string | null;
}

export interface CreateInvestorResponse {
  investor: Investor;
  username: string;
  generatedPassword: string;
}

export interface Investment {
  id: number;
  investorId: number;
  amount: number;
  profitRate: number;
  investmentDate: string;
  notes: string | null;
  isActive: boolean;
  withdrawnAmount: number;
  remainingAmount: number;
  createdAt: string;
}

export interface Withdrawal {
  id: number;
  investmentId: number;
  investorId: number;
  amount: number;
  withdrawalDate: string;
  reason: string | null;
  remainingAmount: number;
  createdAt: string;
}

export interface ProfitSegment {
  from: string;
  to: string;
  days: number;
  principal: number;
  profitRate: number;
  profit: number;
}

export interface TrancheProfit {
  investmentId: number;
  investmentDate: string;
  originalAmount: number;
  profitRate: number;
  accruedProfit: number;
  segments: ProfitSegment[];
}

export interface ProfitResult {
  investorId: number;
  from: string;
  to: string;
  accruedProfit: number;
  paidProfit: number;
  outstandingProfit: number;
  tranches: TrancheProfit[];
}

export interface ProfitPayment {
  id: number;
  investorId: number;
  amount: number;
  paymentDate: string;
  paymentMethod: string | null;
  receiptNo: string | null;
  notes: string | null;
  createdAt: string;
}

export interface LedgerEntry {
  date: string;
  type: 'Investment' | 'Withdrawal' | 'ProfitPayment';
  description: string;
  debit: number;
  credit: number;
  runningPrincipal: number;
}

export interface Ledger {
  investorId: number;
  investorCode: string;
  fullName: string;
  firstInvestmentDate: string;
  asOf: string;
  initialDeposit: number;
  additionalDeposits: number;
  totalDeposited: number;
  totalWithdrawn: number;
  currentPrincipal: number;
  totalAccruedProfit: number;
  totalPaidProfit: number;
  outstandingProfit: number;
  totalLiability: number;
  entries: LedgerEntry[];
}

export interface MonthlyProfitPoint {
  year: number;
  month: number;
  label: string;
  amount: number;
}

export interface RecentTransaction {
  date: string;
  type: string;
  investorCode: string;
  investorName: string;
  amount: number;
}

export interface Dashboard {
  totalInvestors: number;
  activeInvestors: number;
  totalCapital: number;
  todayDueProfit: number;
  thisMonthPaidProfit: number;
  outstandingProfit: number;
  totalCapitalPlusLiabilities: number;
  monthlyPaidProfit: MonthlyProfitPoint[];
  recentTransactions: RecentTransaction[];
}

export interface CalculatorResult {
  principal: number;
  rate: number;
  days: number;
  dailyProfit: number;
  totalProfit: number;
}

export interface AuditLog {
  id: number;
  userId: number | null;
  username: string | null;
  action: string;
  entityType: string | null;
  entityId: number | null;
  oldValues: string | null;
  newValues: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string[]> | null;
}
