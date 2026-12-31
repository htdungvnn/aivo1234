import { z } from 'zod';

export const mealTypeSchema = z.enum(['breakfast', 'lunch', 'dinner', 'snack']);
export type MealType = z.infer<typeof mealTypeSchema>;

export const mealStatusSchema = z.enum(['planned', 'logged', 'skipped']);
export type MealStatus = z.infer<typeof mealStatusSchema>;

export const analysisStatusSchema = z.enum(['pending', 'confirmed']);
export type AnalysisStatus = z.infer<typeof analysisStatusSchema>;

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'Invalid UTC date');

export const nutritionTotalsSchema = z.object({
  calories: z.number().int().min(0).max(10000),
  proteinGrams: z.number().int().min(0).max(1000),
  carbsGrams: z.number().int().min(0).max(1000),
  fatGrams: z.number().int().min(0).max(1000),
});
export type NutritionTotals = z.infer<typeof nutritionTotalsSchema>;

export const DEFAULT_NUTRITION_TARGETS: NutritionTotals = Object.freeze({
  calories: 2100,
  proteinGrams: 150,
  carbsGrams: 210,
  fatGrams: 65,
});

export const mealPlanSchema = z.object({
  id: z.string(),
  userId: z.string(),
  date: dateSchema,
  mealType: mealTypeSchema,
  status: mealStatusSchema,
  name: z.string(),
  nutrition: nutritionTotalsSchema,
});
export type MealPlan = z.infer<typeof mealPlanSchema>;

export const mealLogSchema = z.object({
  id: z.string(),
  userId: z.string(),
  date: dateSchema,
  mealType: mealTypeSchema,
  name: z.string(),
  nutrition: nutritionTotalsSchema,
  loggedAt: z.string(),
  analysisId: z.string().nullable(),
});
export type MealLog = z.infer<typeof mealLogSchema>;

export const aiFoodAnalysisSchema = z.object({
  id: z.string(),
  userId: z.string(),
  date: dateSchema,
  mealType: mealTypeSchema,
  title: z.string(),
  foods: z.array(z.object({ name: z.string(), estimatedGrams: z.number().positive() })),
  nutrition: nutritionTotalsSchema,
  status: analysisStatusSchema,
});
export type AIFoodAnalysis = z.infer<typeof aiFoodAnalysisSchema>;

export const nutritionDayResponseSchema = z.object({
  date: dateSchema,
  targets: nutritionTotalsSchema,
  consumed: nutritionTotalsSchema,
  remainingCalories: z.number().int(),
  calorieProgress: z.number().min(0).max(1),
  plans: z.array(mealPlanSchema),
  logs: z.array(mealLogSchema),
  pendingAnalyses: z.array(aiFoodAnalysisSchema),
});
export type NutritionDayResponse = z.infer<typeof nutritionDayResponseSchema>;

export const foodCatalogItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  servingLabel: z.string(),
  nutrition: nutritionTotalsSchema,
});
export type FoodCatalogItem = z.infer<typeof foodCatalogItemSchema>;

export const createMealLogRequestSchema = z.object({
  analysisId: z.string().min(1).max(128).optional(),
  mealType: mealTypeSchema,
  name: z.string().trim().min(1).max(120),
  nutrition: nutritionTotalsSchema,
  loggedAt: z.string().datetime().optional(),
});
export type CreateMealLogRequest = z.infer<typeof createMealLogRequestSchema>;

export const updateMealLogRequestSchema = createMealLogRequestSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'At least one field is required',
);
export type UpdateMealLogRequest = z.infer<typeof updateMealLogRequestSchema>;

export const updateMealPlanRequestSchema = z.object({
  status: mealStatusSchema,
});
export type UpdateMealPlanRequest = z.infer<typeof updateMealPlanRequestSchema>;

export const analyzeFoodRequestSchema = z.object({
  imageBase64: z.string().regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
  mealType: mealTypeSchema.optional(),
});
export type AnalyzeFoodRequest = z.infer<typeof analyzeFoodRequestSchema>;

export const aiAnalysisResultSchema = z.object({
  title: z.string().trim().min(1).max(120),
  foods: z.array(z.object({
    name: z.string().trim().min(1).max(120),
    estimatedGrams: z.number().positive().max(5000),
  })).min(1).max(12),
  nutrition: nutritionTotalsSchema,
  mealType: mealTypeSchema.optional(),
});
export type AIAnalysisResult = z.infer<typeof aiAnalysisResultSchema>;

export const mealErrorCodeSchema = z.enum([
  'UNAUTHENTICATED',
  'VALIDATION_ERROR',
  'NOT_FOUND',
  'CONFLICT',
  'AI_UNAVAILABLE',
  'AI_INVALID_RESPONSE',
  'INTERNAL_ERROR',
]);
export type MealErrorCode = z.infer<typeof mealErrorCodeSchema>;

