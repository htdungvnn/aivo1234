import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { MealLog, MealPlan, MealType, NutritionTotals } from '@aivo/contracts';

import { AivoColors } from '@/constants/aivo-colors';
import { apiRequest } from '@/lib/api';

interface Props {
  plans: MealPlan[];
  logs: MealLog[];
  onPlanUpdated: () => void;
}

const mealVisuals: Record<MealType, { label: string; glyph: string; time: string }> = {
  breakfast: { label: 'Breakfast', glyph: '\ueb5d', time: '08:00 AM' },
  lunch: { label: 'Lunch', glyph: '\ue935', time: '01:15 PM' },
  snack: { label: 'Snacks', glyph: '\ue561', time: '04:00 PM' },
  dinner: { label: 'Dinner', glyph: '\ue936', time: '07:30 PM' },
};

function statusForPlan(plan: MealPlan, logs: MealLog[]): { label: string; color: string } {
  if (plan.status === 'skipped') return { label: 'Skipped', color: AivoColors.onSurfaceVariant };
  if (logs.some((log) => log.mealType === plan.mealType)) return { label: 'Logged', color: '#9ccaff' };
  return { label: 'Planned', color: AivoColors.primary };
}

function MealCard({
  plan,
  log,
  onToggle,
  toggling,
}: {
  plan: MealPlan;
  log?: MealLog;
  onToggle: () => void;
  toggling: boolean;
}) {
  const router = useRouter();
  const visual = mealVisuals[plan.mealType];
  const status = statusForPlan(plan, log ? [log] : []);
  const nutrition: NutritionTotals = log?.nutrition ?? plan.nutrition;
  const name = log?.name ?? plan.name;
  const skipped = plan.status === 'skipped';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={toggling}
      onPress={() => {
        if (log) router.push({ pathname: '/meal/[id]', params: { id: log.id } });
        else if (!skipped) onToggle();
      }}
      style={[styles.card, skipped && styles.cardSkipped]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.iconBox, skipped && styles.iconBoxSkipped]}>
            <Text style={[styles.glyph, skipped && styles.glyphSkipped]}>{visual.glyph}</Text>
          </View>
          <View>
            <Text style={styles.mealTitle}>{visual.label}</Text>
            <Text style={styles.time}>{visual.time}</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={toggling}
          onPress={onToggle}
          style={styles.statusBadge}
          hitSlop={8}
        >
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </Pressable>
      </View>
      <Text style={[styles.foodName, skipped && styles.foodNameSkipped]}>{name || 'No meal planned'}</Text>
      <View style={styles.footer}>
        <Text style={[styles.kcal, skipped && styles.footerMuted]}>{nutrition.calories} kcal</Text>
        <Text style={styles.footerMuted}>
          P: {nutrition.proteinGrams}g • C: {nutrition.carbsGrams}g • F: {nutrition.fatGrams}g
        </Text>
      </View>
    </Pressable>
  );
}

export function TodayMealPlan({ plans, logs, onPlanUpdated }: Props) {
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const togglePlan = async (plan: MealPlan) => {
    setTogglingId(plan.id);
    setError(null);
    try {
      await apiRequest(`/api/v1/meals/plans/${plan.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: plan.status === 'skipped' ? 'planned' : 'skipped' }),
      });
      onPlanUpdated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update meal plan.');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today&apos;s Meal Plan</Text>
        <Text style={styles.sectionCount}>{plans.length} Meals</Text>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {plans.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No meals planned for this day.</Text>
        </View>
      ) : null}
      {plans.map((plan) => {
        const matchingLog = logs.find((log) => log.mealType === plan.mealType);
        return (
          <MealCard
            key={plan.id}
            plan={plan}
            log={matchingLog}
            toggling={togglingId === plan.id}
            onToggle={() => void togglePlan(plan)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: AivoColors.onSurfaceVariant,
  },
  card: {
    backgroundColor: AivoColors.surfaceContainer,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    padding: 16,
    gap: 10,
  },
  cardSkipped: {
    backgroundColor: AivoColors.surfaceLow,
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: AivoColors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSkipped: {
    backgroundColor: AivoColors.surfaceContainer,
  },
  glyph: {
    fontFamily: 'Material Symbols Outlined',
    fontSize: 20,
    color: AivoColors.primary,
  },
  glyphSkipped: {
    color: AivoColors.onSurfaceVariant,
  },
  mealTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  time: {
    fontSize: 12,
    color: AivoColors.onSurfaceVariant,
  },
  statusBadge: {
    backgroundColor: AivoColors.surfaceHigh,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  foodName: {
    fontSize: 16,
    color: AivoColors.onSurface,
  },
  foodNameSkipped: {
    color: AivoColors.onSurfaceVariant,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AivoColors.outlineVariant,
    paddingTop: 8,
    gap: 8,
  },
  kcal: {
    fontSize: 12,
    fontWeight: '600',
    color: AivoColors.onSurface,
  },
  footerMuted: {
    fontSize: 12,
    color: AivoColors.onSurfaceVariant,
  },
  empty: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: AivoColors.outlineVariant,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: AivoColors.onSurfaceVariant,
  },
  error: {
    fontSize: 12,
    color: '#ffb4ab',
  },
});
