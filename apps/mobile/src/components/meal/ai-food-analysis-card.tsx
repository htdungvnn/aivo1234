import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { AIFoodAnalysis, CreateMealLogRequest } from '@aivo/contracts';

import { AivoColors } from '@/constants/aivo-colors';
import { apiRequest } from '@/lib/api';

interface Props {
  analysis: AIFoodAnalysis;
  onConfirmed: () => void;
}

export function AIFoodAnalysisCard({ analysis, onConfirmed }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const payload: CreateMealLogRequest = {
        analysisId: analysis.id,
        mealType: analysis.mealType,
        name: analysis.title,
        nutrition: analysis.nutrition,
      };
      await apiRequest('/api/v1/meals/logs', { method: 'POST', body: JSON.stringify(payload) });
      onConfirmed();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to confirm this estimate.');
    } finally {
      setSubmitting(false);
    }
  };

  const foodsLabel = analysis.foods
    .map((food) => `${food.name} (${Math.round(food.estimatedGrams)}g)`)
    .join(', ');

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.icon}>{'\ue65f'}</Text>
          <Text style={styles.heading}>AI Food Analysis</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Estimate • Needs Confirmation</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.estimateBox}>
          <Text style={styles.iconLarge}>{'\ue561'}</Text>
        </View>
        <View style={styles.details}>
          <Text style={styles.foodTitle} numberOfLines={2}>{analysis.title}</Text>
          <Text style={styles.portion} numberOfLines={2}>Est. Portion: {foodsLabel}</Text>
          <View style={styles.macros}>
            <Text style={styles.kcal}>{analysis.nutrition.calories} kcal</Text>
            <Text style={styles.macro}>P: {analysis.nutrition.proteinGrams}g</Text>
            <Text style={styles.macro}>C: {analysis.nutrition.carbsGrams}g</Text>
            <Text style={styles.macro}>F: {analysis.nutrition.fatGrams}g</Text>
          </View>
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          disabled={submitting}
          style={[styles.confirmButton, submitting && styles.disabled]}
          onPress={() => void confirm()}
        >
          {submitting ? (
            <ActivityIndicator color={AivoColors.onPrimaryContainer} />
          ) : (
            <Text style={styles.confirmText}>Confirm &amp; Log</Text>
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={submitting}
          style={styles.adjustButton}
          onPress={() => router.push({ pathname: '/meal/analysis', params: { analysisId: analysis.id } })}
        >
          <Text style={styles.adjustText}>Adjust</Text>
        </Pressable>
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
    borderLeftWidth: 4,
    borderLeftColor: AivoColors.primaryContainer,
    padding: 16,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontFamily: 'Material Symbols Outlined',
    fontSize: 20,
    color: AivoColors.primaryContainer,
  },
  iconLarge: {
    fontFamily: 'Material Symbols Outlined',
    fontSize: 36,
    color: AivoColors.primaryContainer,
  },
  heading: {
    fontSize: 14,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  badge: {
    backgroundColor: AivoColors.surfaceHigh,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: AivoColors.primary,
  },
  body: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  estimateBox: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: AivoColors.surfaceLow,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    gap: 4,
  },
  foodTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  portion: {
    fontSize: 12,
    color: AivoColors.onSurfaceVariant,
  },
  macros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 2,
  },
  kcal: {
    fontSize: 12,
    fontWeight: '600',
    color: AivoColors.primary,
  },
  macro: {
    fontSize: 12,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: AivoColors.primaryContainer,
    borderRadius: 8,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  confirmText: {
    fontSize: 14,
    fontWeight: '600',
    color: AivoColors.onPrimaryContainer,
  },
  adjustButton: {
    backgroundColor: AivoColors.surfaceLow,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    paddingVertical: 11,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  adjustText: {
    fontSize: 14,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  disabled: {
    opacity: 0.6,
  },
  error: {
    fontSize: 12,
    color: '#ffb4ab',
  },
});
