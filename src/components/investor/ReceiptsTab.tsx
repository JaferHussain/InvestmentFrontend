import { DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Table, Tag, Upload, message } from 'antd';
import type { RcFile } from 'antd/es/upload';
import { downloadFile, errorMessage } from '../../api/client';
import {
  fetchProfitPaymentImageUrl,
  fetchTransactionImageUrl,
  fetchWithdrawalImageUrl,
  useInvestments,
  useProfitPayments,
  useUploadInvestmentImage,
  useUploadProfitPaymentImage,
  useUploadWithdrawalImage,
  useWithdrawals,
} from '../../api/hooks';
import { date, money } from '../../utils/format';
import TransactionImageLink from './TransactionImageLink';
import { useTranslation } from 'react-i18next';

interface ReceiptRow {
  key: string;
  date: string;
  type: 'Investment' | 'Withdrawal' | 'Profit Payment';
  /** Row id on its own table — the three types have independent id sequences. */
  refId: number;
  reference: string;
  amount: number;
  url: string;
  fileName: string;
  hasTransactionImage: boolean;
}

const TYPE_COLOR: Record<ReceiptRow['type'], string> = {
  Investment: 'blue',
  Withdrawal: 'orange',
  'Profit Payment': 'green',
};

export default function ReceiptsTab({ investorId }: { investorId: number }) {
  const { t } = useTranslation();
  const { data: investments, isLoading: loadingInvestments } = useInvestments(investorId);
  const { data: withdrawals, isLoading: loadingWithdrawals } = useWithdrawals(investorId);
  const { data: payments, isLoading: loadingPayments } = useProfitPayments(investorId);

  const uploadInvestment = useUploadInvestmentImage(investorId);
  const uploadWithdrawal = useUploadWithdrawalImage(investorId);
  const uploadPayment = useUploadProfitPaymentImage(investorId);

  const rows: ReceiptRow[] = [
    ...(investments ?? []).map((i) => ({
      key: `inv-${i.id}`,
      date: i.investmentDate,
      type: 'Investment' as const,
      refId: i.id,
      reference: `INV-R-${String(i.id).padStart(6, '0')}`,
      amount: i.amount,
      url: `/receipts/investment/${i.id}`,
      fileName: `investment_receipt_${i.id}.pdf`,
      hasTransactionImage: i.hasTransactionImage,
    })),
    ...(withdrawals ?? []).map((w) => ({
      key: `wd-${w.id}`,
      date: w.withdrawalDate,
      type: 'Withdrawal' as const,
      refId: w.id,
      reference: `WD-R-${String(w.id).padStart(6, '0')}`,
      amount: w.amount,
      url: `/receipts/withdrawal/${w.id}`,
      fileName: `withdrawal_receipt_${w.id}.pdf`,
      hasTransactionImage: w.hasTransactionImage,
    })),
    ...(payments ?? []).map((p) => ({
      key: `pp-${p.id}`,
      date: p.paymentDate,
      type: 'Profit Payment' as const,
      refId: p.id,
      reference: p.receiptNo ?? `PP-R-${String(p.id).padStart(6, '0')}`,
      amount: p.amount,
      url: `/receipts/profit-payment/${p.id}`,
      fileName: `profit_payment_receipt_${p.id}.pdf`,
      hasTransactionImage: p.hasTransactionImage,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  /** LIST_IGNORE keeps antd from rendering its own file list under the button. */
  const upload = (row: ReceiptRow) => async (file: RcFile) => {
    try {
      if (row.type === 'Investment') await uploadInvestment.mutateAsync({ investmentId: row.refId, file });
      else if (row.type === 'Withdrawal') await uploadWithdrawal.mutateAsync({ withdrawalId: row.refId, file });
      else await uploadPayment.mutateAsync({ paymentId: row.refId, file });
      message.success('Transaction proof uploaded.');
    } catch (err) {
      message.error(errorMessage(err));
    }
    return Upload.LIST_IGNORE;
  };

  const fetchImage = (row: ReceiptRow) => {
    if (row.type === 'Investment') return fetchTransactionImageUrl(investorId, row.refId);
    if (row.type === 'Withdrawal') return fetchWithdrawalImageUrl(investorId, row.refId);
    return fetchProfitPaymentImageUrl(investorId, row.refId);
  };

  return (
    <Table<ReceiptRow>
      rowKey="key"
      loading={loadingInvestments || loadingWithdrawals || loadingPayments}
      dataSource={rows}
      scroll={{ x: 'max-content' }}
      columns={[
        { title: t('common.date'), dataIndex: 'date', render: date },
        {
          title: t('common.type'),
          dataIndex: 'type',
          render: (value: ReceiptRow['type']) => <Tag color={TYPE_COLOR[value]}>{value}</Tag>,
        },
        { title: t('finance.receiptNo'), dataIndex: 'reference' },
        { title: t('common.amount'), dataIndex: 'amount', align: 'right', render: money },
        {
          title: 'Download',
          render: (_, row) => (
            <Button
              type="link"
              size="small"
              icon={<DownloadOutlined />}
              onClick={() => downloadFile(row.url, row.fileName).catch((err) => message.error(errorMessage(err)))}
            >
              PDF
            </Button>
          ),
        },
        {
          title: t('finance.transactionProof'),
          render: (_, row) =>
            row.hasTransactionImage ? (
              <TransactionImageLink
                exists
                title={`Transaction proof — ${row.reference}`}
                fetchUrl={() => fetchImage(row)}
              />
            ) : (
              <Upload accept=".jpg,.jpeg,.png,.webp" showUploadList={false} beforeUpload={upload(row)}>
                <Button type="link" size="small" icon={<UploadOutlined />}>
                  Upload
                </Button>
              </Upload>
            ),
        },
      ]}
    />
  );
}
