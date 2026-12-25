import { Text, View } from 'react-native';

type Variant = 'accent' | 'success' | 'warning' | 'error' | 'neutral' | 'info';

const BOX: Record<Variant, string> = {
  accent: 'bg-primary/25 dark:bg-primary/20',
  success: 'bg-green-100 dark:bg-green-900/40',
  warning: 'bg-amber-100 dark:bg-amber-900/40',
  error: 'bg-red-100 dark:bg-red-900/40',
  neutral: 'bg-slate-100 dark:bg-slate-700',
  info: 'bg-blue-100 dark:bg-blue-900/40',
};

const TEXT: Record<Variant, string> = {
  accent: 'text-slate-900 dark:text-primary',
  success: 'text-green-700 dark:text-green-300',
  warning: 'text-amber-700 dark:text-amber-300',
  error: 'text-red-600 dark:text-red-300',
  neutral: 'text-slate-600 dark:text-slate-200',
  info: 'text-blue-700 dark:text-blue-300',
};

export function Badge({ label, variant = 'neutral' }: { label: string; variant?: Variant }) {
  return (
    <View className={`self-start rounded-full px-2.5 py-1 ${BOX[variant]}`}>
      <Text className={`text-[11px] font-bold uppercase ${TEXT[variant]}`}>{label}</Text>
    </View>
  );
}
