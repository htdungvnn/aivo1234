import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AivoColors } from '@/constants/aivo-colors';

export function MealLogFAB() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.container} pointerEvents="box-none">
      {open ? (
        <View style={styles.menu}>
          <Pressable
            accessibilityRole="button"
            style={styles.menuItem}
            onPress={() => {
              setOpen(false);
              router.push('/meal/scan');
            }}
          >
            <Text style={styles.menuIcon}>{'\ue3b0'}</Text>
            <Text style={styles.menuText}>Scan Food</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={styles.menuItem}
            onPress={() => {
              setOpen(false);
              router.push('/meal/search');
            }}
          >
            <Text style={styles.menuIcon}>{'\ue8b6'}</Text>
            <Text style={styles.menuText}>Quick Search</Text>
          </Pressable>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Log meal"
        style={styles.fab}
        onPress={() => setOpen((current) => !current)}
      >
        <Text style={styles.fabGlyph}>{open ? '\ue5cd' : '\ue145'}</Text>
        <Text style={styles.fabText}>{open ? 'Close' : '+ Log Meal'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 16,
    bottom: 92,
    alignItems: 'flex-end',
    gap: 10,
    zIndex: 40,
  },
  menu: {
    alignItems: 'flex-end',
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: AivoColors.surfaceHigh,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  menuIcon: {
    fontFamily: 'Material Symbols Outlined',
    fontSize: 20,
    color: AivoColors.primaryContainer,
  },
  menuText: {
    fontSize: 14,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AivoColors.primaryContainer,
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  fabGlyph: {
    fontFamily: 'Material Symbols Outlined',
    fontSize: 20,
    color: AivoColors.onPrimaryContainer,
  },
  fabText: {
    fontSize: 14,
    fontWeight: '600',
    color: AivoColors.onPrimaryContainer,
  },
});
