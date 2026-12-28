import { RecruitmentSync } from '@/components/RecruitmentSync';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { historyFor, isClosed, upcomingInterviews } from '@/utils/recruitment';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { SubmissionCard } from '@/components/SubmissionCard';
import { JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function ApplicationsScreen() {
  const records = useAppStore(s => s.submissions);
  const owner = useAppStore(s => s.applicantKey);
  const ids = useAppStore(s => s.appliedJobIds);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('Semua');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const all = historyFor(records, owner);
  const legacy = JOBS.filter(job => ids.includes(job.id) && !all.some(x => x.jobId === job.id));
  const found = historyFor(all, owner, query);
  const schedule = upcomingInterviews(found, now);
  const active = found.filter(x => !isClosed(x));
  const closed = found.filter(isClosed);
  const old = legacy.filter(job => (job.title + ' ' + job.company).toLowerCase().includes(query.trim().toLowerCase()));
  const items = tab === 'Jadwal' ? schedule : tab === 'Semua' ? found : tab === 'Aktif' ? active : closed;
  const showOld = (tab === 'Semua' || tab === 'Aktif') && old.length > 0;
  const counts = { Semua: found.length + old.length, Aktif: active.length + old.length, Selesai: closed.length };
  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <ScreenHeading title="Lamaran saya" />
      <RecruitmentSync />
      <View className="mt-2 gap-2">
        <Input placeholder="Cari posisi atau perusahaan" value={query} onChangeText={setQuery} />
        <View className="flex-row rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
          {Object.entries({ ...counts, Jadwal: schedule.length }).map(([name, count]) => (
            <Pressable key={name} accessibilityRole="tab" accessibilityState={{ selected: tab === name }}
              onPress={() => setTab(name)}
              className={`min-h-[44px] flex-1 items-center justify-center rounded-lg ${tab === name ? 'bg-primary' : ''}`}>
              <Text className={`text-sm font-bold ${tab === name ? 'text-slate-950' : 'text-slate-600 dark:text-slate-300'}`}>{name} ({count})</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View className="mt-4 gap-3">
        {items.map(item => <SubmissionCard key={item.id} item={item} />)}
        {showOld && old.map(job => <Text key={job.id} className="text-slate-700 dark:text-slate-200">{job.title} · Terkirim sebelum pembaruan</Text>)}
        {!items.length && !showOld && (
          <View className="items-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-8 dark:border-slate-700">
            <Ionicons name="documents-outline" size={34} color="#8492A6" />
            <Text className="text-center font-bold text-slate-900 dark:text-white">
              {query.trim() ? 'Lamaran tidak ditemukan' : tab === 'Jadwal' ? 'Belum ada wawancara mendatang' : tab === 'Semua' ? 'Belum ada lamaran' : 'Belum ada lamaran ' + tab.toLowerCase()}
            </Text>
            <Text className="text-center text-sm text-slate-600 dark:text-slate-300">Status seleksi akan muncul setelah Anda melamar.</Text>
            <Pressable accessibilityRole="button" className="min-h-[44px] justify-center"
              onPress={() => query ? setQuery('') : router.push('/(jobseeker)/lowongan')}>
              <Text className="font-bold text-lime-800 dark:text-primary">{query ? 'Hapus pencarian' : 'Cari lowongan'}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
