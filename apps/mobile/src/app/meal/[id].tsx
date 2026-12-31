import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  mealLogSchema,
  mealTypeSchema,
  updateMealLogRequestSchema,
  type MealType,
  type NutritionTotals,
} from '@aivo/contracts';

import { MobileHeader } from '@/components/layout/mobile-header';
import { AivoColors } from '@/constants/aivo-colors';
import { apiRequest } from '@/lib/api';
import { useMealDay } from '@/hooks/use-meal-day';

export default function MealLogDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const day = useMealDay();
  const log = day.data?.logs.find((item) => item.id === params.id);

  const [name, setName] = useState('');
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [nutrition, setNutrition] = useState<NutritionTotals>({ calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    if (!log) return;
    setName(log.name);
    setMealType(log.mealType);
    setNutrition(log.nutrition);
  }, [log]);

  const updateMacro = (key: keyof NutritionTotals, value: string) => {
    const parsed = Number.parseInt(value, 10);
    setNutrition((current) => ({ ...current, [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 }));
  };

  const save = async () => {
    if (!params.id) return;
    const validated = updateMealLogRequestSchema.safeParse({ name, mealType, nutrition });
    if (!validated.success) {
      setError('Check the meal name and nutrition values.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const payload = await apiRequest<unknown>(`/api/v1/meals/logs/${params.id}`, {
        method: 'PATCH',
        body: JSON.stringify(validated.data),
      });
      mealLogSchema.parse((payload as { log: unknown }).log);
      router.replace('/meal-plan');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update this meal.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!params.id) return;
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/meals/logs/${params.id}`, { method: 'DELETE' });
      setDeleted(true);
      router.replace('/meal-plan');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to delete this meal.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <MobileHeader title="Meal Details" />
      {day.loading ? (
        <ActivityIndicator style={styles.center} color={AivoColors.primaryContainer} />
      ) : !log || deleted ? (
        <View style={styles.center}>
          <Text style={styles.error}>{day.error ?? 'Meal log not found.'}</Text>
          <Text style={styles.retry} onPress={() => router.replace('/meal-plan')}>Back to Meal Plan</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} />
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
          <Pressable disabled={busy} style={[styles.saveButton, busy && styles.disabled]} onPress={() => void save()}>
            <Text style={styles.saveText}>Save Changes</Text>
          </Pressable>
          <Pressable disabled={busy} style={[styles.deleteButton, busy && styles.disabled]} onPress={() => void remove()}>
            <Text style={styles.deleteText}>Delete Meal</Text>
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
  saveButton: { backgroundColor: AivoColors.primaryContainer, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  saveText: { color: AivoColors.onPrimaryContainer, fontSize: 14, fontWeight: '700' },
  deleteButton: { borderRadius: 10, borderWidth: 1, borderColor: '#93000a', paddingVertical: 14, alignItems: 'center' },
  deleteText: { color: '#ffb4ab', fontSize: 14, fontWeight: '600' },
  disabled: { opacity: 0.6 },
  error: { fontSize: 13, color: '#ffb4ab' },
  retry: { fontSize: 14, fontWeight: '600', color: AivoColors.primary },
});
