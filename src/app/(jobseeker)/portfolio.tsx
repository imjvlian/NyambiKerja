import { useProfileSave } from '@/hooks/useProfileSave';
import { discardImage, deletePdf } from '@/lib/media';
import { cloudImageId } from '@/utils/profileData';
import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAppStore } from '@/store/useAppStore';

export default function PortfolioScreen() {
  const router = useRouter();
  const portfolios = useAppStore((s) => s.portfolios);
  const owner = useAppStore(s => s.user?.authId);
  const { commit, saving } = useProfileSave();
  async function removePortfolio(id: string) {
    const item = portfolios.find(row => row.id === id);
    if (!item || !await commit({ portfolios: portfolios.filter(row => row.id !== id) }) || !owner) return;
    try {
      if (item.mediaKind === 'image') await discardImage(owner, 'portfolio', cloudImageId(item.url));
      if (item.mediaKind === 'file') await deletePdf(owner, 'portfolio', Date.parse(item.createdAt));
    } catch {
      Alert.alert('Karya dihapus dari profil', 'Berkas lama belum berhasil dibersihkan dari server.');
    }
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-14 pt-6">
      <ScreenHeading title="Portofolio saya" />

      {portfolios.length === 0 ? (
        <View className="mt-16 items-center">
          <Ionicons name="briefcase-outline" size={56} color="#94A3B8" />
          <Text className="mt-4 text-lg font-black text-slate-900 dark:text-white">Belum ada portofolio</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300 text-center px-8">
            Tampilkan contoh hasil kerja atau tautan proyek Anda di profil.
          </Text>
          <Button title="Tambah karya pertama" className="mt-8 w-full" onPress={() => router.push('/(jobseeker)/portfolio/upload')} />
        </View>
      ) : (
        <>
          <View className="mt-3 gap-3">
            <Button title="Tambah portofolio" onPress={() => router.push('/(jobseeker)/portfolio/upload')} />
            {portfolios.map((item) => (
              <Card key={item.id} className="p-4">
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1">
                    <Text className="font-bold text-slate-900 dark:text-white text-lg">{item.title}</Text>
                    <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300 flex-row items-center gap-1">
                      <Ionicons
                        name={item.mediaKind === 'link' ? 'link-outline' : item.mediaKind === 'file' ? 'document-outline' : 'image-outline'}
                        size={14}
                        color="#94A3B8"
                      />
                      <Text>{item.mediaKind === 'link' ? 'Tautan' : item.mediaKind === 'file' ? 'File' : 'Gambar'}</Text>
                      <Text className="mx-0.5">·</Text>
                      <Text>{new Date(item.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                    </Text>
                  </View>
                  <Pressable
                    disabled={saving} accessibilityRole="button" accessibilityLabel={`Hapus ${item.title}`}
                    onPress={() => Alert.alert('Hapus karya ini?', item.title, [
                      { text: 'Batal', style: 'cancel' },
                      { text: 'Hapus', style: 'destructive', onPress: () => removePortfolio(item.id) },
                    ])}
                    className="h-11 w-11 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10">
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </Pressable>
                </View>
                <Text className="mt-2 text-sm leading-5 text-slate-600 dark:text-slate-300">{item.description}</Text>
                <View className="mt-4 flex-row gap-2">
                  <Pressable
                    onPress={() => router.push({ pathname: '/(jobseeker)/portfolio/[id]', params: { id: item.id } })}
                    className="flex-1 items-center justify-center py-3 rounded-xl bg-primary/10 dark:bg-primary/5 border border-primary/20 dark:border-primary/10">
                    <Text className="text-sm font-medium text-primary-700 dark:text-primary">Lihat Detail</Text>
                  </Pressable>
                </View>
              </Card>
            ))}
          </View>
          <View className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-slate-900 dark:text-white">Total Portofolio</Text>
              <Text className="text-lg font-bold text-primary-700 dark:text-primary">{portfolios.length}</Text>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}
