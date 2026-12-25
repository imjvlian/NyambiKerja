import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CONVERSATIONS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function ChatListScreen() {
  const router = useRouter();
  const readChatIds = useAppStore((s) => s.readChatIds);
  const markChatRead = useAppStore((s) => s.markChatRead);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Percakapan</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Komunikasi dengan pemberi kerja mengenai lamaran Anda.
      </Text>

      <View className="mt-5 gap-3">
        {CONVERSATIONS.map((conv) => {
          const last = conv.messages[conv.messages.length - 1];
          const showUnread = conv.unread && !readChatIds.includes(conv.id);
          return (
            <Pressable
              key={conv.id}
              onPress={() => {
                markChatRead(conv.id);
                router.push({ pathname: '/(jobseeker)/chat/[id]', params: { id: conv.id } });
              }}
              className="flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-4 active:opacity-80 dark:border-slate-800 dark:bg-slate-900">
              <View className="h-12 w-12 items-center justify-center rounded-full bg-primary/25 dark:bg-primary/15">
                <Text className="font-black text-slate-900 dark:text-primary">{conv.initials}</Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-start justify-between gap-2">
                  <Text className="font-bold text-slate-900 dark:text-white">{conv.company}</Text>
                  <Text className="text-[11px] text-slate-400">{last?.time}</Text>
                </View>
                <Text className="text-xs font-semibold text-slate-500 dark:text-slate-300">{conv.jobTitle}</Text>
                <Text numberOfLines={1} className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                  {last?.from === 'me' ? `Anda: ${last.text}` : last?.text}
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
