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
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-start justify-between mb-2">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={20} color="#D4FF00" />
        </Pressable>
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Portofolio Saya</Text>
      </View>

      {portfolios.length === 0 ? (
        <View className="mt-12 items-center">
          <Ionicons name="briefcase-outline" size={48} color="#94A3B8" />
          <Text className="mt-4 text-lg font-black text-slate-900 dark:text-white">Belum ada portofolio</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300 text-center px-6">
            Unggah hasil pekerjaan atau link portofolio Anda untuk ditampilkan di profil.
          </Text>
          <Button title="Upload Portofolio" className="mt-6 w-full" onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)} />
        </View>
      ) : (
        <>
          <View className="mt-6 space-y-4">
            {portfolios.map((item) => (
              <Card key={item.id} className="p-4">
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1">
                    <Text className="font-bold text-slate-900 dark:text-white">{item.title}</Text>
                    <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                      {item.mediaKind === 'link' ? 'Tautan' : item.mediaKind === 'file' ? 'File' : 'Gambar'} · {new Date(item.createdAt).toLocaleDateString('id-ID')}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => removePortfolio(item.id)}
                    className="p-1 rounded-full bg-red-100 dark:bg-red-900"
                  >
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  </Pressable>
                </View>
                <Text className="mt-2 text-sm leading-5 text-slate-600 dark:text-slate-300">{item.description}</Text>
                <View className="mt-3 flex-row gap-2">
                  <Pressable
                    onPress={() => router.push({ pathname: '/(jobseeker)/portfolio/[id]', params: { id: item.id } } as any)}
                    className="flex-1 btn-see-detail">
                    <Text className="text-sm font-medium text-primary-700 dark:text-primary">Lihat detail</Text>
                  </Pressable>
                </View>
              </Card>
            ))}
          </View>
          <View className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">Total portofolio: {portfolios.length}</Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}
