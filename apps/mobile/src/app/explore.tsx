import { ScrollView, StyleSheet, View } from 'react-native';

import { MobileHeader } from '@/components/layout/mobile-header';
import { ThemedText } from '@/components/themed-text';
import { AivoColors } from '@/constants/aivo-colors';

export default function ExploreScreen() {
  return (
    <View style={styles.screen}>
      <MobileHeader title="Explore" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.placeholder}>
          <ThemedText style={styles.placeholderText}>Common Layout — Content Area</ThemedText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AivoColors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 24,
  },
  placeholder: {
    flex: 1,
    minHeight: 320,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: AivoColors.outlineVariant,
    padding: 24,
  },
  placeholderText: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    fontWeight: '600',
    color: AivoColors.onSurfaceVariant,
    opacity: 0.7,
    textAlign: 'center',
  },
});
