import { TextInput, View, Text } from 'react-native';
import { useTheme } from '../../store/themeStore';

interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: string;
  label?: string;
  error?: string;
  className?: string;
}

export function Input({
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  label,
  error,
  className,
}: InputProps) {
  const theme = useTheme();

  return (
    <View className="gap-1.5">
      {label && (
        <Text className="text-sm font-semibold text-slate-500">{label}</Text>
      )}
      <TextInput
        className={[
          'px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-base min-h-[52px]',
          error ? 'border-red-500' : '',
          className,
        ].filter(Boolean).join(' ')}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType as any}
      />
      {error && <Text className="text-xs text-red-500 mt-1">{error}</Text>}
    </View>
  );
}
