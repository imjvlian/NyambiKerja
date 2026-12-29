import { ListStatus } from '@/components/ListStatus';
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '@/components/ui/Input';
import { historyFor, isClosed, upcomingInterviews } from '@/utils/recruitment';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { SubmissionCard } from '@/components/SubmissionCard';
import { useAppStore } from '@/store/useAppStore';

export default function ApplicationsScreen() {
  const records = useAppStore(s => s.submissions);
  const owner = useAppStore(s => s.applicantKey);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('Semua');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const all = historyFor(records, owner);
  const found = historyFor(all, owner, query);
  const schedule = upcomingInterviews(found, now);
  const active = found.filter(x => !isClosed(x));
  const closed = found.filter(isClosed);
  const items = tab === 'Jadwal' ? schedule : tab === 'Semua' ? found : tab === 'Aktif' ? active : closed;
  const counts = { Semua: found.length, Aktif: active.length, Selesai: closed.length };
  return (
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <ScreenHeading title="Lamaran saya" />
      <View className="mt-2 gap-2">
        <Input placeholder="Cari posisi atau perusahaan" value={query} onChangeText={setQuery} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
          className="rounded-xl bg-slate-100 dark:bg-slate-900" contentContainerClassName="grow p-1">
          {Object.entries({ ...counts, Jadwal: schedule.length }).map(([name, count]) => (
            <Pressable key={name} accessibilityRole="tab" accessibilityState={{ selected: tab === name }}
              onPress={() => { Keyboard.dismiss(); setTab(name); }}
              className={`min-h-[44px] grow items-center px-2 justify-center rounded-lg ${tab === name ? 'bg-primary' : ''}`}>
              <Text className={`text-sm font-bold ${tab === name ? 'text-slate-950' : 'text-slate-600 dark:text-slate-300'}`}>{name} ({count})</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <View className="mt-4 gap-3">
        <ListStatus source="jobs" icon="documents-outline"
          emptyTitle={items.length ? undefined : query.trim() ? 'Lamaran tidak ditemukan'
            : tab === 'Jadwal' ? 'Belum ada wawancara mendatang'
            : tab === 'Semua' ? 'Belum ada lamaran' : 'Belum ada lamaran ' + tab.toLowerCase()}
          action={query.trim() ? { label: 'Hapus pencarian', run: () => { setQuery(''); Keyboard.dismiss(); } }
            : all.length ? { label: 'Semua lamaran', run: () => setTab('Semua') }
            : { label: 'Cari lowongan', run: () => router.push('/(jobseeker)/lowongan') }} />
        {items.map(item => <SubmissionCard key={item.id} item={item} />)}
      </View>
    </ScrollView>
  );
}
