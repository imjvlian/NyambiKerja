import { AppIcon } from './AppBrand';
import { Button } from './ui/Button';
import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { goBack } from '@/lib/goBack';
import { useAppStore } from '@/store/useAppStore';

interface LegalSection {
  heading: string;
  text: string;
}

const documents = {
  terms: { title: 'Syarat & Ketentuan', icon: 'document-text-outline', route: '/(legal)/terms' },
  privacy: { title: 'Kebijakan Privasi', icon: 'shield-checkmark-outline', route: '/(legal)/privacy' },
} as const;

function SectionNumber({ index }: { index: number }) {
  return (
    <View className="min-h-[30px] min-w-[32px] items-center justify-center rounded-lg bg-lime-100 px-1 dark:bg-primary/10">
      <Text className="text-xs font-black text-lime-900 dark:text-primary">
        {String(index + 1).padStart(2, '0')}
      </Text>
    </View>
  );
}

export default function LegalScreen({ document, sections, consent }: {
  document: keyof typeof documents;
  sections: LegalSection[];
  consent?: { close: () => void; accept: () => void };
}) {
  const router = useRouter();
  const dark = useAppStore((s) => s.theme === 'dark');
  const accent = dark ? '#D4FF00' : '#4D7C0F';
  const current = documents[document];
  const other = documents[document === 'terms' ? 'privacy' : 'terms'];
  const [contentsOpen, setContentsOpen] = useState(false);
  const [selected, setSelected] = useState<number>();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<number[]>([]);

  function jumpTo(index: number) {
    setContentsOpen(false);
    setSelected(index);
    scroll.current?.scrollTo({ y: offsets.current[index] ?? 0, animated: true });
  }

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <View className="w-full max-w-2xl flex-1 self-center">
        <View className="flex-row items-center justify-between px-5 py-2">
          <Pressable accessibilityRole="button" accessibilityLabel="Kembali"
            onPress={consent?.close ?? goBack}
            className="h-11 w-11 items-center justify-center rounded-full bg-slate-100 active:opacity-70 dark:bg-slate-800">
            <Ionicons name="arrow-back" size={21} color={accent} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: contentsOpen }}
            onPress={() => setContentsOpen(true)}
            className="min-h-[44px] flex-row items-center gap-2 rounded-full bg-slate-100 px-4 active:opacity-70 dark:bg-slate-900">
            <Ionicons name="list-outline" size={20} color={accent} />
            <Text className="text-sm font-bold text-slate-800 dark:text-white">Daftar isi</Text>
          </Pressable>
        </View>

        <ScrollView ref={scroll} contentContainerClassName="px-5 pb-10 pt-2">
          <View className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 px-5 py-6">
            <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
              className="absolute -right-10 bottom-0 top-0 w-48 items-center justify-center">
              <View className="h-48 w-48 items-center justify-center rounded-full border border-primary/10">
                <View className="h-36 w-36 items-center justify-center rounded-full border border-primary/20 bg-primary/5">
                  <View className="h-24 w-24 items-center justify-center rounded-full bg-primary/10">
                    <Ionicons name={current.icon} size={40} color={accent} />
                  </View>
                </View>
              </View>
            </View>
            <View className="pr-20">
              <View className="flex-row items-center gap-2"><AppIcon size={30} /><Text className="text-xs font-bold uppercase tracking-widest text-lime-800 dark:text-primary">Nyambi Kerja</Text></View>
              <Text accessibilityRole="header" className="mt-2 text-2xl font-black leading-8 text-slate-900 dark:text-white">
                {current.title}
              </Text>
              <Text className="mt-2 text-sm text-slate-600 dark:text-slate-300">Diperbarui 30 Desember 2026</Text>
            </View>
          </View>

          {sections.map((section, index) => (
            <View key={section.heading} onLayout={(event) => { offsets.current[index] = event.nativeEvent.layout.y; }}
              className={`py-5 ${index ? 'border-t border-slate-200 dark:border-slate-800' : ''}`}>
              <View className="flex-row items-center gap-3">
                <SectionNumber index={index} />
                <Text accessibilityRole="header" className={`flex-1 text-lg font-bold ${selected === index ? 'text-lime-800 dark:text-primary' : 'text-slate-900 dark:text-white'}`}>
                  {section.heading}
                </Text>
              </View>
              <Text selectable className="mt-2 text-base leading-7 text-slate-700 dark:text-slate-300">
                {section.text}
              </Text>
            </View>
          ))}

          {consent ? <Button title="Saya sudah membaca dan menyetujui" onPress={consent.accept} /> :
          <Pressable accessibilityRole="link" onPress={() => router.replace(other.route)}
            className="mt-1 flex-row items-center gap-3 rounded-2xl bg-slate-100 p-4 active:opacity-70 dark:bg-slate-900">
            <Ionicons name={other.icon} size={26} color={accent} />
            <View className="flex-1">
              <Text className="text-xs text-slate-600 dark:text-slate-400">Baca juga</Text>
              <Text className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">{other.title}</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={accent} />
          </Pressable>}
          <Pressable accessibilityRole="button" onPress={() => {
            setSelected(undefined);
            scroll.current?.scrollTo({ y: 0, animated: true });
          }}
            className="mt-3 min-h-[44px] flex-row items-center justify-center gap-2">
            <Ionicons name="arrow-up" size={16} color={accent} />
            <Text className="font-bold text-lime-800 dark:text-primary">Kembali ke atas</Text>
          </Pressable>
        </ScrollView>
      </View>

      <Modal visible={contentsOpen} transparent animationType="slide" onRequestClose={() => setContentsOpen(false)}>
        <View className="flex-1 justify-end bg-black/60">
          <Pressable accessibilityLabel="Tutup daftar isi" onPress={() => setContentsOpen(false)} className="absolute inset-0" />
          <View className="max-h-[85%] w-full max-w-2xl self-center rounded-t-3xl bg-white px-5 pb-8 pt-3 dark:bg-slate-900">
            <View className="mb-2 flex-row items-center gap-2">
              <Text accessibilityRole="header" className="flex-1 text-xl font-black text-slate-900 dark:text-white">Daftar isi</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Tutup" onPress={() => setContentsOpen(false)}
                className="h-11 w-11 items-center justify-center">
                <Ionicons name="close" size={24} color="#8492A6" />
              </Pressable>
            </View>
            <ScrollView>
              {sections.map((section, index) => (
                <Pressable key={section.heading} accessibilityRole="button" accessibilityState={{ selected: selected === index }} onPress={() => jumpTo(index)}
                  className="min-h-[56px] flex-row items-center gap-3 py-2 active:opacity-60">
                  <SectionNumber index={index} />
                  <Text className="flex-1 font-semibold text-slate-800 dark:text-slate-100">{section.heading}</Text>
                  <Ionicons name="chevron-forward" size={16} color="#8492A6" />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
