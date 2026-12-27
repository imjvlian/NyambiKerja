import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import BackButton from '@/components/BackButton';
import { FREELANCERS } from '@/data/mock';

export default function FreelancerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const freelancer = FREELANCERS.find((f) => f.id === id);

  if (!freelancer) {
    return (
      <ScrollView className="flex-1 bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
        <BackButton className="mb-4" />
        <Text className="text-xl font-bold text-slate-100">Freelancer tidak ditemukan</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-slate-950"
      contentContainerClassName="px-5 pb-16 pt-6"
    >
      <BackButton className="mb-4" />
      <View className="flex-row items-center gap-3 mb-4">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-primary border-2 border-slate-700">
          <Text className="text-5xl font-black text-slate-950">
            {freelancer.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View className="flex-1 min-w-0">
          <Text className="text-2xl font-black text-slate-100 leading-tight">
            {freelancer.name}
          </Text>
          <View className="mt-1 flex-row items-center gap-1">
            <Ionicons name="location-outline" size={16} color="#94A3B8" />
            <Text className="text-sm text-slate-400">{freelancer.location}</Text>
          </View>
          <View className="mt-1 flex-row items-center gap-1">
            <Ionicons name="star" size={16} color="#D4FF00" />
            <Text className="text-sm font-bold text-slate-300">
              {freelancer.ratingAvg.toFixed(1)}
            </Text>
            <Text className="text-sm text-slate-500">({freelancer.ratingCount} ulasan)</Text>
          </View>
        </View>
      </View>

      <Card className="mb-6 p-4">
        <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3">
          Tentang
        </Text>
        <Text className="text-sm text-slate-300 leading-5">{freelancer.bio}</Text>
      </Card>

      <Card className="mb-6 p-4">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Keahlian
          </Text>
        </View>
        <View className="flex-wrap gap-2">
          {freelancer.skills.map((skill: string) => (
            <Pressable
              key={skill}
              className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20"
            >
              <Text className="text-xs font-bold text-primary capitalize">
                {skill}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card className="mb-6 p-4">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Portofolio
          </Text>
        </View>
        {freelancer.portfolios.length > 0 ? (
          <View className="flex-row gap-3">
            {freelancer.portfolios.map((item: { id: string; title: string }) => (
              <Pressable
                key={item.id}
                className="flex-1 aspect-[1] overflow-hidden rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center"
              >
                <Ionicons name="image-outline" size={32} color="#94A3B8" />
                <Text className="mt-2 text-center text-xs font-bold text-slate-100 line-clamp-1 px-2">
                  {item.title}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text className="text-sm text-slate-500 text-center py-4">
            Belum ada portofolio
          </Text>
        )}
      </Card>

      <Card className="mb-6 p-4">
        <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3">
          Jasa yang Ditawarkan
        </Text>
        <View className="space-y-3">
          {freelancer.services.map((service: { title: string; desc: string; price: string }) => (
            <Pressable
              key={service.title}
              className="flex-row items-center justify-between w-full p-3 rounded-xl bg-slate-900 border border-slate-800 active:opacity-60"
            >
              <View className="flex-1 min-w-0">
                <Text className="font-bold text-slate-100">{service.title}</Text>
                <Text className="mt-0.5 text-xs text-slate-400">{service.desc}</Text>
              </View>
              <Text className="text-sm font-bold text-primary">{service.price}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Button
        title="Hubungi Freelancer"
        className="mt-6 w-full"
        onPress={() => {
          Alert.alert(
            'Hubungi Freelancer',
            'Fitur chat langsung akan segera tersedia. Saat ini Anda dapat melamar lowongan atau mengajak freelancer ini melalui platform.',
            [{ text: 'OK' }],
          );
        }}
      />
    </ScrollView>
  );
}
