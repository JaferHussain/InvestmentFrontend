export type Role = 'Admin' | 'Accountant' | 'Viewer' | 'Investor' | 'Dealer';

export interface User {
  id: number;
  username: string;
  fullName: string;
  role: Role;
  investorId: number | null;
  dealerId: number | null;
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
  /** How the account opened. Investors may hold both books, so this no longer selects the figures. */
  dealType: DealType;
  /** Percentage book: capital still placed, and profit accrued but unpaid. */
  totalCapital: number;
  outstandingProfit: number;
  /** Fixed book: capital handed over, and the agreed sum still to come back. */
  fixedCapital: number;
  fixedRemaining: number;
  createdAt: string;
}

/**
 * Investor-profile documents plus the per-transaction proof images (investment, profit payment,
 * withdrawal). Shares the type so the same client-side validation rules (allowed formats, size,
 * video duration) apply everywhere.
 */
export type DocumentType =
  | 'photo'
  | 'cnic-image'
  | 'agreement-video'
  | 'agreement-image'
  | 'transaction-image'
  | 'profit-payment-image'
  | 'withdrawal-image';

export interface InvestorDocuments {
  hasPhoto: boolean;
  hasCnicImage: boolean;
  hasAgreementVideo: boolean;
  hasAgreementImage: boolean;
  updatedAt: string | null;
}

export interface Investor {
  id: number;
  investorCode: string;
  fullName: string;
  fatherName: string | null;
  mobile: string | null;
  cnic: string | null;
  address: string | null;
  paymentMethod: string | null;
  bankAccount: string | null;
  status: 'Active' | 'Inactive';
  dealType: DealType;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  username: string | null;
  documents: InvestorDocuments;
}

export type WhatsAppStatus =
  | 'Sent'
  | 'Disabled'
  | 'NotConfigured'
  | 'NoMobile'
  | 'InvalidMobile'
  | 'Failed';

export interface CreateInvestorResponse {
  investor: Investor;
  username: string;
  generatedPassword: string;
  /** Opening percentage tranche, so its proof can be uploaded right after creation. Null for fixed. */
  initialInvestmentId: number | null;
  whatsAppSent: boolean;
  whatsAppStatus: WhatsAppStatus;
}

/** Result of re-issuing an investor's login — the password is shown once and never returned again. */
export interface InvestorCredentials {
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
  paymentMethod: string | null;
  isActive: boolean;
  withdrawnAmount: number;
  remainingAmount: number;
  createdAt: string;
  hasTransactionImage: boolean;
}

