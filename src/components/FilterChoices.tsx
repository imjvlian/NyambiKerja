import { Pressable, Text, View } from 'react-native';

interface Props<T extends string | number> {
  title: string;
  options: readonly T[];
  labels?: Record<T, string>;
  single?: boolean;
  value: T[];
  onChange: (next: T[]) => void;
}

export function FilterChoices<T extends string | number>({ title, options, labels, single, value, onChange }: Props<T>) {
  return (
    <View className="mt-2">
      <Text className="mb-1 text-base font-bold text-slate-900 dark:text-white">{title}</Text>
      <View className="flex-row flex-wrap gap-x-2">
        {options.map((item) => {
          const checked = value.includes(item);
          return (
            <Pressable key={item} accessibilityRole="checkbox" accessibilityState={{ checked }}
              className="min-h-[44px] justify-center"
              onPress={() => onChange(checked ? value.filter((v) => v !== item) : single ? [item] : [...value, item])}>
              <View className={`rounded-full px-3 py-2 ${checked ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
                <Text className={`text-sm font-semibold ${checked ? 'text-slate-950' : 'text-slate-700 dark:text-slate-200'}`}>
                  {labels?.[item] ?? item}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
