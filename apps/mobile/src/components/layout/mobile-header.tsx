import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AivoColors } from '@/constants/aivo-colors';
import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/lib/i18n';

export type MobileHeaderProps = {
  title: string;
  dateLabel?: string;
};

export function MobileHeader({ title, dateLabel }: MobileHeaderProps) {
  const insets = useSafeAreaInsets();
  const { t, setLocale, locale } = useI18n();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.identity}>
        <View style={styles.avatarWrap}>
          <Image style={styles.avatar} source={require('@/assets/images/icon.png')} />
          <View style={styles.statusDot} />
        </View>
        <View style={styles.titles}>
          <ThemedText style={styles.date}>{(dateLabel ?? t('mobile.dateLabel')).toUpperCase()}</ThemedText>
          <ThemedText style={styles.title}>{title}</ThemedText>
        </View>
      </View>

      <View style={styles.actions}>
        <View
          accessibilityRole="button"
          accessibilityLabel={t('common.language')}
          style={styles.localeToggle}
        >
          {(['vi', 'en'] as const).map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={value === 'vi' ? t('common.switchToVietnamese') : t('common.switchToEnglish')}
              accessibilityState={{ selected: locale === value }}
              onPress={() => setLocale(value)}
              style={[styles.localeButton, locale === value && styles.localeButtonActive]}
            >
              <ThemedText style={[styles.localeText, locale === value && styles.localeTextActive]}>
                {value === 'vi' ? 'VN' : 'EN'}
              </ThemedText>
            </Pressable>
          ))}
        </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.notifications')}
        style={({ pressed }) => [styles.notificationButton, pressed && styles.pressed]}
      >
        <ThemedText style={styles.bell}>notifications</ThemedText>
        <View style={styles.notificationDot} />
      </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AivoColors.surfaceLow,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarWrap: {
    position: 'relative',
    width: 40,
    height: 40,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AivoColors.surfaceHigh,
  },
  statusDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: AivoColors.primaryContainer,
    borderWidth: 2,
    borderColor: AivoColors.surfaceLow,
  },
  titles: {
    gap: 1,
  },
  date: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    fontWeight: '600',
    color: AivoColors.onSurfaceVariant,
  },
  title: {
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: -0.4,
    fontWeight: '800',
    color: AivoColors.onSurface,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  localeToggle: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    backgroundColor: AivoColors.surfaceHigh,
    padding: 2,
  },
  localeButton: {
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  localeButtonActive: {
    backgroundColor: AivoColors.primaryContainer,
  },
  localeText: {
    fontSize: 11,
    fontWeight: '700',
    color: AivoColors.onSurfaceVariant,
  },
  localeTextActive: {
    color: AivoColors.onPrimaryContainer,
  },
  notificationButton: {
    position: 'relative',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bell: {
    fontFamily: 'Material Symbols Outlined',
    fontSize: 24,
    color: AivoColors.onSurfaceVariant,
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AivoColors.primaryContainer,
  },
  pressed: {
    opacity: 0.7,
  },
});
