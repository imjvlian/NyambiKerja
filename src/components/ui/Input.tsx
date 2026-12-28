import { Text, TextInput, View } from 'react-native';

interface Props {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'number-pad' | 'phone-pad';
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  autoComplete?: import('react-native').TextInputProps['autoComplete'];
}

export function Input({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, multiline, numberOfLines, maxLength, autoComplete }: Props) {
  return (
    <View className="gap-1.5">
      {label ? <Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">{label}</Text> : null}
      <TextInput
        value={value}
        autoCapitalize={secureTextEntry || keyboardType === 'email-address' ? 'none' : undefined}
        autoCorrect={secureTextEntry || keyboardType === 'email-address' ? false : undefined}
        maxLength={maxLength}
        autoComplete={autoComplete}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType ?? 'default'}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical={multiline ? 'top' : 'center'}
        className="min-h-[52px] rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
    </View>
  );
}
