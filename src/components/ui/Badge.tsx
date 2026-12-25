import { View, Text } from 'react-native';
import { useTheme } from '../../store/themeStore';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'accent';
  className?: string;
}

export function Badge({ children, variant = 'info', className }: BadgeProps) {
  const theme = useTheme();

  const variants: Record<string, string> = {
    success: 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400',
    warning: 'bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-400',
    error: 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400',
    info: 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400',
    accent: 'bg-lime-500 text-slate-900',
  };

  return (
    <View
      className={[
        'px-3 py-1 rounded-full uppercase text-xs font-bold text-center',
        variants[variant],
        className,
      ].filter(Boolean).join(' ')}
    >
      <Text>{children}</Text>
    </View>
  );
}
