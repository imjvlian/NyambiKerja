import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { INITIAL } from '../applicants';
import { useAppStore } from '@/store/useAppStore';
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@/types';

const STATUS_OPTIONS: ApplicationStatus[] = ['submitted', 'viewed', 'interview', 'accepted', 'rejected'];

const STATUS_VARIANTS: Record<ApplicationStatus, 'warning' | 'info' | 'accent' | 'success' | 'error'> = {
  submitted: 'warning',
  viewed: 'info',
  interview: 'accent',
  accepted: 'success',
  rejected: 'error',
};

export default function ApplicantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const applicant = INITIAL.find((a) => a.id === id);
  const theme = useAppStore((s) => s.theme);
  const applications = useAppStore((s) => s.applications);
  const updateApplicationStatus = useAppStore((s) => s.updateApplicationStatus);
  const isDark = theme === 'dark';

  const applicationKey = applicant ? `${applicant.jobId}:${applicant.id}` : '';
  const [status, setStatus] = useState<ApplicationStatus>(
    applicant ? (applications[applicationKey] ?? applicant.initialStatus) : 'submitted',
  );
  const [open, setOpen] = useState(false);

  if (!applicant) {
    return (
      <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
        <Pressable onPress={() => router.back()} className="mb-4">
          <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
        </Pressable>
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Pelamar tidak ditemukan</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()} className="mb-4 flex-row items-center gap-1.5">
        <Ionicons name="chevron-back-outline" size={24} color={isDark ? '#D4FF00' : '#4D7C0F'} />
        <Text className="font-bold text-primary-700 dark:text-primary -mt-0.5">Kembali</Text>
      </Pressable>

      <Text className="mt-2 text-2xl font-black text-slate-900 dark:text-white">Detail Pelamar</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Kelola status lamaran {applicant.name} untuk posisi {applicant.jobTitle}.
      </Text>

      <Card className="mt-5">
        <View className="flex-row items-center gap-4">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 dark:bg-primary/10">
            <Text className="text-xl font-black text-slate-900 dark:text-primary">
              {applicant.name.split(' ').map((n) => n[0]).join('')}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-900 dark:text-white">{applicant.name}</Text>
            <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{applicant.email}</Text>
            <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              Dilamar pada {applicant.date}
            </Text>
          </View>
          <Badge label={APPLICATION_STATUS_LABELS[status]} variant={STATUS_VARIANTS[status]} />
        </View>
      </Card>

      <View className="mt-5">
        <Text className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">Posisi yang dilamar</Text>
        <Card className="flex-row items-center justify-between">
          <Text className="font-bold text-slate-900 dark:text-white">{applicant.jobTitle}</Text>
          <Button title="Ubah status" className="px-4" onPress={() => setOpen(true)} />
        </Card>
      </View>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable onPress={() => setOpen(false)} className="flex-1 justify-end bg-black/50">
          <Pressable onPress={() => {}} className="rounded-t-3xl bg-white px-5 pb-8 pt-5 dark:bg-slate-900">
            <View className="items-center">
              <View className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
            </View>
            <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">Ubah Status Lamaran</Text>
            <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              Pilih status terbaru untuk {applicant.name}.
            </Text>

            <View className="mt-5">
              {STATUS_OPTIONS.map((s) => {
                const isSelected = s === status;
                return (
                  <Pressable
                    key={s}
                    onPress={() => {
                      updateApplicationStatus(applicant.jobId, applicant.id, s);
                      setStatus(s);
                      setOpen(false);
                    }}
                    className={`flex-row items-center justify-between px-4 py-3 rounded-xl border ${
                      isSelected
                        ? 'border-primary bg-primary/10 dark:bg-primary/5'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}>
                    <View className="flex-row items-center gap-3">
                      <Text className="text-slate-900 dark:text-white">{APPLICATION_STATUS_LABELS[s]}</Text>
                      <Text className="text-xs text-slate-400 dark:text-slate-500">{s}</Text>
                    </View>
                    {isSelected ? (
                      <Ionicons name="checkmark" size={20} color={isDark ? '#D4FF00' : '#4D7C0F'} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            <View className="mt-4">
              <Button title="Tutup" variant="outline" className="w-full" onPress={() => setOpen(false)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
