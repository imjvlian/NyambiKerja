import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';

export default function PortfolioDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAppStore((s) => s.user);
  const portfolios = useAppStore((s) => s.portfolios);
  const [offerMessage, setOfferMessage] = useState('');

  const item = portfolios.find((p) => p.id === id);

  if (!item) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-slate-900">
        <Text className="text-base text-slate-500">Portofolio tidak ditemukan.</Text>
        <Button title="Kembali" onPress={() => router.back()} variant="outline" />
      </View>
    );
  }

  const handleOffer = () => {
    if (!offerMessage.trim()) {
      // Just navigate to employer page / post-job for now
      router.push('/(employer)/post-job');
      return;
    }
    Alert.alert('Tawaran Terkirim', 'Tawaran pekerjaan Anda telah dikirim ke freelancer.');
    router.back();
  };

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-start justify-between mb-2">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={20} color="#D4FF00" />
        </Pressable>
        <Text className="text-xl font-black text-slate-900 dark:text-white">Detail Portofolio</Text>
      </View>

      <View className="flex-row items-center gap-2">
        <Badge label={item.mediaKind === 'link' ? 'Tautan' : item.mediaKind === 'file' ? 'File' : 'Gambar'} variant="accent" />
      </View>

      <Text className="mt-3 text-xs font-semibold uppercase text-slate-400">Dikelola oleh: {user?.name ?? 'Pengguna'}</Text>
      <Text className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{item.title}</Text>
      <Text className="mt-2 text-base text-slate-500 dark:text-slate-300">{item.description}</Text>

      <Card className="mt-4">
        <Text className="font-bold text-slate-900 dark:text-white">Media</Text>
        {item.mediaKind === 'link' ? (
          <Pressable
            onPress={() => {
              // In a real app, this would open the link in a browser
              Alert.alert('Buka Tautan', item.url);
            }}
            className="flex-row items-center gap-3 p-3">
            <Ionicons name="link-outline" size={20} color="#D4FF00" />
            <Text className="flex-1 text-sm text-primary-700 dark:text-primary">{item.url}</Text>
            <Ionicons name="open-outline" size={16} color="#94A3B8" />
          </Pressable>
        ) : (
          <Text className="p-3 text-sm text-slate-600 dark:text-slate-300">{item.url}</Text>
        )}
      </Card>

      <View className="mt-6 gap-3">
        <Button title="Tawar pekerjaan" className="mt-6 w-full" onPress={handleOffer} />

        <Card className="mt-4">
          <Text className="font-bold text-slate-900 dark:text-white">Kirim Tawaran Pekerjaan</Text>
          <Input
            label="Pesan tawaran"
            value={offerMessage}
            onChangeText={setOfferMessage}
            placeholder="Ceritakan singkat pekerjaan yang ingin Anda tawarkan..."
            multiline
            numberOfLines={3}
          />
          <Button title="Kirim Tawaran" className="mt-4 w-full" onPress={handleOffer} />
        </Card>
      </View>
    </ScrollView>
  );
}
