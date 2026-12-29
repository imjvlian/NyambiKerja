import { ProjectReviews } from './ProjectReviews';
import { Approvals } from './Approvals';
import { Deliveries } from './Deliveries';
import { Milestones } from './Milestones';
import { ProjectContract } from './ProjectContract';
import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/Button';
import { Negotiation } from './Negotiation';
import { Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { formatRupiah } from '@/utils/format';
import { otherSide, statusLabels, type Project, type Side } from '@/utils/projects';

export interface PanelProps {
  project: Project;
  side: Side;
  onChange: (next: Project) => void;
}

export function ProjectPanel({ project, side: initial, onChange }: PanelProps) {
  const [simulated, setSide] = useState(initial);
  const admin = useAppStore(s => s.user?.role === 'admin');
  const canSimulate = admin && project.version === undefined;
  const side = canSimulate ? simulated : initial;
  const props = { project, side, onChange };
  return (
    <View className="gap-3">
      <Card className="gap-2">
        <Text className="text-sm font-bold text-lime-800 dark:text-primary">{statusLabels[project.status]}</Text>
        <Text className="text-xl font-black text-slate-900 dark:text-white">{project.title}</Text>
        <Text className="text-slate-600 dark:text-slate-300">{project.employer} · {project.worker}</Text>
        <Text className="font-bold text-slate-900 dark:text-white">
          {formatRupiah(project.price)} · {project.days} hari · {project.revisions} revisi
        </Text>
        <Text className="leading-5 text-slate-600 dark:text-slate-300">{project.scope}</Text>
        <Text className="mt-1 font-bold text-slate-900 dark:text-white">Kebutuhan proyek</Text>
        <Text selectable className="leading-5 text-slate-700 dark:text-slate-200">{project.brief}</Text>
      </Card>
      <View className="gap-2">
        <Text className="font-bold text-slate-900 dark:text-white">
          {side === initial ? 'Anda' : 'Simulasi'} · {side === 'worker' ? 'Freelancer' : 'Pemberi kerja'}
        </Text>
        {canSimulate && <Button title={side === initial ? 'Simulasikan pihak lain' : 'Kembali ke peran saya'}
          variant="outline" onPress={() => setSide(otherSide(side))} />}
      </View>
      <Negotiation key={side} {...props} />
      <ProjectContract key={side + 'ProjectContract'} {...props} />
      <Milestones key={side + 'Milestones'} {...props} />
      <Deliveries key={side + 'Deliveries'} {...props} />
      <Approvals key={side + 'Approvals'} {...props} />
      <ProjectReviews key={side + 'ProjectReviews'} {...props} />
    </View>
  );
}
