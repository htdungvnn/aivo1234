import { Slot } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { MobileNavbar } from '@/components/layout/mobile-navbar';
import { AivoColors } from '@/constants/aivo-colors';

export function MobileCommonLayout() {
  return (
    <SafeAreaProvider>
      <View style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
          <View style={styles.content}>
            <Slot />
          </View>
          <MobileNavbar />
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
