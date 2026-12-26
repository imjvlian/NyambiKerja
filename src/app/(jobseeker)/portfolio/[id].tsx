import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function PortfolioDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAppStore((s) => s.user);
  const job = JOBS.find((j) => j.id === id);

  if (!job) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-slate-900">
        <Text className="text-base text-slate-500">Portofolio tidak ditemukan.</Text>
        <Button title="Kembali" onPress={() => router.back()} variant="outline" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-start justify-between">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={20} color="#D4FF00" />
        </Pressable>
        <Text className="text-xl font-black text-slate-900 dark:text-white">Detail Portofolio</Text>
      </View>

      <View className="mt-4 flex-row gap-2">
        <Badge label={job.jobType} variant="accent" />
        <Badge label={job.category} variant="neutral" />
      </View>

      <Text className="mt-3 text-xs font-semibold uppercase text-slate-400">{job.company}</Text>
      <Text className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{job.title}</Text>
      <Text className="mt-2 text-base text-slate-500 dark:text-slate-300">
        {job.location} · {formatRupiah(job.salary)}/{job.salaryType}
      </Text>

      <Button
        title="Tawar pekerjaan"
        className="mt-6 w-full"
        onPress={() => {
          // Navigate to employer page with offer form
          // For now, navigate to applications or a simple offer page
          router.push('/(employer)/post-job');
        }}
      />

      <Card className="mt-4">
        <Text className="font-bold text-slate-900 dark:text-white">Deskripsi</Text>
        <Text className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{job.description}</Text>
      </Card>

      <Card className="mt-3">
        <Text className="font-bold text-slate-900 dark:text-white">Syarat & kualifikasi</Text>
        {job.requirements.map((r) => (
          <Text key={r} className="mt-2 text-sm text-slate-600 dark:text-slate-300">• {r}</Text>
        ))}
      </Card>

      <Card className="mt-3">
        <Text className="font-bold text-slate-900 dark:text-white">Fasilitas</Text>
        {job.benefits.map((b) => (
          <Text key={b} className="mt-2 text-sm text-slate-600 dark:text-slate-300">• {b}</Text>
        ))}
        <Text className="mt-4 text-sm text-slate-400">Deadline: {job.deadline}</Text>
      </Card>

      <Card className="mt-4">
        <Text className="font-bold text-slate-900 dark:text-white">Riwayat Pekerjaan Sebelumnya</Text>
        {user?.name && (
          <Text className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Anda sebelumnya telah mengajukan lamaran untuk posisi yang serupa. Lima lowongan terbaru yang cocok dengan keahlian Anda:{" "}
          </Text>
        )}
        <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <li>Mobile App Developer - TechSolusi Indonesia (2024)</li>
          <li>Content Writer - Media Nusantara (2023)</li>
          <li>Graphic Designer - Kreasi Visual (2022)</li>
        </ul>
      </Card>
    </ScrollView>
  );
}