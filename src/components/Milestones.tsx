import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { milestones, progressPercent, toggleMilestone } from '@/utils/milestones';
import type { PanelProps as Props } from './ProjectPanel';

export function Milestones({ project, side, onChange }: Props) {
  if (!['active', 'submitted', 'revision', 'completed'].includes(project.status)) return null;
  const editable = side === 'worker' && project.status === 'active';
  const percent = progressPercent(project);
  return (
    <View className="gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 font-bold text-slate-900 dark:text-white">Progres tahapan</Text>
        <Text className="font-bold tabular-nums text-lime-800 dark:text-primary">{percent}%</Text>
      </View>
      <View accessibilityRole="progressbar" accessibilityLabel="Progres tahapan"
        accessibilityValue={{ min: 0, max: 100, now: percent }}
        className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <View className="h-full rounded-full bg-lime-600 dark:bg-primary" style={{ width: `${percent}%` }} />
      </View>
      {project.status === 'active' && (
        <View>
          {milestones.map((label, index) => {
            const checked = project.completedSteps?.includes(index) ?? false;
            return (
              <Pressable key={label} accessibilityRole="checkbox" accessibilityLabel={label}
                accessibilityState={{ checked, disabled: !editable }} disabled={!editable}
                onPress={() => onChange(toggleMilestone(project, side, index))}
                className="min-h-11 flex-row items-center gap-2">
                <Ionicons name={checked ? 'checkmark-circle' : 'ellipse-outline'} size={22}
                  color={checked ? '#65a30d' : '#94a3b8'} />
                <Text className="flex-1 text-slate-700 dark:text-slate-200">{label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
