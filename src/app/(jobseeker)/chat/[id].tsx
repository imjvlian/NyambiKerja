import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Input } from '@/components/ui/Input';
import { CONVERSATIONS } from '@/data/mock';
import type { ChatMessage } from '@/types';

export default function ChatRoomScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const conv = CONVERSATIONS.find((c) => c.id === id);
  const [messages, setMessages] = useState<ChatMessage[]>(conv?.messages ?? []);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<any>(null);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
    };
  }, []);

  if (!conv) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
        <Text className="text-base text-slate-500">Percakapan tidak ditemukan.</Text>
      </View>
    );
  }

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((m) => [...m, { id: `m-${Date.now()}`, from: 'me', text, time: 'Baru saja' }]);
    setDraft('');
    replyTimer.current = setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          id: `m-${Date.now()}-r`,
          from: 'them',
          text: 'Terima kasih atas pesan Anda. Tim kami akan meninjau dan membalas secepatnya.',
          time: 'Baru saja',
        },
      ]);
    }, 1200);
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-50 dark:bg-slate-950">
      <View className="flex-row items-center gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <Pressable onPress={() => router.back()}>
          <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
        </Pressable>
        <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/25 dark:bg-primary/15">
          <Text className="text-sm font-black text-slate-900 dark:text-primary">{conv.initials}</Text>
        </View>
        <View>
          <Text className="font-bold text-slate-900 dark:text-white">{conv.company}</Text>
          <Text className="text-xs text-slate-500 dark:text-slate-300">{conv.jobTitle}</Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        contentContainerClassName="gap-2 px-5 py-4">
        {messages.map((msg) =>
          msg.from === 'me' ? (
            <View key={msg.id} className="max-w-[80%] self-end rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5">
              <Text className="text-sm leading-5 text-slate-950">{msg.text}</Text>
              <Text className="mt-1 text-right text-[10px] font-semibold text-slate-700">{msg.time}</Text>
            </View>
          ) : (
            <View
              key={msg.id}
              className="max-w-[80%] self-start rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <Text className="text-sm leading-5 text-slate-800 dark:text-slate-100">{msg.text}</Text>
              <Text className="mt-1 text-[10px] text-slate-400">{msg.time}</Text>
            </View>
          ),
        )}
      </ScrollView>

      <View className="flex-row items-end gap-2 border-t border-slate-200 bg-white px-3 py-3 dark:border-slate-800 dark:bg-slate-900">
        <View className="flex-1">
          <Input value={draft} onChangeText={setDraft} placeholder="Tulis pesan..." />
        </View>
        <Pressable
          onPress={send}
          accessibilityLabel="Kirim pesan"
          className={`h-[52px] w-[52px] items-center justify-center rounded-xl bg-primary active:opacity-80 ${draft.trim() ? '' : 'opacity-40'}`}>
          <Text className="text-lg font-black text-slate-950">➤</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
