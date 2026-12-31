import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { createMealLogRequestSchema, foodCatalogItemSchema, mealTypeSchema, type FoodCatalogItem, type MealType, type NutritionTotals } from '@aivo/contracts';
import { z } from 'zod';

import { MobileHeader } from '@/components/layout/mobile-header';
import { AivoColors } from '@/constants/aivo-colors';
import { apiRequest } from '@/lib/api';

const searchResponseSchema = z.object({ items: z.array(foodCatalogItemSchema) });

function scaleNutrition(nutrition: NutritionTotals, factor: number): NutritionTotals {
  return {
    calories: Math.round(nutrition.calories * factor),
    proteinGrams: Math.round(nutrition.proteinGrams * factor),
    carbsGrams: Math.round(nutrition.carbsGrams * factor),
    fatGrams: Math.round(nutrition.fatGrams * factor),
  };
}

export default function MealSearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<FoodCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<FoodCatalogItem | null>(null);
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [servings, setServings] = useState('1');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async (search: string) => {
    setLoading(true);
    setError(null);
    try {
      const payload = await apiRequest<unknown>(`/api/v1/meals/search?q=${encodeURIComponent(search)}`);
      setItems(searchResponseSchema.parse(payload).items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to search the food catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void load(query), 250);
    return () => clearTimeout(timer);
  }, [load, query]);

  const confirm = async () => {
    if (!selected) return;
    const factor = Number.parseFloat(servings);
    if (!Number.isFinite(factor) || factor <= 0 || factor > 10) {
      setError('Servings must be between 0.1 and 10.');
      return;
    }
    const validated = createMealLogRequestSchema.safeParse({
      mealType,
      name: selected.name,
      nutrition: scaleNutrition(selected.nutrition, factor),
    });
    if (!validated.success) {
      setError('Unable to log this food item.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest('/api/v1/meals/logs', { method: 'POST', body: JSON.stringify(validated.data) });
      router.replace('/meal-plan');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save this meal.');
    } finally {
      setSubmitting(false);
    }
  };

  const factor = Number.parseFloat(servings);
  const previewNutrition = selected && Number.isFinite(factor) && factor > 0
    ? scaleNutrition(selected.nutrition, factor)
    : selected?.nutrition;

  return (
    <View style={styles.screen}>
      <MobileHeader title="Quick Search" />
      <View style={styles.searchBar}>
        <Text style={styles.icon}>{'\ue8b6'}</Text>
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search foods (e.g. Salmon, Oatmeal)"
          placeholderTextColor={AivoColors.onSurfaceVariant}
        />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? <ActivityIndicator color={AivoColors.primaryContainer} style={styles.center} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!loading && !error && items.length === 0 ? (
          <Text style={styles.empty}>No matching foods. Try a shorter search term.</Text>
        ) : null}
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            style={[styles.item, selected?.id === item.id && styles.itemSelected]}
            onPress={() => { setSelected(item); setServings('1'); setError(null); }}
          >
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemServing}>{item.servingLabel}</Text>
            <Text style={styles.itemNutrition}>
              {item.nutrition.calories} kcal • P: {item.nutrition.proteinGrams}g • C: {item.nutrition.carbsGrams}g • F: {item.nutrition.fatGrams}g
            </Text>
          </Pressable>
        ))}

        {selected && previewNutrition ? (
          <View style={styles.confirmPanel}>
            <Text style={styles.section}>Log Selection</Text>
            <Text style={styles.selectedName}>{selected.name}</Text>
            <Text style={styles.label}>Servings</Text>
            <TextInput
              style={styles.input}
              value={servings}
              onChangeText={setServings}
              keyboardType="decimal-pad"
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
            <Text style={styles.preview}>
              {previewNutrition.calories} kcal • P: {previewNutrition.proteinGrams}g • C: {previewNutrition.carbsGrams}g • F: {previewNutrition.fatGrams}g
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              style={[styles.confirmButton, submitting && styles.disabled]}
              onPress={() => void confirm()}
            >
              {submitting ? <ActivityIndicator color={AivoColors.onPrimaryContainer} /> : <Text style={styles.confirmText}>Log Meal</Text>}
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AivoColors.background },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, backgroundColor: AivoColors.surfaceContainer, borderRadius: 10, borderWidth: 1, borderColor: AivoColors.outlineVariant, paddingHorizontal: 12 },
  icon: { fontFamily: 'Material Symbols Outlined', fontSize: 20, color: AivoColors.primaryContainer },
  searchInput: { flex: 1, color: AivoColors.onSurface, fontSize: 14, paddingVertical: 12 },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  center: { marginVertical: 24 },
  item: { backgroundColor: AivoColors.surfaceContainer, borderRadius: 10, borderWidth: 1, borderColor: AivoColors.outlineVariant, padding: 14, gap: 4 },
  itemSelected: { borderColor: AivoColors.primaryContainer },
  itemName: { fontSize: 15, fontWeight: '600', color: AivoColors.onSurface },
  itemServing: { fontSize: 12, color: AivoColors.onSurfaceVariant },
  itemNutrition: { fontSize: 12, color: AivoColors.primary, marginTop: 2 },
  confirmPanel: { backgroundColor: AivoColors.surfaceLow, borderRadius: 12, borderWidth: 1, borderColor: AivoColors.outlineVariant, padding: 16, gap: 8, marginTop: 12 },
  section: { fontSize: 18, fontWeight: '700', color: AivoColors.onSurface },
  selectedName: { fontSize: 14, fontWeight: '600', color: AivoColors.onSurfaceVariant },
  label: { fontSize: 12, fontWeight: '600', color: AivoColors.onSurfaceVariant },
  input: { backgroundColor: AivoColors.surfaceContainer, borderRadius: 8, borderWidth: 1, borderColor: AivoColors.outlineVariant, color: AivoColors.onSurface, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  mealTypes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: AivoColors.surfaceContainer, borderRadius: 999, borderWidth: 1, borderColor: AivoColors.outlineVariant, paddingHorizontal: 12, paddingVertical: 7 },
  chipActive: { backgroundColor: AivoColors.primaryContainer, borderColor: AivoColors.primaryContainer },
  chipText: { fontSize: 12, fontWeight: '600', color: AivoColors.onSurfaceVariant },
  chipTextActive: { color: AivoColors.onPrimaryContainer },
  preview: { fontSize: 13, color: AivoColors.onSurface, marginTop: 4 },
  confirmButton: { backgroundColor: AivoColors.primaryContainer, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  confirmText: { color: AivoColors.onPrimaryContainer, fontSize: 14, fontWeight: '700' },
  disabled: { opacity: 0.6 },
  error: { fontSize: 13, color: '#ffb4ab' },
  empty: { fontSize: 13, color: AivoColors.onSurfaceVariant, textAlign: 'center', paddingVertical: 24 },
});
