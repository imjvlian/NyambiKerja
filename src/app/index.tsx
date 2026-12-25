import { Text, View } from 'react-native';

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
      <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary">
        <Text className="text-2xl font-black text-slate-950">NK</Text>
      </View>
      <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">Nyambi Kerja</Text>
    </View>
  );
}
