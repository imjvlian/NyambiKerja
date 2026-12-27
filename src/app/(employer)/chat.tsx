import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EMPLOYER_CONVERSATIONS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function ChatListScreen() {
  const router = useRouter();
  const readChatIds = useAppStore((s) => s.readChatIds);
  const markChatRead = useAppStore((s) => s.markChatRead);

  return (
    <ScrollView className="flex-1 bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <Text className="text-xl font-black text-slate-100">Percakapan</Text>
      <Text className="mt-1 text-sm text-slate-400">
        Komunikasi dengan pekerja mengenai lamaran dan tugas.
      </Text>

      <View className="mt-5 gap-3">
        {EMPLOYER_CONVERSATIONS.map((conv) => {
          const last = conv.messages[conv.messages.length - 1];
          const showUnread = conv.unread && !readChatIds.includes(conv.id);
          return (
            <Pressable
              key={conv.id}
              onPress={() => {
                markChatRead(conv.id);
                router.push({ pathname: '/(employer)/chat/[id]', params: { id: conv.id } } as any);
              }}
              className="flex-row gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 active:opacity-80"
            >
              <View className="h-12 w-12 items-center justify-center rounded-full bg-primary border-2 border-slate-700">
                <Text className="font-black text-slate-950">{conv.initials}</Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-start justify-between gap-2">
                  <Text className="font-bold text-slate-100">{conv.worker}</Text>
                  <Text className="text-[11px] text-slate-400">{last?.time}</Text>
                </View>
                <Text className="text-xs font-semibold text-slate-300">{conv.jobTitle}</Text>
                <Text numberOfLines={1} className="mt-1 text-sm text-slate-400">
                  {last?.from === 'them' ? `${conv.worker}: ${last.text}` : last?.text}
                </Text>
              </View>
              {showUnread ? (
                <View className="self-center rounded-full bg-primary px-2 py-0.5">
                  <Text className="text-[10px] font-black text-slate-950">BARU</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
