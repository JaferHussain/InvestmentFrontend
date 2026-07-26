import { DownloadOutlined } from '@ant-design/icons';
import { Alert, Button, Card, DatePicker, Space, Tabs, Typography, message } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { downloadFile, errorMessage } from '../api/client';
import InvestmentsTab from '../components/investor/InvestmentsTab';
import LedgerTab from '../components/investor/LedgerTab';
import ProfileTab from '../components/investor/ProfileTab';
import ProfitTab from '../components/investor/ProfitTab';
import ReceiptsTab from '../components/investor/ReceiptsTab';
import { useAuth } from '../context/AuthContext';
import { apiDate } from '../utils/format';

/**
 * Read-only portfolio view for investor-role logins. The write buttons inside the shared tabs are
 * hidden by `canWrite`, and the API rejects investor writes regardless of what the UI shows.
 */
export default function InvestorPortalPage() {
  const { user } = useAuth();
  const investorId = user?.investorId ?? 0;
  const [range, setRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([dayjs().startOf('year'), dayjs()]);

  if (!investorId) {
    return <Alert type="error" showIcon message="This account is not linked to an investor record." />;
  }

  const downloadStatement = () =>
    downloadFile(
      `/reports/investor-statement/${investorId}?from=${apiDate(range[0])}&to=${apiDate(range[1])}&format=pdf`,
      'statement.pdf',
    ).catch((err) => message.error(errorMessage(err)));

  return (
    <>
      <Typography.Title level={3}>My Portfolio</Typography.Title>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <span>Statement period:</span>
          <DatePicker.RangePicker
            value={range}
            allowClear={false}
            onChange={(values) => values && setRange(values as [dayjs.Dayjs, dayjs.Dayjs])}
          />
          <Button type="primary" icon={<DownloadOutlined />} onClick={downloadStatement}>
            Download statement (PDF)
          </Button>
        </Space>
      </Card>

      <Card>
        <Tabs
          defaultActiveKey="ledger"
          items={[
            { key: 'ledger', label: 'Ledger', children: <LedgerTab investorId={investorId} /> },
            { key: 'investments', label: 'My investments', children: <InvestmentsTab investorId={investorId} /> },
            { key: 'profit', label: 'Profit', children: <ProfitTab investorId={investorId} /> },
            { key: 'receipts', label: 'Receipts', children: <ReceiptsTab investorId={investorId} /> },
            { key: 'profile', label: 'Profile', children: <ProfileTab investorId={investorId} /> },
          ]}
        />
      </Card>
    </>
  );
}
