import { Alert, Keyboard, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { addSkills, skillLevels, toggleLevel, type Skill } from '@/utils/skills';

interface Props {
  skills: Skill[];
  onChange: (items: Skill[]) => void;
  pending: string;
  onPending: (text: string) => void;
}

export function SkillEditor({ skills, onChange, pending, onPending }: Props) {
  function add() {
    if (!pending.replace(/,/g, '').trim()) return Alert.alert('Isi nama keahlian.');
    const next = addSkills(skills, pending);
    if (next.length === skills.length) return Alert.alert('Keahlian sudah ada di daftar.');
    onChange(next);
    onPending('');
    Keyboard.dismiss();
  }

  return (
    <View className="gap-3">
      <View className="flex-row items-end gap-2">
        <View className="flex-1">
          <Input label="Tambah keahlian" placeholder="Contoh Excel, desain grafis"
            value={pending} onChangeText={onPending} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Tambahkan ke daftar"
          onPress={add} className="h-[52px] w-[52px] items-center justify-center rounded-xl bg-primary">
          <Ionicons name="add" size={24} color="#020617" />
        </Pressable>
      </View>
      <Text className="text-sm text-slate-600 dark:text-slate-300">
        Pisahkan keahlian dengan koma. Ketuk tingkat penguasaan untuk memilih atau membatalkannya.
      </Text>
      {skills.map(({ name, level }) => (
        <View key={name} className="rounded-2xl border border-slate-200 px-3 pb-2 dark:border-slate-800 dark:bg-slate-900">
          <View className="flex-row items-center">
            <Text className="flex-1 text-base font-bold text-slate-900 dark:text-white">{name}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={'Hapus keahlian ' + name}
              onPress={() => onChange(skills.filter(item => item.name !== name))}
              className="h-11 w-11 items-end justify-center">
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
            </Pressable>
          </View>
          <View className="flex-row flex-wrap gap-1">
            {skillLevels.map(value => (
              <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: level === value }}
                accessibilityLabel={name + ', ' + value} onPress={() => onChange(toggleLevel(skills, name, value))}
                className={`min-h-[44px] min-w-[48px] grow items-center justify-center rounded-lg px-2 ${level === value ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
                <Text className={`text-xs font-bold ${level === value ? 'text-slate-950' : 'text-slate-700 dark:text-slate-200'}`}>{value}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
