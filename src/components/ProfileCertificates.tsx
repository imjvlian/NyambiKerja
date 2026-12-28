import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { Certificate } from '@/types';
import { expired } from '@/utils/certificates';

export function ProfileCertificates({ certificates, accent }: { certificates: Certificate[]; accent: string }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const add = () => router.push('/certificate');
  const rows = expanded ? certificates : certificates.slice(0, 2);

  return (
    <View className="mt-4">
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 text-lg font-bold text-slate-900 dark:text-white">
          Sertifikat &amp; lisensi ({certificates.length})
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Tambah sertifikat atau lisensi"
          onPress={add} className="min-h-[44px] flex-row items-center gap-1">
          <Ionicons name="add" size={17} color={accent} />
          <Text className="font-bold text-lime-800 dark:text-primary">Tambah</Text>
        </Pressable>
      </View>
      {!rows.length && (
        <Pressable accessibilityRole="button" onPress={add}
          className="flex-row items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-4 dark:border-slate-700">
          <Ionicons name="ribbon-outline" size={24} color="#8492A6" />
          <Text className="flex-1 text-sm text-slate-600 dark:text-slate-300">Tambahkan sertifikat atau lisensi Anda.</Text>
        </Pressable>
      )}
      {rows.map(item => (
        <Pressable key={item.id} accessibilityRole="button" accessibilityHint="Buka untuk melihat atau mengedit"
          onPress={() => router.push({ pathname: '/certificate', params: { id: item.id } })}
          className="mb-2 flex-row items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <Ionicons name="ribbon-outline" size={24} color={accent} />
          <View className="flex-1 gap-1">
            <Text numberOfLines={2} className="font-bold text-slate-900 dark:text-white">{item.name}</Text>
            <Text numberOfLines={1} className="text-sm text-slate-600 dark:text-slate-300">{item.issuer}</Text>
            <Text className="text-xs text-slate-600 dark:text-slate-300">
              {item.expires ? item.issued + ' – ' + item.expires : 'Terbit ' + item.issued}
              {expired(item.expires) && <Text className="font-semibold text-red-700 dark:text-red-400"> · Kedaluwarsa</Text>}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={17} color="#8492A6" />
        </Pressable>
      ))}
      {certificates.length > 2 && (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)}
          className="min-h-[44px] items-center justify-center">
          <Text className="font-bold text-lime-800 dark:text-primary">{expanded ? 'Ringkas' : 'Lihat semua'}</Text>
        </Pressable>
      )}
    </View>
  );
}
