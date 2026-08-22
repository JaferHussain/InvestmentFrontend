import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, Card, Space, Switch, Tabs, Tag, Typography, message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { useTabHistory } from '../utils/useTabHistory';
import { errorMessage } from '../api/client';
import { useInvestor, useUpdateInvestorStatus } from '../api/hooks';
import FixedInvestmentsTab from '../components/common/FixedInvestmentsTab';
import QuickShareButton from '../components/common/QuickShareButton';
import { usePartyContact } from '../components/common/usePartyContact';
import { accountOpenedMessage } from '../utils/quickShare';
import FixedLedgerTab from '../components/common/FixedLedgerTab';
import FixedReceiptsTab from '../components/common/FixedReceiptsTab';
import FixedWithdrawalsTab from '../components/common/FixedWithdrawalsTab';
import InvestmentsTab from '../components/investor/InvestmentsTab';
import LedgerTab from '../components/investor/LedgerTab';
import ProfileTab from '../components/investor/ProfileTab';
import ProfitTab from '../components/investor/ProfitTab';
import ReceiptsTab from '../components/investor/ReceiptsTab';
import WithdrawalsTab from '../components/investor/WithdrawalsTab';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

export default function InvestorDetailPage() {
  const { t } = useTranslation();
  const tabs = useTabHistory('profile');
  const { id } = useParams<{ id: string }>();
  const investorId = Number(id);
  const navigate = useNavigate();
  const { hasRole, canWrite } = useAuth();
  const { data } = useInvestor(investorId);
  const updateStatus = useUpdateInvestorStatus();
  const contact = usePartyContact('Investor', investorId);
  const isFixed = data?.dealType === 'FixedReturn';

  const toggleStatus = async (active: boolean) => {
    try {
      await updateStatus.mutateAsync({ id: investorId, status: active ? 'Active' : 'Inactive' });
      message.success(`Investor ${active ? 'activated' : 'deactivated'}.`);
    } catch (err) {
      message.error(errorMessage(err));
    }
  };

  return (
    <>
      <Space style={{ marginBottom: 16, flexWrap: 'wrap', justifyContent: 'space-between', width: '100%' }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
            {t('common.back')}
          </Button>
          <Typography.Title level={4} style={{ margin: 0 }}>
            <span data-no-translate>{data ? `${data.investorCode} — ${data.fullName}` : ''}</span>
          </Typography.Title>
          {data && <Tag color={data.status === 'Active' ? 'green' : 'default'}>{data.status}</Tag>}
        </Space>

        <Space>
          {contact.ready && (
            <QuickShareButton
              variant="default"
              label={t('page.sendAccountDetails')}
              phone={contact.phone}
              recipientName={contact.name}
              message={accountOpenedMessage(contact)}
            />
          )}
          {hasRole('Admin') && data && (
            <>
              <span>{t('common.active')}</span>
              <Switch checked={data.status === 'Active'} loading={updateStatus.isPending} onChange={toggleStatus} />
            </>
          )}
        </Space>
      </Space>

      <Card>
        <Tabs
          activeKey={tabs.activeKey}
          onChange={tabs.onChange}
          items={[
            { key: 'profile', label: t('tabs.profile'), children: <ProfileTab investorId={investorId} /> },
            // A fixed-return account has no rate and no accrued profit, so the percentage tabs
            // would show nothing meaningful — it gets its own Investments/Withdrawals pair.
            ...(isFixed
              ? [
                  {
                    key: 'investments',
                    label: t('tabs.investments'),
                    children: <FixedInvestmentsTab partyType="Investor" partyId={investorId} canWrite={canWrite} />,
                  },
                  {
                    key: 'withdrawals',
                    label: t('tabs.withdrawals'),
                    children: <FixedWithdrawalsTab partyType="Investor" partyId={investorId} canWrite={canWrite} />,
                  },
                  {
                    key: 'ledger',
                    label: t('tabs.ledger'),
                    children: <FixedLedgerTab partyType="Investor" partyId={investorId} />,
                  },
                  {
                    key: 'receipts',
                    label: t('tabs.receipts'),
                    children: <FixedReceiptsTab partyType="Investor" partyId={investorId} />,
                  },
                ]
              : [
                  { key: 'investments', label: t('tabs.investments'), children: <InvestmentsTab investorId={investorId} /> },
                  { key: 'profit', label: t('tabs.profit'), children: <ProfitTab investorId={investorId} /> },
                  { key: 'withdrawals', label: t('tabs.withdrawals'), children: <WithdrawalsTab investorId={investorId} /> },
                  { key: 'ledger', label: t('tabs.ledger'), children: <LedgerTab investorId={investorId} /> },
                  { key: 'receipts', label: t('tabs.receipts'), children: <ReceiptsTab investorId={investorId} /> },
                ]),
          ]}
        />
      </Card>
    </>
  );
}
