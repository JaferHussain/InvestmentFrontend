import { EditOutlined } from '@ant-design/icons';
import { Button, Descriptions, Form, Input, Modal, Skeleton, Tag, message } from 'antd';
import { useState } from 'react';
import { errorMessage } from '../../api/client';
import { useInvestor, useUpdateInvestor } from '../../api/hooks';
import { useAuth } from '../../context/AuthContext';
import { dateTime } from '../../utils/format';

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const MOBILE_PATTERN = /^03\d{2}-\d{7}$/;

export default function ProfileTab({ investorId }: { investorId: number }) {
  const { data, isLoading } = useInvestor(investorId);
  const { canWrite } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm();
  const update = useUpdateInvestor(investorId);

  if (isLoading || !data) return <Skeleton active />;

  const onFinish = async (values: Record<string, unknown>) => {
    try {
      await update.mutateAsync(values);
      message.success('Investor updated.');
      setEditing(false);
    } catch (err) {
      message.error(errorMessage(err));
    }
  };

  return (
    <>
      <Descriptions
        bordered
        column={{ xs: 1, sm: 1, md: 2 }}
        size="small"
        extra={
          canWrite && (
            <Button
              icon={<EditOutlined />}
              onClick={() => {
                form.setFieldsValue(data);
                setEditing(true);
              }}
            >
              Edit
            </Button>
          )
        }
      >
        <Descriptions.Item label="Investor code">{data.investorCode}</Descriptions.Item>
        <Descriptions.Item label="Status">
          <Tag color={data.status === 'Active' ? 'green' : 'default'}>{data.status}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Full name">{data.fullName}</Descriptions.Item>
        <Descriptions.Item label="Father's name">{data.fatherName ?? '—'}</Descriptions.Item>
        <Descriptions.Item label="Mobile">{data.mobile ?? '—'}</Descriptions.Item>
        <Descriptions.Item label="CNIC">{data.cnic ?? '—'}</Descriptions.Item>
        <Descriptions.Item label="Bank / wallet">{data.bankAccount ?? '—'}</Descriptions.Item>
        <Descriptions.Item label="Login username">{data.username ?? '—'}</Descriptions.Item>
        <Descriptions.Item label="Address" span={2}>
          {data.address ?? '—'}
        </Descriptions.Item>
        <Descriptions.Item label="Created">{dateTime(data.createdAt)}</Descriptions.Item>
        <Descriptions.Item label="Last updated">{dateTime(data.updatedAt)}</Descriptions.Item>
      </Descriptions>

      <Modal
        title="Edit investor"
        open={editing}
        onCancel={() => setEditing(false)}
        onOk={() => form.submit()}
        confirmLoading={update.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onFinish} preserve={false}>
          <Form.Item name="fullName" label="Full name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="fatherName" label="Father's name">
            <Input />
          </Form.Item>
          <Form.Item name="mobile" label="Mobile" rules={[{ pattern: MOBILE_PATTERN, message: 'Format: 03XX-XXXXXXX' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="cnic" label="CNIC" rules={[{ pattern: CNIC_PATTERN, message: 'Format: XXXXX-XXXXXXX-X' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="bankAccount" label="Bank / wallet">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
