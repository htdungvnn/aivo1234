import { Slot, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { useMobileSession } from '@/components/auth-session-context';
import { MobileNavbar } from '@/components/layout/mobile-navbar';
import { AivoColors } from '@/constants/aivo-colors';

export function MobileCommonLayout() {
  const { user } = useMobileSession();
  const pathname = usePathname();
  const showNavbar = Boolean(user) && !pathname.startsWith('/login') && !pathname.startsWith('/auth');

  return (
    <SafeAreaProvider>
      <View style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
          <View style={styles.content}>
            <Slot />
          </View>
          {showNavbar && <MobileNavbar />}
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AivoColors.background,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
