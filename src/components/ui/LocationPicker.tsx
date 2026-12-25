import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, useGpsLocation } from '@/store/useAppStore';

const CITY_OPTIONS = ['Jakarta', 'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Medan', 'Makassar', 'Denpasar'];

interface LocationPickerProps {
  visible: boolean;
  onClose: () => void;
}

export function LocationPicker({ visible, onClose }: LocationPickerProps) {
  const userLocation = useAppStore((s) => s.location);
  const setLocation = useAppStore((s) => s.setLocation);
  const gpsLoading = useAppStore((s) => s.gpsLoading);
  const { start: detectGps } = useGpsLocation();

  if (!visible) return null;

  return (
    <View className="mt-3">
      <Text className="font-bold text-slate-900 dark:text-white mb-3">Pilih Lokasi</Text>

      <Pressable
        onPress={() => {
          detectGps();
        }}
        disabled={gpsLoading}
        className={`rounded-xl px-3 py-2 flex-row items-center justify-center gap-2 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mb-3 w-full ${gpsLoading ? 'opacity-60' : ''}`}
      >
        {gpsLoading ? (
          <>
            <ActivityIndicator size="small" color="#D4FF00" />
            <Text className="font-semibold text-slate-700 dark:text-slate-200">Mendeteksi lokasi...</Text>
          </>
        ) : (
          <>
            <Ionicons name="logo-ionic" size={16} color="#D4FF00" />
            <Text className="font-semibold text-slate-700 dark:text-slate-200">Gunakan Lokasi Saya (GPS)</Text>
          </>
        )}
      </Pressable>

      {gpsLoading && (
        <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">Mendeteksi lokasi...</Text>
      )}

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