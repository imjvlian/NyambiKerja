import { View, Text, type ViewStyle } from 'react-native';
import { useTheme } from '../../store/themeStore';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: any;
  padding?: number;
}

export function Card({ children, className, style, padding = 16 }: CardProps) {
  const theme = useTheme();

  return (
    <View
      className={[
        'rounded-xl border shadow-sm overflow-hidden',
        'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700',
        `p-${padding}`,
        className,
      ].filter(Boolean).join(' ')}
      style={style}
    >
      {children}
    </View>
  );
}
