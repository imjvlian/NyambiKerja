import { refreshInbox } from '@/lib/conversations';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { useChats } from '@/hooks/useChats';

export default function ChatInbox() {
  const { threads, employer, sync } = useChats();
  const [query, setQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const search = query.trim().toLowerCase();
  const unreadCount = threads.filter(thread => thread.unread).length;
  const results = threads.filter(thread => {
    if (unreadOnly && !thread.unread) return false;
    return !search || [thread.name, thread.jobTitle].some(value => value.toLowerCase().includes(search));
  });

  return (
    <View className="flex-1 bg-slate-50 px-5 pt-6 dark:bg-slate-950">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Percakapan</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: unreadOnly }}
          onPress={() => setUnreadOnly(!unreadOnly)} className="min-h-11 justify-center">
          <Text className={`rounded-full px-3 py-2 text-sm font-bold ${unreadOnly
            ? 'bg-primary text-slate-950' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>
            Belum dibaca ({unreadCount})
          </Text>
        </Pressable>
      </View>
      {sync === 'failed' && <Pressable accessibilityRole="button" className="min-h-11 justify-center" onPress={() => void refreshInbox()}>
        <Text className="font-semibold text-lime-800 dark:text-primary">Data chat belum diperbarui. Coba lagi</Text>
      </Pressable>}
      <View className="my-4 flex-row items-center gap-2 rounded-2xl border border-slate-200 bg-white pl-4 dark:border-slate-700 dark:bg-slate-900">
        <Ionicons name="search" size={19} color="#8491a5" />
        <TextInput accessibilityLabel="Cari percakapan" placeholder="Cari nama atau pekerjaan"
          placeholderTextColor="#8491a5" autoCorrect={false} returnKeyType="search" value={query}
          onChangeText={setQuery} className="min-h-12 flex-1 text-base text-slate-900 dark:text-white" />
        {!!query && (
          <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian"
            className="h-11 w-11 items-center justify-center" onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={20} color="#8491a5" />
          </Pressable>
        )}
      </View>
      <FlatList data={results} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-3 pb-8"
        ListEmptyComponent={
          <View className="items-center gap-2 py-10">
            <Ionicons name="chatbubbles-outline" size={38} color="#8491a5" />
            <Text className="text-center text-slate-600 dark:text-slate-300">
              {sync === 'loading' ? 'Memuat percakapan…' : search ? 'Percakapan tidak ditemukan.' : unreadOnly ? 'Semua pesan sudah dibaca.' : 'Belum ada percakapan.'}
            </Text>
            {(!!query || unreadOnly) && (
              <Pressable accessibilityRole="button" className="min-h-11 justify-center" onPress={() => {
                setQuery('');
                setUnreadOnly(false);
              }}>
                <Text className="font-bold text-lime-800 dark:text-primary">Tampilkan semua</Text>
              </Pressable>
            )}
          </View>
        }
        renderItem={({ item }) => {
          const last = item.messages.at(-1);
          const draft = item.draft.trim();
          return (
            <Pressable accessibilityRole="button" className="flex-row items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 active:opacity-70 dark:border-slate-800 dark:bg-slate-900"
              onPress={() => {
                Keyboard.dismiss();
                router.push({ pathname: employer ? '/(employer)/chat/[id]' : '/(jobseeker)/chat/[id]', params: { id: item.id } });
              }}>
              <View className="h-11 w-11 items-center justify-center rounded-full bg-lime-100 dark:bg-primary/15">
                <Text className="font-black text-lime-900 dark:text-primary">{item.initials}</Text>
              </View>
              <View className="flex-1 gap-1">
                <View className="flex-row items-center gap-2">
                  <Text numberOfLines={1} className="flex-1 font-bold text-slate-900 dark:text-white">{item.name}</Text>
                  <Text className="text-xs text-slate-600 dark:text-slate-400">{last?.time}</Text>
                  {item.unread && <View accessibilityLabel="Belum dibaca" className="h-2.5 w-2.5 rounded-full bg-lime-600 dark:bg-primary" />}
                </View>
                <Text numberOfLines={1} className="text-xs font-semibold text-slate-600 dark:text-slate-400">{item.jobTitle}</Text>
                <Text numberOfLines={1} className={item.unread ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}>
                  {draft ? <Text className="font-semibold text-amber-800 dark:text-amber-300">Draf · </Text> : last?.from === 'me' ? 'Anda · ' : ''}
                  {draft || last?.text || 'Mulai percakapan'}
                </Text>
              </View>
            </Pressable>
          );
        }} />
    </View>
  );
}
