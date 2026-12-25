import { Stack } from 'expo-router';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useTheme, useIsDark } from '../../store/themeStore';

export default function EmployerLayout() {
  const theme = useTheme();
  const isDark = useIsDark();

  return (
    <Stack>
      <Stack.Screen
        options={{
          headerTitle: 'Perusahaan',
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.textPrimary,
        }}
      />
    </Stack>
  );
}


