import { Alert, Card, Col, Row, Skeleton, Statistic, Table, Tag, Typography } from 'antd';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useDashboard } from '../api/hooks';
import { errorMessage } from '../api/client';
import { date, money } from '../utils/format';
import type { RecentTransaction } from '../types';
import { useTranslation } from 'react-i18next';

const TYPE_COLOR: Record<string, string> = {
  Investment: 'blue',
  Withdrawal: 'orange',
  'Profit Payment': 'green',
};

export default function DashboardPage() {
  const { t } = useTranslation();
  const { data, isLoading, error } = useDashboard();

  if (error) return <Alert type="error" showIcon message={errorMessage(error)} />;
  if (isLoading || !data) return <Skeleton active paragraph={{ rows: 8 }} />;

  const kpis = [
    { title: t('dashboard.totalInvestors'), value: data.totalInvestors, suffix: `/ ${data.activeInvestors} active` },
    { title: t('finance.totalInvestment'), value: money(data.totalCapital), prefix: 'PKR' },
    { title: "Today's due profit", value: money(data.todayDueProfit), prefix: 'PKR' },
    { title: t('dashboard.paidThisMonth'), value: money(data.thisMonthPaidProfit), prefix: 'PKR' },
    { title: t('finance.totalProfit'), value: money(data.outstandingProfit), prefix: 'PKR' },
    { title: t('dashboard.investmentPlusDebt'), value: money(data.totalCapitalPlusLiabilities), prefix: 'PKR' },
  ];

  // Fixed-return money sits in its own section: it is an agreed total being drawn down, not a
  // balance that accrues, so it must not be folded into the KPIs above.
  const fixedBooks = [
    { title: t('dashboard.fixedInvestorsIn'), summary: data.fixedInvestors, settledLabel: 'Paid out' },
    { title: t('dashboard.fixedDealersOut'), summary: data.fixedDealers, settledLabel: 'Received back' },
  ];
  const hasFixed = fixedBooks.some((b) => b.summary.accounts > 0);

  return (
    <>
      <Typography.Title level={3}>Investment Dashboard</Typography.Title>

      <Row gutter={[16, 16]}>
        {kpis.map((kpi) => (
          <Col key={kpi.title} xs={24} sm={12} lg={8} xl={4}>
            <Card>
              <Statistic
                title={kpi.title}
                value={kpi.value}
                prefix={kpi.prefix}
                suffix={kpi.suffix}
                valueStyle={{ fontSize: 20 }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {hasFixed && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          {fixedBooks.map((book) => (
            <Col key={book.title} xs={24} lg={12}>
              <Card
                size="small"
                title={book.title}
                extra={
                  book.summary.overdueCount > 0 ? (
                    <Tag color="red">{book.summary.overdueCount} overdue</Tag>
                  ) : (
                    <Tag>{book.summary.accounts} account{book.summary.accounts === 1 ? '' : 's'}</Tag>
                  )
                }
              >
                <Row gutter={[8, 12]}>
                  <Col xs={12} md={6}>
                    <Statistic
                      title="Investment"
                      value={money(book.summary.totalInvested)}
                      valueStyle={{ fontSize: 16 }}
                    />
                  </Col>
                  <Col xs={12} md={6}>
                    <Statistic
                      title="Return Agreed Amount"
                      value={money(book.summary.totalReturnAgreed)}
                      valueStyle={{ fontSize: 16 }}
                    />
                  </Col>
                  <Col xs={12} md={6}>
                    <Statistic
                      title={book.settledLabel}
                      value={money(book.summary.totalWithdrawn)}
                      valueStyle={{ fontSize: 16 }}
                    />
                  </Col>
                  <Col xs={12} md={6}>
                    <Statistic
                      title={t('finance.remaining')}
                      value={money(book.summary.totalRemaining)}
                      valueStyle={{ fontSize: 16, color: book.summary.totalRemaining > 0 ? '#FF0000' : '#3EB780' }}
                    />
                  </Col>
                </Row>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Card title={t('dashboard.profitPaid12')} style={{ marginTop: 16 }}>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={data.monthlyPaidProfit} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} />
              <YAxis tickFormatter={(v: number) => money(v)} width={90} tickLine={false} />
              <Tooltip formatter={(v: number) => `PKR ${money(v)}`} />
              <Bar dataKey="amount" fill="#FE9F43" radius={[4, 4, 0, 0]} name="Profit paid" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title={t('dashboard.capitalInOut12')} style={{ marginTop: 16 }}>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={data.monthlyCapitalFlow} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} />
              <YAxis tickFormatter={(v: number) => money(v)} width={90} tickLine={false} />
              <Tooltip formatter={(v: number) => `PKR ${money(v)}`} />
              <Legend />
              <Bar dataKey="given" fill="#FE9F43" radius={[4, 4, 0, 0]} name="Capital paid in" />
              <Bar dataKey="received" fill="#092C4C" radius={[4, 4, 0, 0]} name="Capital taken back" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title={t('party.recentTransactions')} style={{ marginTop: 16 }}>
        <Table<RecentTransaction>
          dataSource={data.recentTransactions}
          rowKey={(row, index) => `${row.investorCode}-${row.date}-${index}`}
          pagination={false}
          size="small"
          scroll={{ x: 'max-content' }}
          columns={[
            { title: t('common.date'), dataIndex: 'date', render: date },
            {
              title: t('common.type'),
              dataIndex: 'type',
              render: (value: string) => <Tag color={TYPE_COLOR[value] ?? 'default'}>{value}</Tag>,
            },
            { title: t('table.code'), dataIndex: 'investorCode' },
            { title: 'Investor', dataIndex: 'investorName' },
            { title: t('common.amount'), dataIndex: 'amount', align: 'right', render: money },
          ]}
        />
      </Card>
    </>
  );
}
