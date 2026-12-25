import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

interface Props {
  value: number;
  size?: number;
  showValue?: boolean;
}

export function StarRating({ value, size = 16, showValue = false }: Props) {
  const full = Math.floor(value);
  const hasHalf = value - full >= 0.3;
  return (
    <View className="flex-row items-center gap-1.5">
      <View className="flex-row gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => {
          const name = i < full ? 'star' : i === full && hasHalf ? 'star-half' : 'star-outline';
          return <Ionicons key={i} name={name} size={size} color="#F59E0B" />;
        })}
      </View>
      {showValue ? (
        <Text className="text-sm font-bold text-slate-800 dark:text-slate-100">{value.toLocaleString('id-ID')}</Text>
      ) : null}
    </View>
  );
}
