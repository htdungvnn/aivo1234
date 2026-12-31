import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useMealDay } from '@/hooks/use-meal-day';

import { MobileHeader } from '@/components/layout/mobile-header';
import { AIFoodAnalysisCard } from '@/components/meal/ai-food-analysis-card';
import { MacroProgress } from '@/components/meal/macro-progress';
import { MealLogFAB } from '@/components/meal/meal-log-fab';
import { NutritionSummary } from '@/components/meal/nutrition-summary';
import { TodayMealPlan } from '@/components/meal/today-meal-plan';
import { AivoColors } from '@/constants/aivo-colors';

export default function MealPlanScreen() {
  const { data, loading, error, refresh } = useMealDay();

  return (
    <View style={styles.screen}>
      <MobileHeader title="Meal Plan" />
      {loading ? (
        <View style={styles.state}>
          <Text style={styles.stateText}>Loading nutrition data…</Text>
        </View>
      ) : error || !data ? (
        <View style={styles.state}>
          <Text style={styles.stateText}>{error ?? 'Unable to load nutrition data.'}</Text>
          <Text style={styles.retry} onPress={refresh}>Retry</Text>
        </View>
      ) : (
        <View style={styles.content}>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            <View style={styles.summaryCard}>
              <NutritionSummary
                consumed={data.consumed}
                targets={data.targets}
                calorieProgress={data.calorieProgress}
                remainingCalories={data.remainingCalories}
              />
              <MacroProgress consumed={data.consumed} targets={data.targets} />
            </View>

            {data.pendingAnalyses.map((analysis) => (
              <AIFoodAnalysisCard key={analysis.id} analysis={analysis} onConfirmed={refresh} />
            ))}

            <TodayMealPlan plans={data.plans} logs={data.logs} onPlanUpdated={refresh} />
          </ScrollView>
          <MealLogFAB />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AivoColors.background,
  },
  content: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 180,
    gap: 24,
  },
  summaryCard: {
    gap: 0,
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  stateText: {
    fontSize: 14,
    color: AivoColors.onSurfaceVariant,
    textAlign: 'center',
  },
  retry: {
    fontSize: 14,
    fontWeight: '600',
    color: AivoColors.primary,
  },
});
