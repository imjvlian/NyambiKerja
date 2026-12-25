import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { NOTIFICATIONS } from '@/data/mock';

export default function NotificationsScreen() {
  const router = useRouter();
  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>
      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Notifikasi</Text>
      <View className="mt-5 gap-3">
        {NOTIFICATIONS.map((n) => (
          <Card key={n.id}>
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="font-bold text-slate-900 dark:text-white">{n.title}</Text>
                <Text className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-300">{n.desc}</Text>
              </View>
              <Text className="text-xs text-slate-400">{n.time}</Text>
            </View>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}
