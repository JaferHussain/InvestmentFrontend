import { UploadOutlined } from '@ant-design/icons';
import { Button, Upload, message } from 'antd';
import type { RcFile } from 'antd/es/upload';
import { useTranslation } from 'react-i18next';
import { errorMessage } from '../../api/client';
import TransactionImageLink from '../investor/TransactionImageLink';

interface Props {
  /** Whether proof is already on file for this row. */
  exists: boolean;
  /** Shown as the modal heading when viewing. */
  title: string;
  fetchUrl: () => Promise<string>;
  /** Sends the chosen file; the caller supplies the right mutation for its row type. */
  onUpload: (file: RcFile) => Promise<unknown>;
  /** Upload is hidden for read-only viewers, who can still open an existing proof. */
  canUpload: boolean;
}

/**
 * One "Transaction proof" table cell: opens the image when there is one, offers an upload when
 * there is not.
 *
 * Previously the transaction tabs rendered a bare "—" for rows saved without proof, so the only way
 * to attach one afterwards was through the Receipts tab. This puts the same action on the row where
 * the gap is actually noticed.
 *
 * The API refuses to replace proof that already exists, which is why this is either/or rather than
 * offering a re-upload: overwriting would discard the original evidence for a money movement.
 */
export default function TransactionProofCell({ exists, title, fetchUrl, onUpload, canUpload }: Props) {
  const { t } = useTranslation();

  if (exists) return <TransactionImageLink exists title={title} fetchUrl={fetchUrl} />;
  if (!canUpload) return <TransactionImageLink exists={false} title={title} fetchUrl={fetchUrl} />;

  /** LIST_IGNORE stops antd rendering its own file list under the button. */
  const beforeUpload = async (file: RcFile) => {
    try {
      await onUpload(file);
      message.success(t('messages.proofUploaded'));
    } catch (err) {
      message.error(errorMessage(err));
    }
    return Upload.LIST_IGNORE;
  };

  return (
    <Upload accept=".jpg,.jpeg,.png,.webp" showUploadList={false} beforeUpload={beforeUpload}>
      <Button type="link" size="small" icon={<UploadOutlined />}>
        {t('common.upload')}
      </Button>
    </Upload>
  );
}
