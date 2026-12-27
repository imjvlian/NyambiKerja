import { ScrollView, Text, View } from 'react-native';
import BackButton from '@/components/BackButton';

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
  return (
    <ScrollView
      className="flex-1 bg-slate-950"
      contentContainerClassName="px-5 pb-16 pt-6"
    >
      <BackButton className="mb-4" />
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
