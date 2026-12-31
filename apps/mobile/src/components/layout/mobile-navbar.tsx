import { useI18n } from '@/lib/i18n';
import { Link, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AivoColors } from '@/constants/aivo-colors';
import { ThemedText } from '@/components/themed-text';

const tabKeys = [
  { key: 'home', href: '/', labelKey: 'mobile.home', glyph: '\ue88a' },
  { key: 'daily-plan', href: '/explore', labelKey: 'mobile.dailyPlan', glyph: '\ue935' },
  { key: 'ai-coach', href: '/explore', labelKey: 'mobile.aiCoach', glyph: '\ue65f' },
  { key: 'meal-plan', href: '/meal-plan', labelKey: 'mobile.mealPlan', glyph: '\ue561' },
  { key: 'settings', href: '/explore', labelKey: 'mobile.settings', glyph: '\ue8b8' },
] as const;

function activeTabForPath(pathname: string): string {
  if (pathname.startsWith('/meal-plan') || pathname.startsWith('/meal')) return 'meal-plan';
  if (pathname.startsWith('/explore')) return 'daily-plan';
  return 'home';
}

export function MobileNavbar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const activeKey = activeTabForPath(pathname);

  return (
    <View style={[styles.navbar, { paddingBottom: insets.bottom }]}>
      {tabKeys.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <Link key={tab.key} href={tab.href as '/'} asChild>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={({ pressed }) => [
                styles.tab,
                isActive && styles.tabActive,
                pressed && styles.pressed,
              ]}
            >
              <ThemedText
                style={[
                  styles.icon,
                  isActive ? styles.iconActive : styles.iconInactive,
                ]}
              >
                {tab.glyph}
              </ThemedText>
              <ThemedText
                style={[styles.label, isActive ? styles.labelActive : styles.labelInactive]}
              >
                {t(tab.labelKey)}
              </ThemedText>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: AivoColors.surfaceLow,
    paddingHorizontal: 8,
    paddingTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AivoColors.outlineVariant,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 60,
  },
  tabActive: {
    backgroundColor: AivoColors.primaryContainer,
  },
  icon: {
    fontFamily: 'Material Symbols Outlined',
    fontSize: 22,
    lineHeight: 26,
  },
  iconActive: {
    color: AivoColors.onPrimaryContainer,
  },
  iconInactive: {
    color: AivoColors.onSurfaceVariant,
  },
  label: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  labelActive: {
    color: AivoColors.onPrimaryContainer,
  },
  labelInactive: {
    color: AivoColors.onSurfaceVariant,
  },
  pressed: {
    opacity: 0.85,
  },
});
