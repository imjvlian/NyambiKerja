import { useAccentColor } from '@/hooks/useAccentColor';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useEmployer } from '@/hooks/useEmployer';
import { useNotices } from '@/hooks/useNotices';
import { useAppStore } from '@/store/useAppStore';
import { companyStats } from '@/utils/company';
import { formatRupiah } from '@/utils/format';

const shortcuts = [
  ['chatbubbles-outline', 'Pesan', '/(employer)/chat'],
  ['people-outline', 'Cari pekerja lepas', '/(employer)/freelancers'],
  ['folder-open-outline', 'Proyek', '/projects'],
] as const;

export default function EmployerHome() {
  const accent = useAccentColor();
  const balance = useAppStore(s => s.balance);
  const { unreadCount } = useNotices();
  const { companyName, company, jobs, gigs, submissions, proofCount } = useEmployer();
  const stats = companyStats(jobs, gigs, submissions);
  const rows = [
    [
      ['briefcase-outline', 'Lowongan aktif', stats.activeJobs, '/(employer)/jobs'],
      ['documents-outline', 'Lamaran masuk', stats.applications, '/(employer)/applicants'],
    ],
    [
      ['list-outline', 'Tugas aktif', stats.activeGigs, '/(employer)/post-gig?view=list'],
      ['receipt-outline', 'Bukti menunggu', proofCount, '/(employer)/proofs'],
    ],
  ] as const;

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-4 px-5 pb-16 pt-6">
      <View className="flex-row items-center gap-3">
        <Pressable accessibilityRole="button" accessibilityHint="Buka profil perusahaan"
          onPress={() => router.push('/(employer)/company-profile')} className="min-h-12 flex-1 justify-center active:opacity-60">
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Ruang perusahaan</Text>
          <Text className="mt-1 text-2xl font-black text-slate-900 dark:text-white" numberOfLines={2}>{companyName || 'Perusahaan saya'}</Text>
        </Pressable>
        <NotificationBell count={unreadCount} onPress={() => router.push('/(employer)/notifications')} />
      </View>
      <View className="gap-4 rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-5">
        <Pressable accessibilityRole="button" onPress={() => router.push('/(employer)/wallet')}
          className="flex-row items-center gap-3 active:opacity-70">
          <Ionicons name="wallet-outline" size={26} color={accent} />
          <View className="flex-1">
            <Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">Saldo perusahaan</Text>
            <Text className="text-2xl font-black text-slate-900 dark:text-white">{formatRupiah(balance)}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={accent} />
        </Pressable>
        <View className="flex-row gap-2">
          <Pressable accessibilityRole="button" onPress={() => router.push('/(employer)/post-job')}
            className="min-h-12 flex-1 items-center justify-center rounded-xl bg-primary px-2 py-2 active:opacity-70">
            <Text className="text-center font-bold text-slate-950">Buat lowongan</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/(employer)/post-gig?view=edit')}
            className="min-h-12 flex-1 items-center justify-center rounded-xl border border-slate-300 dark:border-slate-600 px-2 py-2 active:opacity-70">
            <Text className="text-center font-bold text-slate-900 dark:text-white">Buat tugas</Text>
          </Pressable>
        </View>
      </View>
      <View className="gap-3">
        <View>
          <Text className="text-lg font-black text-slate-900 dark:text-white">Aktivitas perusahaan</Text>
        </View>
        {rows.map(row => (
          <View key={row[0][1]} className="flex-row gap-3">
            {row.map(([icon, label, count, href]) => (
              <Pressable key={label} accessibilityRole="button" onPress={() => router.push(href)} className="flex-1 active:opacity-60">
                <Card className="flex-1 gap-2">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="flex-1 text-2xl font-black text-slate-950 dark:text-white">{count}</Text>
                    <View className="rounded-xl bg-lime-50 dark:bg-slate-800 p-2">
                      <Ionicons name={icon} size={18} color={accent} />
                    </View>
                  </View>
                  <Text className="font-semibold text-slate-600 dark:text-slate-300">{label}</Text>
                </Card>
              </Pressable>
            ))}
          </View>
        ))}
      </View>
      <Card>
        {shortcuts.map(([icon, label, href]) => (
          <Pressable key={href} accessibilityRole="button" onPress={() => router.push(href)}
            className="min-h-12 flex-row items-center gap-3 active:opacity-60">
            <Ionicons name={icon} size={21} color="#64748B" />
            <Text className="flex-1 font-bold text-slate-900 dark:text-white">{label}</Text>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" onPress={() => router.push('/(employer)/company-profile')}
          className="min-h-12 flex-row items-center gap-3 active:opacity-60">
          <Ionicons name="business-outline" size={21} color="#64748B" />
          <Text className="flex-1 font-bold text-slate-900 dark:text-white">{company ? 'Profil perusahaan' : 'Lengkapi profil perusahaan'}</Text>
          <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
        </Pressable>
      </Card>
    </ScrollView>
  );
}
