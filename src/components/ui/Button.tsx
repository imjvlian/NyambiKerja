import { Pressable, Text } from 'react-native';
import { useTheme } from '../../store/themeStore';

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  className?: string;
}

export function Button({ title, onPress, variant = 'primary', disabled, className }: ButtonProps) {
  const theme = useTheme();

  const base = 'px-8 py-3 rounded-xl items-center justify-center font-bold text-lg disabled:opacity-50';

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-lime-500 text-slate-900',
    outline: 'border-2 border-lime-500 text-lime-500',
    ghost: 'text-textPrimary',
    danger: 'bg-red-500 text-white',
  };

  const textColor =
    variant === 'primary' || variant === 'danger'
      ? 'text-white'
      : variant === 'outline'
      ? 'text-lime-500'
      : 'text-slate-900';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={[base, variants[variant], className].filter(Boolean).join(' ')}
    >
      <Text className={`${textColor} disabled:opacity-50`}>{title}</Text>
    </Pressable>
  );
}
