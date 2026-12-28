import { ConnectedProjects } from '@/components/ConnectedProjects';
import { ChatLink } from '@/components/ChatLink';
import { withReviews } from '@/utils/projectReviews';
import { useAppStore } from '@/store/useAppStore';
import { PublicReviews } from '@/components/ProjectReviews';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { FreelancerIdentity } from '@/components/FreelancerCard';
import { ServicePackages } from '@/components/ServicePackages';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { FREELANCERS } from '@/data/mock';

export default function FreelancerDetailScreen() {
  const account = useAppStore(s => s.user?.authId);
  return account ? <ConnectedProjects key={account} browse /> : <DemoFreelancerDetailScreen />;
}

function DemoFreelancerDetailScreen() {
  const projects = useAppStore(s => s.projects);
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
            <FreelancerIdentity person={withReviews(person, projects)} />
            <Text className="leading-6 text-slate-700 dark:text-slate-300">{person.bio}</Text>
            <View className="flex-row flex-wrap gap-2">
              {person.skills.map(skill => (
                <Text key={skill} className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {skill}
                </Text>
              ))}
            </View>
          </Card>
          <ChatLink label="Chat freelancer" topic={{ kind: 'freelancer', reference: person.id, name: person.name, title: 'Diskusi layanan' }} />
          <ServicePackages person={person} key={person.id} onOffer={item => router.push({ pathname: '/projects', params: { packageId: item.id } })} />
          <Text className="mt-2 text-lg font-black text-slate-900 dark:text-white">Portofolio</Text>
          {person.portfolios.map(item => (
            <Card key={item.id}>
              <Text className="font-bold text-slate-900 dark:text-white">{item.title}</Text>
              <Text className="mt-1 leading-5 text-slate-600 dark:text-slate-300">{item.description}</Text>
            </Card>
          ))}
          {!person.portfolios.length && <Text className="text-slate-600 dark:text-slate-300">Belum ada portofolio.</Text>}
          <PublicReviews person={person} projects={projects} />
        </>
      )}
    </ScrollView>
  );
}
