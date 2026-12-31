import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  createMealLogRequestSchema,
  mealTypeSchema,
  type MealType,
  type NutritionTotals,
} from '@aivo/contracts';

import { MobileHeader } from '@/components/layout/mobile-header';
import { AivoColors } from '@/constants/aivo-colors';
import { apiRequest } from '@/lib/api';
import { getMealPreview } from '@/lib/meal-preview';
import { useMealDay } from '@/hooks/use-meal-day';

export default function MealAnalysisScreen() {
  const params = useLocalSearchParams<{ analysisId?: string }>();
  const router = useRouter();
  const day = useMealDay();
  const analysis = day.data?.pendingAnalyses.find((item) => item.id === params.analysisId);

  const [name, setName] = useState('');
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [nutrition, setNutrition] = useState<NutritionTotals>({ calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!analysis) return;
    setName(analysis.title);
    setMealType(analysis.mealType);
    setNutrition(analysis.nutrition);
  }, [analysis]);

  const updateMacro = (key: keyof NutritionTotals, value: string) => {
    const parsed = Number.parseInt(value, 10);
    setNutrition((current) => ({ ...current, [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 }));
  };

  const confirm = async () => {
    if (!params.analysisId) return;
    const validated = createMealLogRequestSchema.safeParse({
      analysisId: params.analysisId,
      mealType,
      name,
      nutrition,
    });
    if (!validated.success) {
      setError('Check the meal name and nutrition values.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest('/api/v1/meals/logs', { method: 'POST', body: JSON.stringify(validated.data) });
      router.replace('/meal-plan');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to confirm this estimate.');
    } finally {
      setSubmitting(false);
    }
  };

  const preview = params.analysisId ? getMealPreview(params.analysisId) : undefined;

  return (
    <View style={styles.screen}>
      <MobileHeader title="Adjust Estimate" />
      {day.loading ? (
        <ActivityIndicator style={styles.center} color={AivoColors.primaryContainer} />
      ) : !analysis ? (
        <View style={styles.center}>
          <Text style={styles.error}>{day.error ?? 'Pending analysis not found.'}</Text>
          <Text style={styles.retry} onPress={() => router.replace('/meal-plan')}>Back to Meal Plan</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {preview ? <Image source={{ uri: preview }} style={styles.preview} resizeMode="cover" /> : null}
          <Text style={styles.badge}>Estimate • Needs Confirmation</Text>
          <Text style={styles.section}>Meal Details</Text>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Meal name"
            placeholderTextColor={AivoColors.onSurfaceVariant}
          />
          <Text style={styles.label}>Meal type</Text>
          <View style={styles.mealTypes}>
            {mealTypeSchema.options.map((type) => (
              <Pressable
                key={type}
                accessibilityRole="button"
                style={[styles.chip, mealType === type && styles.chipActive]}
                onPress={() => setMealType(type)}
              >
                <Text style={[styles.chipText, mealType === type && styles.chipTextActive]}>{type}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.section}>Nutrition</Text>
          <View style={styles.grid}>
            {([
              ['calories', 'Calories (kcal)'],
              ['proteinGrams', 'Protein (g)'],
              ['carbsGrams', 'Carbs (g)'],
              ['fatGrams', 'Fat (g)'],
            ] as const).map(([key, label]) => (
              <View key={key} style={styles.field}>
                <Text style={styles.label}>{label}</Text>
                <TextInput
                  style={styles.input}
                  value={String(nutrition[key])}
                  onChangeText={(value) => updateMacro(key, value)}
                  keyboardType="number-pad"
                />
              </View>
            ))}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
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
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AivoColors.background },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  preview: { width: '100%', height: 200, borderRadius: 12, borderWidth: 1, borderColor: AivoColors.outlineVariant },
  badge: { alignSelf: 'flex-start', fontSize: 12, fontWeight: '600', color: AivoColors.primary, backgroundColor: AivoColors.surfaceHigh, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  section: { fontSize: 18, fontWeight: '700', color: AivoColors.onSurface, marginTop: 8 },
  label: { fontSize: 12, fontWeight: '600', color: AivoColors.onSurfaceVariant },
  input: { backgroundColor: AivoColors.surfaceContainer, borderRadius: 8, borderWidth: 1, borderColor: AivoColors.outlineVariant, color: AivoColors.onSurface, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  mealTypes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: AivoColors.surfaceContainer, borderRadius: 999, borderWidth: 1, borderColor: AivoColors.outlineVariant, paddingHorizontal: 12, paddingVertical: 7 },
  chipActive: { backgroundColor: AivoColors.primaryContainer, borderColor: AivoColors.primaryContainer },
  chipText: { fontSize: 12, fontWeight: '600', color: AivoColors.onSurfaceVariant },
  chipTextActive: { color: AivoColors.onPrimaryContainer },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  field: { width: '47%', gap: 6 },
  confirmButton: { backgroundColor: AivoColors.primaryContainer, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  confirmText: { color: AivoColors.onPrimaryContainer, fontSize: 14, fontWeight: '700' },
  disabled: { opacity: 0.6 },
  error: { fontSize: 13, color: '#ffb4ab' },
  retry: { fontSize: 14, fontWeight: '600', color: AivoColors.primary },
});
