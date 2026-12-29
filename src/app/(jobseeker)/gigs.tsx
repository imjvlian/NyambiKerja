import { ListStatus } from '@/components/ListStatus';
import { useGigs } from '@/hooks/useEmployer';
import { Button } from '@/components/ui/Button';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GigCard } from '@/components/GigCard';
import { demoAdsAvailable } from '@/lib/demoAds';

export default function GigsScreen() {
  const gigs = useGigs();
  const router = useRouter();
  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Sampingan</Text>

      <Button title="Proyek freelance" variant="outline" className="mt-4" onPress={() => router.push('/projects')} />
      {demoAdsAvailable && <Button title="Poin promo · Tema CV" variant="outline" className="mt-3" onPress={() => router.push('/create-resume')} />}
      <ListStatus source="tasks" reloadOnEmpty icon="layers-outline" emptyTitle={gigs.length ? undefined : 'Belum ada tugas'} />
      <View className="mt-5">
        {gigs.map((gig) => (
          <GigCard key={gig.id} gig={gig} onPress={() => router.push({ pathname: '/(jobseeker)/gig/[id]', params: { id: gig.id } })} />
        ))}
      </View>

    </ScrollView>
  );
}
