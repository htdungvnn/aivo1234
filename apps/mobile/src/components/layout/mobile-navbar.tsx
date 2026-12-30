import { Link, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AivoColors } from '@/constants/aivo-colors';
import { ThemedText } from '@/components/themed-text';

type TabItem = {
  key: string;
  href: string;
  label: string;
  icon: string;
  filled?: boolean;
};

const tabs: TabItem[] = [
  { key: 'home', href: '/', label: 'Home', icon: 'home', filled: true },
  { key: 'daily-plan', href: '/explore', label: 'Daily Plan', icon: 'calendar_today' },
  { key: 'ai-coach', href: '/explore', label: 'AI Coach', icon: 'auto_awesome' },
  { key: 'meal-plan', href: '/explore', label: 'Meal Plan', icon: 'restaurant_menu' },
  { key: 'settings', href: '/explore', label: 'Settings', icon: 'settings' },
];

function labelForPath(pathname: string): string {
  if (pathname.startsWith('/explore')) return 'Explore';
  return 'Home';
}

export function MobileNavbar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const current = labelForPath(pathname);

  return (
    <View style={[styles.navbar, { paddingBottom: insets.bottom }]}>
      {tabs.map((tab) => {
        const isActive = tab.label === current;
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
                {tab.icon}
              </ThemedText>
              <ThemedText
                style={[styles.label, isActive ? styles.labelActive : styles.labelInactive]}
              >
                {tab.label}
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
    fontSize: 18,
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
