import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';
import type { Freelancer } from '@/types';
import { Card } from './ui/Card';

export function FreelancerIdentity({ person }: { person: Freelancer }) {
  return (
    <View className="flex-row items-center gap-3">
      {person.photo ? (
        <Image source={{ uri: person.photo }} className="h-12 w-12 rounded-full" />
      ) : (
        <View className="h-12 w-12 items-center justify-center rounded-full bg-primary">
          <Text className="text-lg font-black text-slate-950">
            {person.name.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase()}
          </Text>
        </View>
      )}
      <View className="flex-1">
        <Text className="text-base font-bold text-slate-900 dark:text-white">{person.name}</Text>
        <Text className="text-sm text-slate-600 dark:text-slate-400">{person.location}</Text>
      </View>
      <View className="items-end">
        <View className="flex-row items-center gap-1">
          <Ionicons name="star" size={15} color="#eab308" />
          <Text className="font-bold text-slate-900 dark:text-white">{person.ratingAvg.toFixed(1)}</Text>
        </View>
        <Text className="text-xs text-slate-600 dark:text-slate-400">{person.ratingCount} ulasan</Text>
      </View>
    </View>
  );
}

export function FreelancerCard({ person, service = person.services[0] }: {
  person: Freelancer;
  service?: Freelancer['services'][number];
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Buka profil freelancer"
      className="active:opacity-70"
      onPress={() => router.push({ pathname: '/(employer)/freelancer/[id]', params: { id: person.id } })}>
      <Card className="gap-3">
        <FreelancerIdentity person={person} />
        <Text className="text-sm text-slate-600 dark:text-slate-300">{person.skills.join('  ·  ')}</Text>
        {service && (
          <View className="flex-row items-center border-t border-slate-200 pt-3 dark:border-slate-800">
            <View className="flex-1">
              <Text className="font-semibold text-slate-900 dark:text-white">{service.title}</Text>
              <Text className="mt-1 font-bold text-lime-800 dark:text-primary">{service.price}</Text>
            </View>
            <Ionicons name="chevron-forward" color="#94a3b8" size={18} />
          </View>
        )}
      </Card>
    </Pressable>
  );
}
