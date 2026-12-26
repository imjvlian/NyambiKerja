import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';

export default function PortfolioScreen() {
  const router = useRouter();
  const portfolios = useAppStore((s) => s.portfolios);
  const removePortfolio = useAppStore((s) => s.removePortfolio);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-14 pt-6">
      <View className="flex-row items-start justify-between mb-2">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={20} color="#D4FF00" />
        </Pressable>
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Portofolio Saya</Text>
      </View>

      {portfolios.length === 0 ? (
        <View className="mt-16 items-center">
          <Ionicons name="briefcase-outline" size={56} color="#94A3B8" />
          <Text className="mt-4 text-lg font-black text-slate-900 dark:text-white">Belum Ada Portofolio</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300 text-center px-8">
            Unggah hasil pekerjaan atau link portofolio Anda untuk ditampilkan di profil dan dapat tawaran dari pemberi kerja.
          </Text>
          <Button title="Upload Portofolio Pertama" className="mt-8 w-full" onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)} />
        </View>
      ) : (
        <>
          <View className="mt-6 space-y-4">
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
                    onPress={() => removePortfolio(item.id)}
                    className="p-2 rounded-full bg-red-100 dark:bg-red-900">
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </Pressable>
                </View>
                <Text className="mt-2 text-sm leading-5 text-slate-600 dark:text-slate-300">{item.description}</Text>
                <View className="mt-4 flex-row gap-2">
                  <Pressable
                    onPress={() => router.push({ pathname: '/(jobseeker)/portfolio/[id]', params: { id: item.id } } as any)}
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
