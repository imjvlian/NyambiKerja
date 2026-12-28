import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { FreelancerIdentity } from '@/components/FreelancerCard';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { FREELANCERS } from '@/data/mock';

export default function FreelancerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = FREELANCERS.find(item => item.id === id);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pb-16 pt-6">
      <ScreenHeading title="Profil freelancer" />
      {!person ? (
        <Text className="text-slate-600 dark:text-slate-300">Profil tidak ditemukan.</Text>
      ) : (
        <>
          <Card className="gap-3">
            <FreelancerIdentity person={person} />
            <Text className="leading-6 text-slate-700 dark:text-slate-300">{person.bio}</Text>
            <View className="flex-row flex-wrap gap-2">
              {person.skills.map(skill => (
                <Text key={skill} className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {skill}
                </Text>
              ))}
            </View>
          </Card>
          <Text className="mt-2 text-lg font-black text-slate-900 dark:text-white">Layanan</Text>
          {person.services.map(service => (
            <Card key={service.title}>
              <Text className="text-base font-bold text-slate-900 dark:text-white">{service.title}</Text>
              <Text className="mt-1 leading-5 text-slate-600 dark:text-slate-300">{service.desc}</Text>
              <Text className="mt-3 font-bold text-lime-800 dark:text-primary">{service.price}</Text>
            </Card>
          ))}
          {!person.services.length && <Text className="text-slate-600 dark:text-slate-300">Belum ada layanan.</Text>}
          <Text className="mt-2 text-lg font-black text-slate-900 dark:text-white">Portofolio</Text>
          {person.portfolios.map(item => (
            <Card key={item.id}>
              <Text className="font-bold text-slate-900 dark:text-white">{item.title}</Text>
              <Text className="mt-1 leading-5 text-slate-600 dark:text-slate-300">{item.description}</Text>
            </Card>
          ))}
          {!person.portfolios.length && <Text className="text-slate-600 dark:text-slate-300">Belum ada portofolio.</Text>}
        </>
      )}
    </ScrollView>
  );
}
