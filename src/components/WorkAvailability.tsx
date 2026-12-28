import { useProfileSave } from '@/hooks/useProfileSave';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { availabilityLabels, type Availability } from '@/types';
import { useAppStore } from '@/store/useAppStore';

export function WorkAvailability() {
  const saved = useAppStore(s => s.user?.availability);
  const { commit, saving } = useProfileSave();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(saved);

  return (
    <View className="mt-2">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: editing }}
        onPress={() => { setDraft(saved); setEditing(!editing); }}
        className="min-h-[44px] flex-row items-center gap-2 self-start">
        <Ionicons name="ellipse" size={10} color={saved === 'ready' ? '#16A34A' : saved === 'open' ? '#0EA5E9' : '#8492A6'} />
        <Text className="shrink font-semibold text-slate-700 dark:text-slate-200">
          {saved ? availabilityLabels[saved] : 'Atur status kerja'}
        </Text>
        <Ionicons name={editing ? 'chevron-up' : 'chevron-down'} color="#8492A6" size={15} />
      </Pressable>
      {editing && (
        <View className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-slate-900">
          <Text className="mb-1 text-sm text-slate-600 dark:text-slate-300">Status untuk profil publik</Text>
          {([...Object.keys(availabilityLabels), undefined] as (Availability | undefined)[]).map(option => (
            <Pressable key={option ?? 'hidden'} accessibilityRole="radio" accessibilityState={{ checked: draft === option }}
              onPress={() => setDraft(option)} className="min-h-[44px] flex-row items-center gap-3">
              <Ionicons name={draft === option ? 'radio-button-on' : 'radio-button-off'} size={20}
                color={draft === option ? '#65A30D' : '#8492A6'} />
              <Text className="flex-1 font-semibold text-slate-900 dark:text-white">
                {option ? availabilityLabels[option] : 'Sembunyikan status'}
              </Text>
            </Pressable>
          ))}
          <View className="mt-2 flex-row gap-2">
            <Pressable accessibilityRole="button" onPress={() => setEditing(false)}
              className="min-h-[44px] flex-1 items-center justify-center">
              <Text className="font-bold text-slate-600 dark:text-slate-300">Batal</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={saving} onPress={async () => { if (await commit({ availability: draft })) setEditing(false); }}
              className="min-h-[44px] flex-1 items-center justify-center rounded-xl bg-primary">
              <Text className="font-bold text-slate-950">Simpan</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
