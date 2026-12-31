-- Additive meal planning, meal logging, and AI food analysis storage.
CREATE TABLE IF NOT EXISTS "mealPlan" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "date" TEXT NOT NULL,
  "mealType" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "name" TEXT NOT NULL DEFAULT '',
  "calories" INTEGER NOT NULL DEFAULT 0,
  "proteinGrams" INTEGER NOT NULL DEFAULT 0,
  "carbsGrams" INTEGER NOT NULL DEFAULT 0,
  "fatGrams" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  UNIQUE ("userId", "date", "mealType")
);
CREATE INDEX IF NOT EXISTS "mealPlan_userId_date_idx" ON "mealPlan" ("userId", "date");

CREATE TABLE IF NOT EXISTS "mealLog" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "date" TEXT NOT NULL,
  "mealType" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "calories" INTEGER NOT NULL,
  "proteinGrams" INTEGER NOT NULL,
  "carbsGrams" INTEGER NOT NULL,
  "fatGrams" INTEGER NOT NULL,
  "loggedAt" TEXT NOT NULL,
  "analysisId" TEXT UNIQUE,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "mealLog_userId_date_idx" ON "mealLog" ("userId", "date");

CREATE TABLE IF NOT EXISTS "aiFoodAnalysis" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "date" TEXT NOT NULL,
  "mealType" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "foodsJson" TEXT NOT NULL,
  "calories" INTEGER NOT NULL,
  "proteinGrams" INTEGER NOT NULL,
  "carbsGrams" INTEGER NOT NULL,
  "fatGrams" INTEGER NOT NULL,
  "status" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "aiFoodAnalysis_userId_date_status_idx" ON "aiFoodAnalysis" ("userId", "date", "status");
