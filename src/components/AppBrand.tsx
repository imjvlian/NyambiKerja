import { Image, Text, View } from 'react-native';

export function AppIcon({ size = 44 }: { size?: number }) {
  return (
    <Image source={require('../../assets/icon/web/icon-512.png')} accessible={false}
      style={{ width: size, height: size }} resizeMode="contain" />
  );
}

export function AppBrand() {
  return (
    <View className="flex-row items-center gap-3">
      <AppIcon />
      <Text className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Nyambi Kerja</Text>
    </View>
  );
}

export function LaunchScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-950" accessibilityRole="progressbar"
      accessibilityLabel="Membuka Nyambi Kerja">
      <AppIcon size={116} />
      <View className="absolute bottom-[12%] items-center gap-3">
        <Text className="text-2xl font-black tracking-tight text-white">Nyambi Kerja</Text>
        <View className="h-1 w-9 rounded-full bg-primary" />
      </View>
    </View>
  );
}
