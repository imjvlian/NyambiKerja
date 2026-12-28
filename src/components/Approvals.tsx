import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { remainingRevisions, reviewDelivery } from '@/utils/approvals';
import type { PanelProps as Props } from './ProjectPanel';

export function Approvals(props: Props) {
  const { project, side } = props;
  const latest = project.deliveries?.at(-1);
  if (!latest) return null;
  if (project.status === 'completed' && latest.reviewedAt != null) {
    return (
      <Text selectable className="font-semibold text-lime-800 dark:text-primary">
        Hasil disetujui · {new Date(latest.reviewedAt).toLocaleString('id-ID')}
      </Text>
    );
  }
  if (project.status !== 'submitted') return null;
  if (side === 'worker') {
    return <Text className="text-slate-600 dark:text-slate-300">Menunggu pemeriksaan pemberi kerja.</Text>;
  }
  return <ReviewForm key={project.id + '-' + latest.submittedAt} {...props} />;
}

function ReviewForm({ project, side, onChange }: Props) {
  const [choice, setChoice] = useState<'approve' | 'revise'>();
  const [reason, setReason] = useState('');
  const remaining = remainingRevisions(project);

  return (
    <View className="gap-3">
      <Text className="text-sm text-slate-600 dark:text-slate-300">
        {remaining ? `Sisa revisi ${remaining} dari ${project.revisions}` : 'Tidak ada sisa revisi dalam kontrak ini.'}
      </Text>
      {!choice && (
        <>
          <Button title="Setujui hasil" onPress={() => setChoice('approve')} />
          {remaining > 0 && <Button title="Minta revisi" variant="outline" onPress={() => setChoice('revise')} />}
        </>
      )}
      {choice === 'approve' && (
        <>
          <Text className="text-slate-700 dark:text-slate-200">
            Setelah disetujui, kontrak selesai dan Anda tidak dapat meminta revisi lagi.
          </Text>
          <Button title="Setujui dan selesaikan" onPress={() => onChange(reviewDelivery(project, side, { type: 'approve' }))} />
        </>
      )}
      {choice === 'revise' && (
        <>
          <Input label="Alasan revisi" value={reason} onChangeText={setReason} multiline numberOfLines={3}
            placeholder="Bagian mana yang perlu diperbaiki?" />
          <Text className="text-slate-600 dark:text-slate-300">{reason.trim().length}/500 karakter</Text>
          <Button title="Kirim permintaan revisi" disabled={!reason.trim() || reason.trim().length > 500}
            onPress={() => onChange(reviewDelivery(project, side, { type: 'revise', reason }))} />
        </>
      )}
      {!!choice && <Button title="Batal" variant="outline" onPress={() => setChoice(undefined)} />}
    </View>
  );
}
