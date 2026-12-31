import type { NutritionTotals } from '@aivo/contracts';
import { StyleSheet, Text, View } from 'react-native';

import { AivoColors } from '@/constants/aivo-colors';

interface Props {
  consumed: NutritionTotals;
  targets: NutritionTotals;
}

const macros = [
  { key: 'proteinGrams', label: 'Protein', color: AivoColors.primaryContainer },
  { key: 'carbsGrams', label: 'Carbs', color: '#9ccaff' },
  { key: 'fatGrams', label: 'Fat', color: AivoColors.primary },
] as const;

export function MacroProgress({ consumed, targets }: Props) {
  return (
    <View style={styles.row}>
      {macros.map((macro) => {
        const value = consumed[macro.key];
        const target = targets[macro.key];
        const progress = target > 0 ? Math.min(value / target, 1) : 0;
        return (
          <View key={macro.key} style={styles.card}>
            <Text style={styles.label}>{macro.label}</Text>
            <Text style={styles.value}>
              {value}
              <Text style={styles.target}>/{target}g</Text>
            </Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round(progress * 100)}%`, backgroundColor: macro.color }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  card: {
    flex: 1,
    backgroundColor: AivoColors.surfaceLow,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    padding: 12,
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: AivoColors.onSurfaceVariant,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  target: {
    fontSize: 12,
    fontWeight: '400',
    color: AivoColors.onSurfaceVariant,
  },
  track: {
    height: 6,
    borderRadius: 999,
    backgroundColor: '#0c0e11',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
