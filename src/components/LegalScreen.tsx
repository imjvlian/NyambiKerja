import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface LegalSection {
  heading: string;
  text: string;
}

export default function LegalScreen({
  title,
  sections,
}: {
  title: string;
  sections: LegalSection[];
}) {
  const router = useRouter();

  return (
    <ScrollView
      className="flex-1 bg-slate-950"
      contentContainerClassName="px-5 pb-16 pt-6"
    >
      <Pressable onPress={() => router.back()} className="flex-row items-center gap-1.5 mb-4">
        <Ionicons name="arrow-back" size={18} color="#94A3B8" />
        <Text className="text-sm font-bold text-slate-400">Kembali</Text>
      </Pressable>
      <Text className="text-2xl font-black text-slate-100">{title}</Text>
      <View className="mt-5 gap-3">
        {sections.map((section) => (
          <View
            key={section.heading}
            className="rounded-xl border border-slate-800 bg-slate-900 p-4"
          >
            <Text className="text-sm font-bold text-slate-100">{section.heading}</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-400">{section.text}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
