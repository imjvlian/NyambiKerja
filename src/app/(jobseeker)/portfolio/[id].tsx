import { signedPdf } from '@/lib/media';
import { File, Paths } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { Alert, Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import BackButton from '@/components/BackButton';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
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
        <Ionicons name="alert-circle-outline" size={48} color="#94A3B8" />
        <Text className="mt-4 text-base text-slate-500 text-center">Portofolio tidak ditemukan.</Text>
        <BackButton className="mt-6" />
      </View>
    );
  }

  const handleOffer = () => {
    Alert.alert('Tawaran Terkirim', 'Tawaran pekerjaan Anda telah dikirim ke freelancer.');
    router.back();
  };

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-14 pt-6">
      <ScreenHeading title="Detail portofolio" />

      <View className="flex-row items-center gap-2">
        <Badge label={item.mediaKind === 'link' ? 'Tautan' : item.mediaKind === 'file' ? 'File' : 'Gambar'} variant="accent" />
      </View>

      <View className="mt-4 flex-row items-start gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15 flex-shrink-0">
          <Ionicons name="person-outline" size={24} color="#D4FF00" />
        </View>
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase text-slate-400">Dikelola oleh</Text>
          <Text className="mt-1 text-lg font-black text-slate-900 dark:text-white">{user?.name ?? 'Pengguna'}</Text>
        </View>
      </View>

      <Text className="mt-3 text-3xl font-black text-slate-900 dark:text-white">{item.title}</Text>
      <Text className="mt-2 text-base text-slate-500 dark:text-slate-300">{item.description}</Text>

      <Card className="mt-6 p-5">
        <View className="flex-row items-center gap-2 mb-3">
          <Ionicons name="link-outline" size={18} color="#D4FF00" />
          <Text className="font-bold text-slate-900 dark:text-white">Media</Text>
        </View>
        {item.mediaKind === 'link' ? (
          <Pressable
            onPress={() => {
              if (/^https:\/\//i.test(item.url)) void Linking.openURL(item.url).catch(() => Alert.alert('Tautan tidak dapat dibuka.'));
            }}
            className="flex-row items-center gap-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
            <Ionicons name="link-outline" size={20} color="#D4FF00" />
            <Text className="flex-1 text-sm text-primary-700 dark:text-primary">{item.url}</Text>
            <Ionicons name="open-outline" size={16} color="#94A3B8" />
          </Pressable>
        ) : item.mediaKind === 'image' ? (
          <Image source={{ uri: item.url }} className="h-60 w-full rounded-xl" resizeMode="contain" />
        ) : (
          <Button title="Buka PDF" variant="outline" onPress={async () => {
            try {
              const stamp = Date.parse(item.createdAt);
              const file = user?.authId ? new File(Paths.cache, 'portfolio-' + stamp + '.pdf') : new File(item.url);
              if (user?.authId) {
                const response = await fetch(await signedPdf(user.authId, 'portfolio', stamp));
                if (!response.ok) throw Error();
                await file.write(await response.bytes());
              }
              await file.preview({ title: item.title });
            } catch {
              Alert.alert('PDF tidak dapat dibuka.');
            }
          }} />
        )}
      </Card>

      <Card className="mt-4 p-5">
        <View className="flex-row items-center gap-2 mb-3">
          <Ionicons name="calendar-outline" size={18} color="#D4FF00" />
          <Text className="font-bold text-slate-900 dark:text-white">Ditambahkan pada</Text>
        </View>
        <Text className="text-sm text-slate-600 dark:text-slate-300">{new Date(item.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
      </Card>

      <View className="mt-8 gap-3">
        {/* Offer form below */}

        <Card className="mt-4 p-5">
          <View className="flex-row items-center gap-2 mb-4">
            <Ionicons name="mail-outline" size={18} color="#D4FF00" />
            <Text className="font-bold text-slate-900 dark:text-white">Kirim Tawaran Pekerjaan</Text>
          </View>
          <Input
            label="Pesan Tawaran"
            value={offerMessage}
            onChangeText={setOfferMessage}
            placeholder="Ceritakan singkat pekerjaan yang ingin Anda tawarkan..."
            multiline
            numberOfLines={4}
          />
          <Button title="Kirim Tawaran" className="mt-5 w-full" onPress={handleOffer} />
        </Card>
      </View>
    </ScrollView>
  );
}
