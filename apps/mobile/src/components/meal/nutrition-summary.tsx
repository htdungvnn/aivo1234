import { formatRemainingCalories, type NutritionTotals } from '@aivo/contracts';
import { StyleSheet, Text, View } from 'react-native';

import { AivoColors } from '@/constants/aivo-colors';

interface Props {
  consumed: NutritionTotals;
  targets: NutritionTotals;
  calorieProgress: number;
  remainingCalories: number;
}

export function NutritionSummary({ consumed, targets, calorieProgress, remainingCalories }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.label}>CALORIES CONSUMED</Text>
          <View style={styles.caloriesRow}>
            <Text style={styles.calories}>{consumed.calories.toLocaleString('en-US')}</Text>
            <Text style={styles.target}>/ {targets.calories.toLocaleString('en-US')} kcal</Text>
          </View>
        </View>
        <View style={styles.remainingPill}>
          <Text style={styles.remainingText}>{formatRemainingCalories(remainingCalories)}</Text>
        </View>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.round(calorieProgress * 100)}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AivoColors.surfaceContainer,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    padding: 20,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: AivoColors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  caloriesRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  calories: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '700',
    color: AivoColors.onSurface,
  },
  target: {
    fontSize: 16,
    color: AivoColors.onSurfaceVariant,
  },
  remainingPill: {
    backgroundColor: AivoColors.surfaceHigh,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  remainingText: {
    fontSize: 12,
    fontWeight: '600',
    color: AivoColors.primary,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#0c0e11',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: AivoColors.primaryContainer,
  },
});
