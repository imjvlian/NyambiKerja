import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../store/themeStore';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { Button } from '../components/ui/Button';
import { Link } from 'expo-router';

export default function Root() {
  const theme = useTheme();
  const { user, isAuthenticated } = useAuthStore();
  const { mode } = useThemeStore();

  // Jika belum selesai memuat auth dari AsyncStorage, tampilkan loading
  if (!isAuthenticated && user === null) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Memuat...</Text>
      </View>
    );
  }

  // Jika sudah login, arahkan berdasarkan role
  if (isAuthenticated && user) {
    if (user.role === 'job_seeker') {
      return <Link href="/(jobseeker)">Lanjut ke Beranda Pencari Kerja</Link>;
    }
    return <Link href="/(employer)">Lanjut ke Beranda Pemberi Kerja</Link>;
  }

  // Belum login, arahkan ke login
  return <Link href="/login">Masuk ke Login</Link>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
});

