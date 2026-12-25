import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { EMPLOYER_NOTIFICATIONS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function EmployerNotificationsScreen() {
  const router = useRouter();
  const readNotificationIds = useAppStore((s) => s.readNotificationIds);
  const markNotificationsRead = useAppStore((s) => s.markNotificationsRead);
  const [unreadIds] = useState(() =>
    EMPLOYER_NOTIFICATIONS.filter((n) => n.unread && !readNotificationIds.includes(n.id)).map((n) => n.id),
  );

  useEffect(() => {
    markNotificationsRead(EMPLOYER_NOTIFICATIONS.filter((n) => n.unread).map((n) => n.id));
  }, [markNotificationsRead]);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>
      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Notifikasi</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Informasi pelamar, verifikasi tugas, dan saldo perusahaan Anda.
      </Text>

      <View className="mt-5 gap-3">
        {EMPLOYER_NOTIFICATIONS.map((n) => {
          const isUnread = unreadIds.includes(n.id);
          return (
            <Card key={n.id}>
              <View className="flex-row gap-3">
                <View className={`mt-1.5 h-2.5 w-2.5 rounded-full ${isUnread ? 'bg-red-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{n.title}</Text>
                  <Text className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-300">{n.desc}</Text>
                </View>
                <Text className="text-xs text-slate-400">{n.time}</Text>
              </View>
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}
