import { describe, expect, it } from 'vitest';
import {
  DEFAULT_NUTRITION_TARGETS,
  FOOD_CATALOG,
  analyzeFoodRequestSchema,
  calculateNutritionDay,
  createMealLogRequestSchema,
  dateSchema,
  formatRemainingCalories,
  nutritionTotalsSchema,
  searchFoodCatalog,
  sumNutrition,
} from './meal';

describe('meal contracts', () => {
  it('rejects negative or excessive nutrition values', () => {
    expect(nutritionTotalsSchema.safeParse({ calories: -1, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 }).success).toBe(false);
    expect(nutritionTotalsSchema.safeParse({ calories: 10001, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 }).success).toBe(false);
    expect(nutritionTotalsSchema.safeParse({ calories: 540, proteinGrams: 42, carbsGrams: 38, fatGrams: 24 }).success).toBe(true);
  });

  it('validates date format and create log payloads', () => {
    expect(dateSchema.safeParse('2026-12-31').success).toBe(true);
    expect(dateSchema.safeParse('2026-13-01').success).toBe(false);
    expect(dateSchema.safeParse('2026-02-30').success).toBe(false);
    expect(createMealLogRequestSchema.safeParse({
      mealType: 'lunch',
      name: 'Grilled Chicken',
      nutrition: { calories: 610, proteinGrams: 52, carbsGrams: 58, fatGrams: 16 },
    }).success).toBe(true);
    expect(analyzeFoodRequestSchema.safeParse({ imageBase64: 'data:image/gif;base64,R0lGODlh' }).success).toBe(false);
    expect(analyzeFoodRequestSchema.safeParse({ imageBase64: 'data:image/jpeg;base64,/9j/4AAQ' }).success).toBe(true);
  });

  it('sums only meal logs and reports remaining calories', () => {
    const date = '2026-12-31';
    const nutrition = { calories: 1450, proteinGrams: 118, carbsGrams: 142, fatGrams: 48 };
    const day = calculateNutritionDay({
      date,
      plans: [{
        id: 'p1', userId: 'u1', date, mealType: 'dinner', status: 'planned', name: 'Steak',
        nutrition: { calories: 650, proteinGrams: 48, carbsGrams: 52, fatGrams: 24 },
      }],
      logs: [{
        id: 'l1', userId: 'u1', date, mealType: 'lunch', name: 'Chicken', nutrition,
        loggedAt: `${date}T12:00:00.000Z`, analysisId: null,
      }],
      pendingAnalyses: [{
        id: 'a1', userId: 'u1', date, mealType: 'breakfast', title: 'Salmon', foods: [],
        nutrition: { calories: 540, proteinGrams: 42, carbsGrams: 38, fatGrams: 24 }, status: 'pending',
      }],
    });
    expect(day.consumed).toEqual(nutrition);
    expect(day.remainingCalories).toBe(650);
    expect(day.calorieProgress).toBeCloseTo(1450 / 2100);
    expect(day.targets).toEqual(DEFAULT_NUTRITION_TARGETS);
    expect(formatRemainingCalories(650)).toBe('650 kcal left');
    expect(formatRemainingCalories(-120)).toBe('120 kcal over');
  });

  it('caps calorie progress at 1 when over target', () => {
    const day = calculateNutritionDay({
      date: '2026-12-31',
      plans: [],
      logs: [{
        id: 'l1', userId: 'u1', date: '2026-12-31', mealType: 'dinner', name: 'Feast',
        nutrition: { calories: 2500, proteinGrams: 120, carbsGrams: 200, fatGrams: 90 },
        loggedAt: '2026-12-31T19:00:00.000Z', analysisId: null,
      }],
      pendingAnalyses: [],
    });
    expect(day.calorieProgress).toBe(1);
    expect(day.remainingCalories).toBe(-400);
    expect(formatRemainingCalories(day.remainingCalories)).toBe('400 kcal over');
  });

  it('searches food catalog case-insensitively', () => {
    expect(FOOD_CATALOG.length).toBeGreaterThanOrEqual(15);
    expect(searchFoodCatalog('SALMON').every((item) => item.name.toLowerCase().includes('salmon'))).toBe(true);
    expect(searchFoodCatalog('').length).toBe(FOOD_CATALOG.length);
    expect(sumNutrition([DEFAULT_NUTRITION_TARGETS, DEFAULT_NUTRITION_TARGETS]).calories).toBe(4200);
  });
});
