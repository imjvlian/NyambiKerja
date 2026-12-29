import { Text, View } from 'react-native';
import BackButton from '@/components/BackButton';

export function ScreenHeading({ title }: { title: string }) {
  return (
    <View className="mb-2 flex-row items-center gap-3">
      <BackButton className="h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800" />
      <Text className="flex-1 text-xl font-black text-slate-900 dark:text-white">{title}</Text>
    </View>
  );
}
