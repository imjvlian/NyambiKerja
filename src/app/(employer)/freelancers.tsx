import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import BackButton from '@/components/BackButton';
import { FREELANCERS } from '@/data/mock';

export default function FreelancersScreen() {
  const router = useRouter();

  return (
    <ScrollView
      className="flex-1 bg-slate-950"
      contentContainerClassName="px-5 pb-16 pt-6"
    >
      <BackButton className="mb-4" />
      <View className="flex-row items-center justify-between mb-6">
        <View>
          <Text className="text-2xl font-black text-slate-100">Temukan Freelancer</Text>
          <Text className="mt-0.5 text-sm text-slate-400">
            Cari talenta tersedia untuk proyek Anda
          </Text>
        </View>
        <Button
          title="Filter"
          variant="outline"
          className="px-4 py-1.5 text-xs border-red-500 text-red-500 dark:text-red-400"
          onPress={() => {}}
        />
      </View>

      <View className="space-y-3">
        {FREELANCERS.map((freelancer) => (
          <Pressable
            key={freelancer.id}
            onPress={() =>
              router.push(`/(employer)/freelancer/${freelancer.id}` as any)
            }
            className="active:opacity-60"
          >
            <Card className="p-4">
              <View className="flex-row items-start gap-3">
                {freelancer.photo ? (
                  <View
                    className="h-20 w-20 items-center justify-center rounded-full bg-primary border-2 border-slate-700 overflow-hidden"
                  >
                    <Text className="text-3xl font-black text-slate-950">
                      {freelancer.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                ) : (
                  <View
                    className="h-20 w-20 items-center justify-center rounded-full bg-primary border-2 border-slate-700"
                  >
                    <Text className="text-3xl font-black text-slate-950">
                      {freelancer.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View className="flex-1 min-w-0">
                  <Text className="font-bold text-slate-100 leading-tight">
                    {freelancer.name}
                  </Text>
                  <Text className="mt-0.5 text-sm text-slate-400">
                    {freelancer.location}
                  </Text>
                  <View className="mt-2 flex-row flex-wrap gap-1.5">
                    {freelancer.skills.slice(0, 3).map((skill: string) => (
                      <Pressable
                        key={skill}
                        className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700"
                      >
                        <Text className="text-xs text-slate-300 capitalize">
                          {skill}
                        </Text>
                      </Pressable>
                    ))}
                    {freelancer.skills.length > 3 ? (
                      <Pressable className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700">
                        <Text className="text-xs text-slate-400">+{freelancer.skills.length - 3}</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
                <View className="flex-row items-center gap-1">
                  <Ionicons name="star" size={16} color="#D4FF00" />
                  <Text className="text-xs font-bold text-slate-300">
                    {freelancer.ratingAvg.toFixed(1)}
                  </Text>
                  <Text className="text-xs text-slate-500">({freelancer.ratingCount})</Text>
                </View>
              </View>
              <View className="mt-3 flex-row items-center justify-between">
                <View className="flex-row items-center gap-1">
                  <Ionicons name="briefcase-outline" size={14} color="#94A3B8" />
                  <Text className="text-xs text-slate-400">
                    {freelancer.portfolios.length} portofolio
                  </Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Ionicons name="construct-outline" size={14} color="#94A3B8" />
                  <Text className="text-xs text-slate-400">
                    {freelancer.services.length} layanan
                  </Text>
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
