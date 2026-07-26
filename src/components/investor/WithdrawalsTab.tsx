import { DownloadOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { Button, DatePicker, Form, Input, InputNumber, Modal, Select, Space, Table, message } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { downloadFile, errorMessage } from '../../api/client';
import { useAddWithdrawal, useInvestments, useWithdrawals } from '../../api/hooks';
import { useAuth } from '../../context/AuthContext';
import type { Withdrawal } from '../../types';
import { apiDate, date, money } from '../../utils/format';

export default function WithdrawalsTab({ investorId }: { investorId: number }) {
  const { data, isLoading } = useWithdrawals(investorId);
  const { data: investments } = useInvestments(investorId);
  const { canWrite } = useAuth();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const addWithdrawal = useAddWithdrawal(investorId);

  // Only tranches with principal left can be drawn against.
  const options = (investments ?? [])
    .filter((i) => i.remainingAmount > 0)
    .map((i) => ({
      value: i.id,
      label: `#${i.id} — ${date(i.investmentDate)} — remaining ${money(i.remainingAmount)}`,
    }));

  const onFinish = async (values: Record<string, unknown>) => {
    try {
      await addWithdrawal.mutateAsync({
        ...values,
        withdrawalDate: apiDate(values.withdrawalDate as dayjs.Dayjs),
      });
      message.success('Withdrawal recorded.');
      form.resetFields();
      setOpen(false);
    } catch (err) {
      message.error(errorMessage(err));
    }
  };

  return (
    <>
      {canWrite && (
        <Space style={{ marginBottom: 16 }}>
          <Button
            danger
            type="primary"
            icon={<MinusCircleOutlined />}
            onClick={() => setOpen(true)}
            disabled={options.length === 0}
          >
            Withdraw principal
          </Button>
        </Space>
      )}

      <Table<Withdrawal>
        rowKey="id"
        loading={isLoading}
        dataSource={data ?? []}
        scroll={{ x: 'max-content' }}
        columns={[
          { title: '#', dataIndex: 'id', width: 70 },
          { title: 'Date', dataIndex: 'withdrawalDate', render: date },
          { title: 'From tranche', dataIndex: 'investmentId', render: (v: number) => `#${v}` },
          { title: 'Amount', dataIndex: 'amount', align: 'right', render: money },
          { title: 'Remaining in tranche', dataIndex: 'remainingAmount', align: 'right', render: money },
          { title: 'Reason', dataIndex: 'reason', render: (v: string | null) => v ?? '—' },
          {
            title: 'Receipt',
            render: (_, row) => (
              <Button
                type="link"
                size="small"
                icon={<DownloadOutlined />}
                onClick={() =>
                  downloadFile(`/receipts/withdrawal/${row.id}`, `withdrawal_receipt_${row.id}.pdf`).catch((err) =>
                    message.error(errorMessage(err)),
                  )
                }
              >
                PDF
              </Button>
            ),
          },
        ]}
      />

      <Modal
        title="Withdraw principal"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={addWithdrawal.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onFinish} preserve={false} initialValues={{ withdrawalDate: dayjs() }}>
          <Form.Item name="investmentId" label="Investment tranche" rules={[{ required: true }]}>
            <Select options={options} placeholder="Select a tranche" />
          </Form.Item>
          <Form.Item
            name="amount"
            label="Amount (PKR)"
            rules={[{ required: true }, { type: 'number', min: 0.01, message: 'Amount must be greater than zero.' }]}
          >
            <InputNumber min={0.01} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="withdrawalDate" label="Withdrawal date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} disabledDate={(d) => d.isAfter(dayjs(), 'day')} />
          </Form.Item>
          <Form.Item name="reason" label="Reason">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
