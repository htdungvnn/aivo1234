import type {
  AIFoodAnalysis,
  AnalysisStatus,
  MealLog,
  MealPlan,
  MealStatus,
  MealType,
  NutritionTotals,
} from '@aivo/contracts';

interface NutritionRow {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

interface MealPlanRow extends NutritionRow {
  id: string;
  userId: string;
  date: string;
  mealType: string;
  status: string;
  name: string;
}

interface MealLogRow extends NutritionRow {
  id: string;
  userId: string;
  date: string;
  mealType: string;
  name: string;
  loggedAt: string;
  analysisId: string | null;
}

interface AnalysisRow extends NutritionRow {
  id: string;
  userId: string;
  date: string;
  mealType: string;
  title: string;
  foodsJson: string;
  status: string;
  createdAt: string;
}

export const DEFAULT_PLAN_NAMES: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
};

function toNutrition(row: NutritionRow): NutritionTotals {
  return {
    calories: row.calories,
    proteinGrams: row.proteinGrams,
    carbsGrams: row.carbsGrams,
    fatGrams: row.fatGrams,
  };
}

export function planIdFor(userId: string, date: string, mealType: MealType): string {
  return `${userId}:${date}:${mealType}`;
}

export function mapMealPlan(row: MealPlanRow): MealPlan {
  return {
    id: row.id,
    userId: row.userId,
    date: row.date,
    mealType: row.mealType as MealType,
    status: row.status as MealStatus,
    name: row.name,
    nutrition: toNutrition(row),
  };
}

export function mapMealLog(row: MealLogRow): MealLog {
  return {
    id: row.id,
    userId: row.userId,
    date: row.date,
    mealType: row.mealType as MealType,
    name: row.name,
    nutrition: toNutrition(row),
    loggedAt: row.loggedAt,
    analysisId: row.analysisId,
  };
}

export function mapFoodAnalysis(row: AnalysisRow): AIFoodAnalysis {
  let foods: AIFoodAnalysis['foods'] = [];
  try {
    const parsed: unknown = JSON.parse(row.foodsJson);
    if (Array.isArray(parsed)) {
      foods = parsed.filter(
        (item): item is { name: string; estimatedGrams: number } =>
          typeof item === 'object'
          && item !== null
          && typeof (item as { name?: unknown }).name === 'string'
          && typeof (item as { estimatedGrams?: unknown }).estimatedGrams === 'number',
      );
    }
  } catch {
    foods = [];
  }
  return {
    id: row.id,
    userId: row.userId,
    date: row.date,
    mealType: row.mealType as MealType,
    title: row.title,
    foods,
    nutrition: toNutrition(row),
    status: row.status as AnalysisStatus,
  };
}

export async function ensureDefaultPlans(
  db: D1Database,
  userId: string,
  date: string,
): Promise<MealPlan[]> {
  const createdAt = new Date().toISOString();
  const statements = Object.keys(DEFAULT_PLAN_NAMES).map((mealType) =>
    db.prepare(
      'INSERT OR IGNORE INTO "mealPlan" ("id", "userId", "date", "mealType", "status", "name", "calories", "proteinGrams", "carbsGrams", "fatGrams", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, 0, ?, ?)',
    )
      .bind(planIdFor(userId, date, mealType as MealType), userId, date, mealType, 'planned', DEFAULT_PLAN_NAMES[mealType as MealType], createdAt, createdAt),
  );
  await db.batch(statements);
  return listPlans(db, userId, date);
}

export async function listPlans(db: D1Database, userId: string, date: string): Promise<MealPlan[]> {
  const result = await db.prepare(
    'SELECT * FROM "mealPlan" WHERE "userId" = ? AND "date" = ? ORDER BY "mealType"',
  ).bind(userId, date).all<MealPlanRow>();
  return result.results.map(mapMealPlan);
}

export async function listLogs(db: D1Database, userId: string, date: string): Promise<MealLog[]> {
  const result = await db.prepare(
    'SELECT * FROM "mealLog" WHERE "userId" = ? AND "date" = ? ORDER BY "loggedAt"',
  ).bind(userId, date).all<MealLogRow>();
  return result.results.map(mapMealLog);
}

export async function listPendingAnalyses(
  db: D1Database,
  userId: string,
  date: string,
): Promise<AIFoodAnalysis[]> {
  const result = await db.prepare(
    'SELECT * FROM "aiFoodAnalysis" WHERE "userId" = ? AND "date" = ? AND "status" = ? ORDER BY "createdAt" DESC',
  ).bind(userId, date, 'pending').all<AnalysisRow>();
  return result.results.map(mapFoodAnalysis);
}

export async function getAnalysisById(
  db: D1Database,
  userId: string,
  id: string,
): Promise<AIFoodAnalysis | null> {
  const row = await db.prepare(
    'SELECT * FROM "aiFoodAnalysis" WHERE "id" = ? AND "userId" = ?',
  ).bind(id, userId).first<AnalysisRow>();
  return row ? mapFoodAnalysis(row) : null;
}

export async function getLogById(
  db: D1Database,
  userId: string,
  id: string,
): Promise<MealLog | null> {
  const row = await db.prepare(
    'SELECT * FROM "mealLog" WHERE "id" = ? AND "userId" = ?',
  ).bind(id, userId).first<MealLogRow>();
  return row ? mapMealLog(row) : null;
}
