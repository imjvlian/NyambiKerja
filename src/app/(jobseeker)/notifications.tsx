import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useJobAlertItems } from '@/hooks/useJobAlerts';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { NOTIFICATIONS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function NotificationsScreen() {
  const alerts = useJobAlertItems();
  const markNotificationsRead = useAppStore((s) => s.markNotificationsRead);
  const [unreadIds, setUnreadIds] = useState<string[]>([]);

  useFocusEffect(useCallback(() => {
    const read = useAppStore.getState().readNotificationIds;
    const unread = [
      ...alerts.map(({ id }) => id),
      ...NOTIFICATIONS.filter((n) => n.unread).map((n) => n.id),
    ].filter((id) => !read.includes(id));
    setUnreadIds(unread);
    if (unread.length) markNotificationsRead(unread);
  }, [alerts, markNotificationsRead]));

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <ScreenHeading title="Notifikasi" />
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Kabar terbaru tentang lowongan, lamaran, imbalan, dan tugas di sekitar Anda.
      </Text>

      <View className="mt-5 gap-3">
        {alerts.map(({ id, job }) => (
          <Pressable key={id} accessibilityRole="button"
            onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}>
            <Card>
              <View className="flex-row gap-3">
                <View className={`mt-1.5 h-2.5 w-2.5 rounded-full ${unreadIds.includes(id) ? 'bg-red-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                <View className="flex-1">
                  <Text className="text-xs font-bold text-slate-500 dark:text-slate-300">Pencarian tersimpan</Text>
                  <Text className="mt-1 font-bold text-slate-900 dark:text-white">{job.title}</Text>
                  <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">{job.company} · {job.location}</Text>
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
        {NOTIFICATIONS.map((n) => {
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
