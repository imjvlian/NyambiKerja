import { Pressable, Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';

const CITY_OPTIONS = ['Jakarta', 'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Medan', 'Makassar', 'Denpasar'];

interface LocationPickerProps {
  visible: boolean;
  onClose: () => void;
}

export function LocationPicker({ visible, onClose }: LocationPickerProps) {
  const userLocation = useAppStore((s) => s.location);
  const setLocation = useAppStore((s) => s.setLocation);

  if (!visible) return null;

  return (
    <View className="mt-3">
      <Text className="font-bold text-slate-900 dark:text-white mb-3">Pilih Lokasi</Text>
      <View className="flex-row flex-wrap gap-2">
        {CITY_OPTIONS.map((city) => {
          const active = city === userLocation;
          return (
            <Pressable
              key={city}
              onPress={() => {
                setLocation(city);
                onClose();
              }}
              className={`rounded-xl px-3 py-2 text-center ${active ? 'bg-primary' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
            >
              <Text className={`font-semibold ${active ? 'text-slate-950' : 'text-slate-700 dark:text-slate-200'}`}>{city}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}