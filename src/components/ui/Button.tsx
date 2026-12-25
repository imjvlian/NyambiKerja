import { Pressable, Text } from 'react-native';

type Variant = 'primary' | 'outline' | 'danger';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  className?: string;
}

export function Button({ title, onPress, variant = 'primary', disabled, className = '' }: Props) {
  const box =
    variant === 'primary'
      ? 'bg-primary active:opacity-80'
      : variant === 'danger'
        ? 'bg-red-500 active:opacity-80'
        : 'border-2 border-primary-600 bg-transparent active:opacity-70';
  const tone = variant === 'outline' ? 'text-primary-600 dark:text-primary' : 'text-slate-950';
  const dangerTone = variant === 'danger' ? 'text-white' : tone;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`items-center justify-center rounded-xl px-5 py-3.5 ${box} ${disabled ? 'opacity-40' : ''} ${className}`}>
      <Text className={`text-base font-bold ${dangerTone}`}>{title}</Text>
    </Pressable>
  );
}
