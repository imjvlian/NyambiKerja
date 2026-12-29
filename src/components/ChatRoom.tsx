import { refreshInbox } from '@/lib/conversations';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { FlatList, KeyboardAvoidingView, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackButton from '@/components/BackButton';
import { useChats } from '@/hooks/useChats';
import type { ChatMessage } from '@/types';

export default function ChatRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { threads, connected, sync, markRead, setDraft, send } = useChats();
  const thread = threads.find(item => item.id === id);
  const unread = thread?.unread;
  const latest = thread?.messages.at(-1)?.id;
  const messages = useMemo(() => thread?.messages.slice().reverse() ?? [], [thread?.messages]);
  const list = useRef<FlatList<ChatMessage>>(null);
  const insets = useSafeAreaInsets();

  useFocusEffect(useCallback(() => {
    if (unread && latest) markRead(id);
  }, [id, unread, markRead, latest]));

  if (!thread) {
    return (
      <View className="flex-1 bg-slate-50 p-5 dark:bg-slate-950">
        <BackButton className="h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800" />
        <Text className="mt-6 text-center text-slate-600 dark:text-slate-300">{sync === 'loading' ? 'Memuat percakapan…' : 'Percakapan tidak ditemukan.'}</Text>
      </View>
    );
  }

  const canSend = !!thread.draft.trim() && thread.draft.length <= 2000;
  return (
    <KeyboardAvoidingView key={id} behavior="padding" keyboardVerticalOffset={insets.top}
      className="flex-1 bg-slate-50 dark:bg-slate-950">
      <View className="flex-row items-center gap-3 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
        <BackButton className="h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800" />
        <View className="flex-1">
          <Text numberOfLines={1} className="text-base font-black text-slate-900 dark:text-white">{thread.name}</Text>
          <Text numberOfLines={1} className="text-sm text-slate-600 dark:text-slate-300">{thread.jobTitle}</Text>
        </View>
      </View>
      <Text onPress={connected ? () => void refreshInbox() : undefined} className="px-5 py-3 text-center text-xs text-slate-600 dark:text-slate-400">
        {connected ? sync === 'failed' ? 'Koneksi terganggu · Ketuk untuk memuat ulang' : 'Percakapan privat · Muat ulang' : 'Simulasi lokal · Balasan otomatis'}
      </Text>
      <FlatList ref={list} data={messages} inverted className="flex-1" contentContainerClassName="gap-3 px-5 py-3"
        keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text className="text-center text-slate-600 dark:text-slate-300">Kirim pesan pertama Anda.</Text>}
        renderItem={({ item }) => {
          const mine = item.from === 'me';
          return (
            <View className={`max-w-[85%] gap-1 rounded-2xl px-4 py-3 ${mine
              ? 'self-end rounded-br-sm bg-primary'
              : 'self-start rounded-bl-sm border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
              <Text selectable className={`text-base leading-6 ${mine ? 'text-slate-950' : 'text-slate-900 dark:text-white'}`}>{item.text}</Text>
              <Text className={`self-end text-xs ${mine ? 'text-slate-700' : 'text-slate-500 dark:text-slate-400'}`}>{item.time}</Text>
            </View>
          );
        }} />
      <View className="flex-row items-end gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-800">
        <TextInput multiline value={thread.draft} onChangeText={text => setDraft(id, text)} maxLength={2000}
          accessibilityLabel="Isi pesan" placeholder="Tulis pesan" placeholderTextColor="#8491a5"
          className="max-h-32 min-h-12 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
        <Pressable accessibilityRole="button" accessibilityLabel="Kirim pesan" accessibilityState={{ disabled: !canSend }}
          disabled={!canSend} className={`h-12 w-12 items-center justify-center rounded-full bg-primary ${canSend ? 'active:opacity-70' : 'opacity-40'}`}
          onPress={() => {
            send(id);
            list.current?.scrollToOffset({ offset: 0, animated: true });
          }}>
          <Ionicons name="send" size={21} color="#020617" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