export const FOOD_CATALOG: readonly FoodCatalogItem[] = Object.freeze([
  {
    id: 'greek-yogurt-parfait',
    name: 'Greek Yogurt Parfait with Berries',
    servingLabel: '1 bowl (250g)',
    nutrition: { calories: 420, proteinGrams: 34, carbsGrams: 46, fatGrams: 11 },
  },
  {
    id: 'grilled-chicken-sweet-potato',
    name: 'Grilled Chicken Breast, Sweet Potato & Greens',
    servingLabel: '1 plate (380g)',
    nutrition: { calories: 610, proteinGrams: 52, carbsGrams: 58, fatGrams: 16 },
  },
  {
    id: 'grilled-salmon-quinoa',
    name: 'Grilled Salmon & Quinoa Bowl',
    servingLabel: '1 bowl (380g)',
    nutrition: { calories: 540, proteinGrams: 42, carbsGrams: 38, fatGrams: 24 },
  },
  {
    id: 'grass-fed-steak-rice',
    name: 'Grass-Fed Steak, Asparagus & Wild Rice',
    servingLabel: '1 plate (420g)',
    nutrition: { calories: 650, proteinGrams: 48, carbsGrams: 52, fatGrams: 24 },
  },
  {
    id: 'almonds-whey-shake',
    name: 'Almonds & Whey Protein Shake',
    servingLabel: '1 snack set (140g)',
    nutrition: { calories: 280, proteinGrams: 26, carbsGrams: 8, fatGrams: 15 },
  },
  {
    id: 'oatmeal-banana',
    name: 'Oatmeal with Banana & Peanut Butter',
    servingLabel: '1 bowl (300g)',
    nutrition: { calories: 380, proteinGrams: 14, carbsGrams: 56, fatGrams: 12 },
  },
  {
    id: 'avocado-toast-egg',
    name: 'Avocado Toast with Poached Eggs',
    servingLabel: '2 slices (240g)',
    nutrition: { calories: 430, proteinGrams: 20, carbsGrams: 36, fatGrams: 23 },
  },
  {
    id: 'turkey-wrap',
    name: 'Turkey & Hummus Whole Wheat Wrap',
    servingLabel: '1 wrap (260g)',
    nutrition: { calories: 470, proteinGrams: 36, carbsGrams: 48, fatGrams: 15 },
  },
  {
    id: 'tofu-stir-fry',
    name: 'Tofu & Vegetable Stir-Fry with Rice',
    servingLabel: '1 bowl (400g)',
    nutrition: { calories: 510, proteinGrams: 28, carbsGrams: 62, fatGrams: 16 },
  },
  {
    id: 'chicken-caesar-salad',
    name: 'Chicken Caesar Salad',
    servingLabel: '1 bowl (340g)',
    nutrition: { calories: 440, proteinGrams: 38, carbsGrams: 18, fatGrams: 24 },
  },
  {
    id: 'protein-smoothie',
    name: 'Berry Protein Smoothie',
    servingLabel: '1 glass (350ml)',
    nutrition: { calories: 260, proteinGrams: 28, carbsGrams: 30, fatGrams: 4 },
  },
  {
    id: 'apple-almond-butter',
    name: 'Apple Slices with Almond Butter',
    servingLabel: '1 serving (180g)',
    nutrition: { calories: 220, proteinGrams: 6, carbsGrams: 28, fatGrams: 10 },
  },
  {
    id: 'shrimp-tacos',
    name: 'Grilled Shrimp Tacos',
    servingLabel: '2 tacos (280g)',
    nutrition: { calories: 460, proteinGrams: 34, carbsGrams: 44, fatGrams: 16 },
  },
  {
    id: 'beef-burrito-bowl',
    name: 'Lean Beef Burrito Bowl',
    servingLabel: '1 bowl (430g)',
    nutrition: { calories: 620, proteinGrams: 44, carbsGrams: 64, fatGrams: 20 },
  },
  {
    id: 'cottage-cheese-pineapple',
    name: 'Cottage Cheese with Pineapple',
    servingLabel: '1 cup (220g)',
    nutrition: { calories: 210, proteinGrams: 24, carbsGrams: 20, fatGrams: 5 },
  },
  {
    id: 'egg-white-omelette',
    name: 'Egg White Omelette with Spinach',
    servingLabel: '1 omelette (220g)',
    nutrition: { calories: 190, proteinGrams: 26, carbsGrams: 8, fatGrams: 6 },
  },
]);

export function searchFoodCatalog(query: string): FoodCatalogItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...FOOD_CATALOG];
  return FOOD_CATALOG.filter((item) => item.name.toLowerCase().includes(normalized));
}

export function sumNutrition(items: readonly NutritionTotals[]): NutritionTotals {
  return items.reduce<NutritionTotals>(
    (total, item) => ({
      calories: total.calories + item.calories,
      proteinGrams: total.proteinGrams + item.proteinGrams,
      carbsGrams: total.carbsGrams + item.carbsGrams,
      fatGrams: total.fatGrams + item.fatGrams,
    }),
    { calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 },
  );
}

export function calculateNutritionDay(input: {
  date: string;
  plans: readonly MealPlan[];
  logs: readonly MealLog[];
  pendingAnalyses: readonly AIFoodAnalysis[];
}): NutritionDayResponse {
  const targets = DEFAULT_NUTRITION_TARGETS;
  const consumed = sumNutrition(input.logs.map((log) => log.nutrition));
  return {
    date: input.date,
    targets,
    consumed,
    remainingCalories: targets.calories - consumed.calories,
    calorieProgress: Math.min(consumed.calories / targets.calories, 1),
    plans: [...input.plans],
    logs: [...input.logs],
    pendingAnalyses: [...input.pendingAnalyses],
  };
}

export function formatRemainingCalories(remaining: number): string {
  return remaining >= 0
    ? `${remaining} kcal left`
    : `${Math.abs(remaining)} kcal over`;
}
