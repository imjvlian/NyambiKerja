import { Image, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { professionalProfile } from '@/utils/professionalProfile';

export default function ProfilePreview() {
  const user = useAppStore(s => s.user);
  const skills = useAppStore(s => s.skills);
  const portfolios = useAppStore(s => s.portfolios);
  if (!user) return null;
  const profile = professionalProfile(user, skills, portfolios);
  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <ScreenHeading title="Pratinjau profil publik" />
      <View className="mt-3 rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-5">
        <View className="flex-row items-center gap-4">
          {user.photo ? <Image source={{ uri: user.photo }} className="h-20 w-20 rounded-full" /> : (
            <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
              <Text className="text-3xl font-black text-slate-950">{profile.name.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View className="flex-1 gap-1">
            <Text className="text-xl font-black text-slate-900 dark:text-white">{profile.name}</Text>
            {!!profile.headline && <Text className="text-sm text-slate-600 dark:text-slate-300">{profile.headline}</Text>}
            {!!profile.status && <Text className="font-semibold text-lime-800 dark:text-primary">{profile.status}</Text>}
          </View>
        </View>
        {!!profile.skills.length && (
          <View className="mt-4 flex-row flex-wrap gap-2 border-t border-slate-200 dark:border-slate-700 pt-4">
            {profile.skills.map(skill => (
              <Text key={skill} className="max-w-full rounded-full bg-lime-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white">{skill}</Text>
            ))}
          </View>
        )}
      </View>
      {profile.sections.map(section => (
        <View key={section.title} className="mt-5">
          <Text className="mb-2 text-lg font-bold text-slate-900 dark:text-white">{section.title}</Text>
          <Card>
            {section.entries.map((row, index) => (
              <View key={index} className={index ? 'mt-3 border-t border-slate-200 pt-3 dark:border-slate-700' : ''}>
                <Text className="text-base font-bold text-slate-900 dark:text-white">{row.title}</Text>
                {!!row.detail && <Text className="mt-1 text-sm text-slate-600 dark:text-slate-300">{row.detail}</Text>}
                {!!row.period && <Text className="mt-1 text-xs font-semibold text-lime-800 dark:text-primary">{row.period}</Text>}
              </View>
            ))}
          </Card>
        </View>
      ))}
      <View className="mt-5 flex-row gap-2 rounded-2xl bg-slate-100 p-4 dark:bg-slate-900">
        <Ionicons name="lock-closed-outline" size={17} color="#8492A6" />
        <Text className="flex-1 text-sm leading-5 text-slate-600 dark:text-slate-300">
          Pratinjau ini hanya terlihat oleh Anda. Email, nomor HP, ekspektasi gaji, dan file CV tidak ditampilkan.
        </Text>
      </View>
    </ScrollView>
  );
}
