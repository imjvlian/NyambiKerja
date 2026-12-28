import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useNotices } from '@/hooks/useNotices';
import type { Category } from '@/utils/notices';

const icons = {
  Chat: 'chatbubble-outline', Lamaran: 'document-text-outline', Proyek: 'briefcase-outline',
  Lowongan: 'search-outline', Tugas: 'checkbox-outline', Saldo: 'wallet-outline',
} as const;

export default function NoticeCenter() {
  const { items, unreadCount, markRead } = useNotices();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [category, setCategory] = useState<Category | 'Semua'>('Semua');
  const categories = [...new Set(items.map(item => item.category))];
  const active = category !== 'Semua' && categories.includes(category) ? category : 'Semua';
  const visible = items.filter(item => (!unreadOnly || item.unread) && (active === 'Semua' || item.category === active));
  const filters = ['Semua', ...categories] as const;

  return (
    <View className="flex-1 bg-slate-50 pt-6 dark:bg-slate-950">
      <View className="px-5">
        <ScreenHeading title="Notifikasi" />
        <View className="flex-row flex-wrap items-center justify-between gap-x-2">
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: unreadOnly }}
            onPress={() => setUnreadOnly(!unreadOnly)} className="min-h-11 flex-row items-center gap-2">
            <Ionicons name={unreadOnly ? 'checkbox' : 'square-outline'} size={20} color={unreadOnly ? '#65a30d' : '#94a3b8'} />
            <Text className="font-semibold text-slate-800 dark:text-slate-200">Belum dibaca ({unreadCount})</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={!unreadCount} accessibilityState={{ disabled: !unreadCount }}
            onPress={() => markRead(items)} className="min-h-11 justify-center">
            <Text className={unreadCount ? 'font-bold text-lime-800 dark:text-primary' : 'text-slate-500 dark:text-slate-400'}>
              Tandai semua dibaca
            </Text>
          </Pressable>
        </View>
      </View>
      <View className="mb-2">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-5">
          {filters.map(label => (
            <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: label === active }}
              onPress={() => setCategory(label)} className="min-h-11 justify-center">
              <Text className={`rounded-full px-4 py-2 text-sm font-bold ${label === active
                ? 'bg-primary text-slate-950' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>
                {label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <FlatList data={visible} keyExtractor={item => item.id} contentContainerClassName="gap-3 px-5 pb-12"
        ListEmptyComponent={<Text className="mt-10 text-center text-slate-600 dark:text-slate-300">
          {unreadOnly ? 'Tidak ada notifikasi yang belum dibaca.' : 'Belum ada notifikasi.'}
        </Text>}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" className="active:opacity-70"
            onPress={() => { markRead([item]); router.push(item.href); }}>
            <Card className="gap-2">
              <View className="flex-row flex-wrap items-center gap-2">
                <Ionicons name={icons[item.category]} size={16} color={item.unread ? '#65a30d' : '#94a3b8'} />
                <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {item.category === 'Lowongan' ? 'Pencarian tersimpan' : item.category}{item.example ? ' · Contoh' : ''}
                </Text>
                {item.unread && <Text className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-slate-950">Baru</Text>}
                <Text className="ml-auto text-xs text-slate-500 dark:text-slate-400">{item.time}</Text>
              </View>
              <Text className="text-base font-bold text-slate-900 dark:text-white">{item.title}</Text>
              <Text className="leading-5 text-slate-600 dark:text-slate-300">{item.desc}</Text>
            </Card>
          </Pressable>
        )} />
    </View>
  );
}
