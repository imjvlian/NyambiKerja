import { Pressable, View } from 'react-native';

interface Props {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel?: string;
}

export function SwitchToggle({ value, onValueChange, accessibilityLabel }: Props) {
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      className={`h-7 w-12 justify-center rounded-full px-0.5 ${value ? 'bg-[#84CC16]' : 'bg-slate-300 dark:bg-slate-700'}`}>
      <View className={`h-6 w-6 rounded-full bg-white shadow-sm ${value ? 'self-end' : 'self-start'}`} />
    </Pressable>
  );
}
