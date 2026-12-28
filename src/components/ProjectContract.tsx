import { Text } from 'react-native';
import { signProject } from '@/utils/projects';
import { formatRupiah } from '@/utils/format';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import type { PanelProps } from './ProjectPanel';

const date = (at: number) => new Date(at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

export function ProjectContract({ project, side, onChange }: PanelProps) {
  if (project.status === 'pending' || project.status === 'declined') return null;
  return (
    <Card className="gap-2">
      <Text className="text-base font-black text-slate-900 dark:text-white">Kontrak simulasi</Text>
      <Text className="text-sm text-slate-600 dark:text-slate-300">#{project.id}</Text>
      {project.status === 'agreed' ? (
        <Text className="leading-5 text-slate-700 dark:text-slate-200">
          Kedua pihak menyetujui cakupan di atas dengan total {formatRupiah(project.price)} dan maksimal {project.revisions} revisi.
          Waktu pengerjaan {project.days} hari dimulai setelah kedua pihak setuju.
        </Text>
      ) : project.dueAt && project.startedAt ? (
        <Text className="font-bold leading-6 text-lime-800 dark:text-primary">
          Mulai {date(project.startedAt)}{'\n'}Tenggat {date(project.dueAt)}
        </Text>
      ) : null}
      {(['employer', 'worker'] as const).map(key => {
        const signed = project.signatures?.[key];
        return (
          <Text key={key} className="text-slate-700 dark:text-slate-200">
            {project[key]} · {signed ? 'Setuju ' + date(signed) : 'Menunggu persetujuan'}
          </Text>
        );
      })}
      {project.status === 'agreed' && !project.signatures?.[side] && (
        <Button title="Saya setuju dengan kontrak" onPress={() => onChange(signProject(project, side))} />
      )}
    </Card>
  );
}
