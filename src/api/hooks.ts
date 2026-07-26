import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type {
  AuditLog,
  CalculatorResult,
  CreateInvestorResponse,
  Dashboard,
  Investment,
  Investor,
  InvestorListItem,
  Ledger,
  PagedResult,
  ProfitPayment,
  ProfitResult,
  User,
  Withdrawal,
} from '../types';

export const queryKeys = {
  dashboard: ['dashboard'] as const,
  investors: (params: unknown) => ['investors', params] as const,
  investor: (id: number) => ['investor', id] as const,
  investments: (id: number) => ['investments', id] as const,
  withdrawals: (id: number) => ['withdrawals', id] as const,
  profit: (id: number, from?: string, to?: string) => ['profit', id, from, to] as const,
  payments: (id: number) => ['payments', id] as const,
  ledger: (id: number) => ['ledger', id] as const,
  users: ['users'] as const,
  auditLogs: (params: unknown) => ['audit-logs', params] as const,
};

const get = async <T,>(url: string, params?: unknown): Promise<T> =>
  (await api.get<T>(url, { params: params as Record<string, unknown> })).data;

// ---------- dashboard ----------

export const useDashboard = () =>
  useQuery({ queryKey: queryKeys.dashboard, queryFn: () => get<Dashboard>('/dashboard') });

// ---------- investors ----------

export interface InvestorQuery {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export const useInvestors = (params: InvestorQuery) =>
  useQuery({
    queryKey: queryKeys.investors(params),
    queryFn: () => get<PagedResult<InvestorListItem>>('/investors', params),
    placeholderData: (previous) => previous,
  });

export const useInvestor = (id: number) =>
  useQuery({
    queryKey: queryKeys.investor(id),
    queryFn: () => get<Investor>(`/investors/${id}`),
    enabled: id > 0,
  });

export const useCreateInvestor = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      (await api.post<CreateInvestorResponse>('/investors', body)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['investors'] }),
  });
};

export const useUpdateInvestor = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      (await api.put<Investor>(`/investors/${id}`, body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.investor(id) });
      qc.invalidateQueries({ queryKey: ['investors'] });
    },
  });
};

export const useUpdateInvestorStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) =>
      api.patch(`/investors/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['investors'] }),
  });
};

// ---------- investments ----------

export const useInvestments = (id: number) =>
  useQuery({
    queryKey: queryKeys.investments(id),
    queryFn: () => get<Investment[]>(`/investors/${id}/investments`),
    enabled: id > 0,
  });

export const useAddInvestment = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      (await api.post<Investment>(`/investors/${id}/investments`, body)).data,
    onSuccess: () => invalidateInvestorData(qc, id),
  });
};

// ---------- withdrawals ----------

export const useWithdrawals = (id: number) =>
  useQuery({
    queryKey: queryKeys.withdrawals(id),
    queryFn: () => get<Withdrawal[]>(`/investors/${id}/withdrawals`),
    enabled: id > 0,
  });

export const useAddWithdrawal = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      (await api.post<Withdrawal>(`/investors/${id}/withdrawals`, body)).data,
    onSuccess: () => invalidateInvestorData(qc, id),
  });
};

// ---------- profit ----------

export const useProfit = (id: number, from?: string, to?: string) =>
  useQuery({
    queryKey: queryKeys.profit(id, from, to),
    queryFn: () => get<ProfitResult>(`/investors/${id}/profit`, { from, to }),
    enabled: id > 0,
  });

export const useProfitPayments = (id: number) =>
  useQuery({
    queryKey: queryKeys.payments(id),
    queryFn: () => get<ProfitPayment[]>(`/investors/${id}/profit-payments`),
    enabled: id > 0,
  });

export const useRecordPayment = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      (await api.post<ProfitPayment>(`/investors/${id}/profit-payments`, body)).data,
    onSuccess: () => invalidateInvestorData(qc, id),
  });
};

// ---------- ledger ----------

export const useLedger = (id: number) =>
  useQuery({
    queryKey: queryKeys.ledger(id),
    queryFn: () => get<Ledger>(`/investors/${id}/ledger`),
    enabled: id > 0,
  });

// ---------- calculator ----------

export const useCalculator = (principal: number, rate: number, days: number, enabled: boolean) =>
  useQuery({
    queryKey: ['calculator', principal, rate, days],
    queryFn: () => get<CalculatorResult>('/calculator', { principal, rate, days }),
    enabled,
  });

// ---------- users ----------

export const useUsers = () =>
  useQuery({ queryKey: queryKeys.users, queryFn: () => get<User[]>('/users') });

export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => (await api.post<User>('/users', body)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.users }),
  });
};

export const useUpdateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: { id: number } & Record<string, unknown>) =>
      (await api.put<User>(`/users/${id}`, body)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.users }),
  });
};

// ---------- audit ----------

export interface AuditQuery {
  page: number;
  pageSize: number;
  search?: string;
  entityType?: string;
}

export const useAuditLogs = (params: AuditQuery) =>
  useQuery({
    queryKey: queryKeys.auditLogs(params),
    queryFn: () => get<PagedResult<AuditLog>>('/audit-logs', params),
    placeholderData: (previous) => previous,
  });

/** Any money movement changes profit, ledger and the dashboard, so they all refetch together. */
function invalidateInvestorData(qc: ReturnType<typeof useQueryClient>, id: number) {
  qc.invalidateQueries({ queryKey: queryKeys.investments(id) });
  qc.invalidateQueries({ queryKey: queryKeys.withdrawals(id) });
  qc.invalidateQueries({ queryKey: queryKeys.payments(id) });
  qc.invalidateQueries({ queryKey: queryKeys.ledger(id) });
  qc.invalidateQueries({ queryKey: ['profit', id] });
  qc.invalidateQueries({ queryKey: ['investors'] });
  qc.invalidateQueries({ queryKey: queryKeys.dashboard });
}
