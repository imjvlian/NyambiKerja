import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useAccentColor } from '@/hooks/useAccentColor';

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
  const [visible, setVisible] = useState(false);
  const accent = useAccentColor();
  const field = (
    <TextInput
      accessibilityLabel={label}
      value={value}
      autoCapitalize={secureTextEntry || keyboardType === 'email-address' ? 'none' : undefined}
      autoCorrect={secureTextEntry || keyboardType === 'email-address' ? false : undefined}
      maxLength={maxLength}
      autoComplete={autoComplete}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
      secureTextEntry={secureTextEntry && !visible}
      keyboardType={keyboardType ?? 'default'}
      multiline={multiline}
      numberOfLines={numberOfLines}
      textAlignVertical={multiline ? 'top' : 'center'}
      className={`min-h-[52px] rounded-xl border border-slate-200 bg-white pl-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${secureTextEntry ? 'pr-14' : 'pr-4'}`}
    />
  );
  return (
    <View className="gap-1.5">
      {label ? <Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">{label}</Text> : null}
      {secureTextEntry ? (
        <View>
          {field}
          <Pressable accessibilityRole="button"
            accessibilityLabel={`${visible ? 'Sembunyikan' : 'Tampilkan'} ${label?.toLowerCase() ?? 'kata sandi'}`}
            onPress={() => setVisible(value => !value)}
            className="absolute bottom-0 right-0 top-0 w-12 items-center justify-center active:opacity-60">
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={21} color={accent} />
          </Pressable>
        </View>
      ) : field}
    </View>
  );
}
