import React from 'react';
import { View, Text, SafeAreaView, StatusBar, FlatList, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Input } from '../../components/ui/Input';
import { JobCard } from '../../components/JobCard';
import { Badge } from '../../components/ui/Badge';
import { Link } from 'expo-router';
import type { Job } from '../../types';

const MOCK_JOBS: Job[] = [
  {
    id: 'job_1',
    employerId: 'emp_1',
    title: 'Mobile App Developer',
    company: 'TechSolusi Indonesia',
    description: 'Membangun aplikasi mobile dengan React Native dan Expo.',
    location: 'Jakarta, ID',
    salary: '8.000.000',
    salaryType: 'per_month',
    jobType: 'full_time',
    category: 'Teknologi',
    requirements: ['React Native', 'TypeScript', 'Expo'],
    benefits: ['BPJS', 'THR', 'Laptop'],
    deadline: '2026-12-31',
    isActive: true,
    createdAt: '2026-12-20',
  },
  {
    id: 'job_2',
    employerId: 'emp_2',
    title: 'Graphic Designer',
    company: 'Kreasi Visual',
    description: 'Desain grafis untuk media sosial dan branding.',
    location: 'Bandung, ID',
    salary: '5.000.000',
    salaryType: 'per_month',
    jobType: 'part_time',
    category: 'Desain',
    requirements: ['Figma', 'Photoshop', 'Illustrator'],
    benefits: ['Flexible jam', 'Remote'],
    deadline: '2027-01-15',
    isActive: true,
    createdAt: '2026-12-18',
  },
];

export default function SearchScreen() {
  const isDark = useIsDark();
  const [query, setQuery] = React.useState('');

  const filtered = MOCK_JOBS.filter((j) =>
    j.title.toLowerCase().includes(query.toLowerCase()) ||
    j.company.toLowerCase().includes(query.toLowerCase()) ||
    j.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View className="flex-row items-center px-4 py-4 border-b border-slate-200 dark:border-slate-700">
        <TouchableOpacity className="mr-3" onPress={() => {}}>
          <Text className="text-lg text-slate-900">←</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 dark:text-white">Cari Lowongan</Text>
      </View>

      <View className="p-4">
        <Input
          placeholder="Ketik judul pekerjaan, perusahaan, atau kategori..."
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <View className="px-4 gap-2.5 mb-4">
        <Badge variant="accent">Semua</Badge>
        <Badge variant="info">Teknologi</Badge>
        <Badge variant="info">Desain</Badge>
        <Badge variant="info">Tulisan</Badge>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => {}} className="mb-3.5">
            <JobCard job={item} onPress={() => {}} />
          </TouchableOpacity>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 80 }}
      />
    </SafeAreaView>
  );
}