export interface Withdrawal {
  id: number;
  investmentId: number;
  investorId: number;
  amount: number;
  withdrawalDate: string;
  reason: string | null;
  paymentMethod: string | null;
  remainingAmount: number;
  createdAt: string;
  hasTransactionImage: boolean;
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
  hasTransactionImage: boolean;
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

export interface InvestorDashboard {
  investorId: number;
  investorCode: string;
  fullName: string;
  status: 'Active' | 'Inactive';
  firstInvestmentDate: string | null;
  totalInvested: number;
  totalWithdrawn: number;
  currentPrincipal: number;
  totalAccruedProfit: number;
  totalPaidProfit: number;
  outstandingProfit: number;
  todayProfit: number;
  thisMonthAccruedProfit: number;
  thisMonthPaidProfit: number;
  activeTranches: number;
  averageProfitRate: number;
  monthlyPaidProfit: MonthlyProfitPoint[];
  monthlyCapitalFlow: MonthlyCapitalFlow[];
  recentTransactions: RecentTransaction[];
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
  monthlyCapitalFlow: MonthlyCapitalFlow[];
  /** Fixed-return accounts, reported separately — they never accrue. */
  fixedInvestors: FixedBookSummary;
  fixedDealers: FixedBookSummary;
}

/** Fixed-return totals across one side of the book. */
export interface FixedBookSummary {
  accounts: number;
  totalInvested: number;
  totalReturnAgreed: number;
  totalWithdrawn: number;
  totalRemaining: number;
  overdueCount: number;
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

// ---------- Dealer investments (the admin's own outbound placements) ----------

export type DealerInvestmentStatus = 'Pending' | 'Received' | 'Cancelled';

export interface DealerInvestment {
  id: number;
  dealerName: string;
  dealerMobile: string | null;
  dealerCnic: string | null;
  dealerAddress: string | null;
  paymentMethod: string | null;
  accountNumber: string | null;
  amount: number;
  profitRate: number;
  profitAmount: number;
  expectedTotal: number;
  investedOn: string;
  expectedReturnDate: string;
  status: DealerInvestmentStatus;
  receivedOn: string | null;
  receivedAmount: number | null;
  notes: string | null;
  createdAt: string;
  /** Whole days until the money is due — negative once late. Computed server-side. */
  daysRemaining: number;
  isOverdue: boolean;
}

export interface DealerMonthlyFlow {
  year: number;
  month: number;
  label: string;
  given: number;
  received: number;
}

/** One movement of money: a Placement going out, or a Settlement coming back. */
export interface DealerTransaction {
  date: string;
  type: 'Placement' | 'Settlement';
  dealerName: string;
  given: number;
  received: number;
  dealerInvestmentId: number;
}

export interface DealerDashboard {
  totalPlaced: number;
  outstandingPrincipal: number;
  expectedProfit: number;
  realisedProfit: number;
  pendingCount: number;
  overdueCount: number;
  dueSoon: DealerInvestment[];
  monthlyFlow: DealerMonthlyFlow[];
  recentTransactions: DealerTransaction[];
}

// ---------- Dealers (accrual model) ----------

export interface DealerDocuments {
  hasPhoto: boolean;
  hasCnicImage: boolean;
  hasAgreementVideo: boolean;
  hasAgreementImage: boolean;
  updatedAt: string | null;
}

export interface Dealer {
  id: number;
  dealerCode: string;
  fullName: string;
  fatherName: string | null;
  mobile: string | null;
  cnic: string | null;
  address: string | null;
  paymentMethod: string | null;
  accountNumber: string | null;
  status: 'Active' | 'Inactive';
  dealType: DealType;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  username: string | null;
  documents: DealerDocuments;
}

/** Result of creating a dealer — the password is shown once and never returned again. */
export interface CreateDealerResponse {
  dealer: Dealer;
  username: string;
  generatedPassword: string;
  /** Whether the server's WhatsApp sender delivered the welcome; false when it is switched off. */
  whatsAppSent: boolean;
  /** Sent, Disabled, NoMobile, InvalidMobile, NotConfigured or Failed. */
  whatsAppStatus: string;
}

/** Result of re-issuing a dealer's login — same rules as InvestorCredentials. */
export interface DealerCredentials {
  username: string;
  generatedPassword: string;
}

export interface DealerListItem {
  id: number;
  dealerCode: string;
  fullName: string;
  mobile: string | null;
  status: 'Active' | 'Inactive';
  /** Fixed accounts report agreed-return figures here instead of accrued ones. */
  dealType: DealType;
  currentPrincipal: number;
  outstandingProfit: number;
  nextExpectedReturn: string | null;
  daysToNextReturn: number;
  hasOverdue: boolean;
}

export interface DealerPlacement {
  id: number;
  dealerId: number;
  amount: number;
  profitRate: number;
  placementDate: string;
  expectedReturnDate: string | null;
  notes: string | null;
  paymentMethod: string | null;
  isActive: boolean;
  returnedAmount: number;
  remainingAmount: number;
  createdAt: string;
  hasTransactionImage: boolean;
  daysRemaining: number | null;
  isOverdue: boolean;
}

export interface DealerPrincipalReturn {
  id: number;
  placementId: number;
  dealerId: number;
  amount: number;
  returnDate: string;
  reason: string | null;
  paymentMethod: string | null;
  remainingAmount: number;
  createdAt: string;
  hasTransactionImage: boolean;
}

export interface DealerProfitReceipt {
  id: number;
  dealerId: number;
  amount: number;
  receiptDate: string;
  paymentMethod: string | null;
  notes: string | null;
  createdAt: string;
  hasTransactionImage: boolean;
}

export interface DealerLedgerEntry {
  date: string;
  type: 'Placement' | 'PrincipalReturn' | 'ProfitReceipt';
  description: string;
  given: number;
  received: number;
  runningPrincipal: number;
}

export interface DealerLedger {
  dealerId: number;
  dealerCode: string;
  fullName: string;
  firstPlacementDate: string | null;
  asOf: string;
  totalGiven: number;
  totalReturned: number;
  currentPrincipal: number;
  totalAccruedProfit: number;
  totalReceivedProfit: number;
  outstandingProfit: number;
  totalDue: number;
  entries: DealerLedgerEntry[];
}

/** One month of capital moving both ways — shared by the investor and dealer dashboards. */
export interface MonthlyCapitalFlow {
  year: number;
  month: number;
  label: string;
  given: number;
  received: number;
}

/** "My Investment Dashboard" landing-page KPIs — the dealer-side mirror of Dashboard. */
export interface DealerDashboardSummary {
  totalDealers: number;
  activeDealers: number;
  totalCapital: number;
  todayDueProfit: number;
  thisMonthReceivedProfit: number;
  outstandingProfit: number;
  totalCapitalPlusLiabilities: number;
  monthlyReceivedProfit: MonthlyProfitPoint[];
  monthlyCapitalFlow: MonthlyCapitalFlow[];
  recentTransactions: RecentTransaction[];
}

/** One dealer's own dashboard — what they see when they sign in to the portal. */
export interface DealerAccountDashboard {
  dealerId: number;
  dealerCode: string;
  fullName: string;
  currentPrincipal: number;
  totalGiven: number;
  totalReturned: number;
  totalAccruedProfit: number;
  totalReceivedProfit: number;
  outstandingProfit: number;
  monthlyReceivedProfit: MonthlyProfitPoint[];
  monthlyCapitalFlow: MonthlyCapitalFlow[];
  recentTransactions: DealerLedgerEntry[];
}

// ---------- Fixed-return investments ----------

/**
 * How an account's return is worked out, chosen when the account is created.
 * PercentageBased accrues daily from a monthly rate; FixedReturn is a stated total agreed up
 * front and drawn down by withdrawals.
 */
export type DealType = 'PercentageBased' | 'FixedReturn';

export type PartyType = 'Investor' | 'Dealer';

export interface FixedInvestment {
  id: number;
  partyType: PartyType;
  partyId: number;
  /** Capital handed over. */
  amount: number;
  /** The whole agreed sum coming back, capital included. */
  returnAmount: number;
  /** Derived server-side: returnAmount − amount. */
  profitAmount: number;
  withdrawnAmount: number;
  remainingAmount: number;
  investDate: string;
  dueDate: string;
  paymentMethod: string | null;
  notes: string | null;
  isActive: boolean;
  hasTransactionImage: boolean;
  createdAt: string;
  /** Whole days until due; negative once past it. */
  daysRemaining: number;
  isOverdue: boolean;
}

export interface FixedWithdrawal {
  id: number;
  fixedInvestmentId: number;
  amount: number;
  withdrawDate: string;
  remainingAfter: number;
  paymentMethod: string | null;
  notes: string | null;
  hasTransactionImage: boolean;
  createdAt: string;
}

/** One movement on the fixed-return ledger, with the account balance after it. */
export interface FixedLedgerEntry {
  date: string;
  type: 'Investment' | 'Withdrawal';
  description: string;
  /** Id of the underlying investment or withdrawal row. */
  refId: number;
  invested: number;
  returnAgreed: number;
  withdrawn: number;
  /** Total still to come back across the whole account, after this movement. */
  remainingAfter: number;
}

/** Account-level totals plus every fixed investment and withdrawal. */
export interface FixedAccount {
  partyType: PartyType;
  partyId: number;
  totalInvested: number;
  totalReturnAgreed: number;
  totalProfit: number;
  totalWithdrawn: number;
  totalRemaining: number;
  nextDueDate: string | null;
  hasOverdue: boolean;
  investments: FixedInvestment[];
  withdrawals: FixedWithdrawal[];
  /** Both movement kinds interleaved in date order, with a running balance. */
  ledger: FixedLedgerEntry[];
}
