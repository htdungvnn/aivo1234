# AIVO Meal Plan: Mobile-First Feature Design

**Tài liệu này là đặc tả chính thức cho tính năng Meal của AIVO** (tênfile liên quan: `docs/features/nutrion.md`; lệnh `/build-feature docs/meal.md` được hiểu là tính năng này).

@Stitch mobile UI (approved source of truth):
https://stitch.google.com/projects/15267765262943648802?node-id=ece8ffb8baa2443a86da095256550881

**Mobile first**

Mình sẽ lấy HTML bạn cung cấp làm **UI source of truth** cho tính năng Meal Plan của AIVO.

**Định hướng:** Mobile First, triển khai bằng Expo + React Native, dùng chung Hono API với Web. Giữ nguyên thiết kế dark theme, màu cam chủ đạo và cấu trúc màn hình. Không tự redesign.

## 1. Cấu trúc màn hình

| Thứ tự | Component            | Chức năng                             |
| ------ | -------------------- | ------------------------------------- |
| 1      | `MealHeader`         | Avatar, ngày hiện tại, notifications  |
| 2      | `NutritionSummary`   | Calories consumed, remaining calories |
| 3      | `MacroProgress`      | Protein, Carbs, Fat                   |
| 4      | `AIFoodAnalysisCard` | Hiển thị kết quả AI phân tích món ăn  |
| 5      | `TodayMealPlan`      | Danh sách bữa ăn trong ngày           |
| 6      | `MealLogFAB`         | Thêm bữa ăn                           |
| 7      | `BottomNavigation`   | Điều hướng ứng dụng                   |

### UI Design Tokens

Giữ nguyên màu từ thiết kế:

| Token          | Giá trị   |
| -------------- | --------- |
| Background     | `#111317` |
| Surface        | `#1E2023` |
| Primary        | `#FF6B00` |
| Primary Light  | `#FFB693` |
| Text           | `#E2E2E6` |
| Secondary Text | `#E2BFB0` |
| Font Heading   | Manrope   |
| Font Body      | Inter     |

---

## 2. Nutrition Dashboard

### Hiển thị

```text
Calories Consumed

1,450 / 2,100 kcal

650 kcal left

Protein   118 / 150g
Carbs     142 / 210g
Fat        48 / 65g
```

### Logic

```ts
consumedCalories = sum(confirmedMealLogs.calories);

remainingCalories = targetCalories - consumedCalories;

calorieProgress = Math.min(consumedCalories / targetCalories, 1);
```

Quy tắc:

- Chỉ tính những bữa ăn đã được xác nhận.
- Không tính món ăn đang chờ AI confirmation.
- Không tính bữa ăn đã `skipped`.
- Không tính calories của bữa ăn chỉ mới `planned`.
- Cho phép calories vượt mục tiêu.
- Khi vượt mục tiêu, hiển thị số calories vượt thay vì `0 kcal left`.

**Lưu ý:** Trong HTML mẫu, các bữa đã logged có tổng 1.030 kcal, khác với 1.450 kcal trên dashboard. Khi triển khai phải lấy tổng từ backend, không hardcode.

---

## 3. AI Food Analysis

Đây là tính năng chính của AIVO Nutrition.

### User Flow

1. Người dùng chọn **Scan Food**.
2. Mở camera hoặc thư viện ảnh.
3. Chụp/chọn ảnh món ăn.
4. Upload ảnh.
5. AI phân tích món ăn.
6. Hiển thị kết quả ước tính.
7. Người dùng xác nhận hoặc chỉnh sửa.
8. Lưu vào Meal Log.

### AI Response

```ts
type AIFoodAnalysis = {
  id: string;
  imageUrl: string;

  foods: {
    name: string;
    estimatedGrams: number;
  }[];

  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };

  status: "pending" | "confirmed";
};
```

### Confirm & Log

Khi người dùng nhấn:

**Confirm & Log**

Hệ thống:

1. Kiểm tra kết quả AI hợp lệ.
2. Xác định bữa ăn cần ghi nhận.
3. Tạo Meal Log.
4. Cập nhật Nutrition Dashboard.
5. Chuyển AI Analysis sang trạng thái đã xác nhận.

Phải chống duplicate khi người dùng nhấn nhiều lần.

### Adjust

Cho phép chỉnh sửa:

- Tên món ăn.
- Khối lượng.
- Khẩu phần.
- Calories.
- Protein.
- Carbs.
- Fat.
- Loại bữa ăn.

**Quan trọng:** AI chỉ đưa ra ước tính. Người dùng phải xác nhận trước khi lưu.

---

## 4. Today's Meal Plan

### Các loại bữa ăn

```ts
type MealType = "breakfast" | "lunch" | "dinner" | "snack";
```

### Trạng thái

```ts
type MealStatus = "planned" | "logged" | "skipped";
```

| Status  | Ý nghĩa             |
| ------- | ------------------- |
| Planned | Bữa ăn dự kiến      |
| Logged  | Đã ghi nhận thực tế |
| Skipped | Bỏ qua bữa ăn       |

### Logic quan trọng

**Meal Plan và Meal Log phải là hai thực thể khác nhau.**

- `MealPlan`: Người dùng dự kiến ăn gì.
- `MealLog`: Người dùng thực tế đã ăn gì.

Ví dụ:

```text
Dinner Plan:
Steak + Rice
650 kcal

Actual Dinner:
Chicken + Rice
520 kcal
```

Dashboard phải cộng **520 kcal**, không phải 650 kcal.

Điều này giúp AIVO theo dõi dinh dưỡng chính xác hơn.

---

## 5. Floating Action Button

Thiết kế hiện tại có:

- Scan Food
- Voice Log
- Quick Search

Theo yêu cầu trước đó của bạn, **loại bỏ Voice Log**.

### FAB cuối cùng

```text
+ Log Meal
   ├── Scan Food
   └── Quick Search
```

**Scan Food**

- Chụp ảnh.
- AI phân tích món ăn.
- Xác nhận.
- Lưu.

**Quick Search**

- Tìm món ăn.
- Nhập khẩu phần.
- Ghi nhận thủ công.

Không cần voice logging.

---

## 6. Mobile Navigation

Sử dụng Expo Router.

```text
apps/mobile/
└── app/
    ├── (tabs)/
    │   ├── index.tsx
    │   ├── daily-plan.tsx
    │   ├── coach.tsx
    │   ├── meal-plan.tsx
    │   └── settings.tsx
    │
    └── meal/
        ├── scan.tsx
        ├── analysis.tsx
        ├── search.tsx
        └── [id].tsx
```

### Screen responsibilities

| Screen          | Chức năng                   |
| --------------- | --------------------------- |
| `meal-plan.tsx` | Nutrition dashboard + meals |
| `scan.tsx`      | Camera, chọn ảnh            |
| `analysis.tsx`  | AI result + confirmation    |
| `search.tsx`    | Tìm và ghi nhận món ăn      |
| `[id].tsx`      | Xem, sửa, xóa Meal Log      |

---

## 7. Backend API

Đề xuất Hono endpoints:

| Method | Endpoint                  | Chức năng                |
| ------ | ------------------------- | ------------------------ |
| GET    | `/api/v1/nutrition/day`   | Nutrition summary        |
| GET    | `/api/v1/meals/plans`     | Meal Plan theo ngày      |
| POST   | `/api/v1/meals/analyze`   | AI Food Analysis         |
| POST   | `/api/v1/meals/logs`      | Confirm & Log            |
| PATCH  | `/api/v1/meals/logs/:id`  | Chỉnh sửa                |
| DELETE | `/api/v1/meals/logs/:id`  | Xóa                      |
| PATCH  | `/api/v1/meals/plans/:id` | Cập nhật planned/skipped |

Tất cả endpoints phải xác thực người dùng qua Better Auth.

---

## 8. Quy tắc triển khai

### Mobile First

- Ưu tiên iOS và Android.
- Sử dụng React Native components.
- Không sử dụng HTML DOM hoặc Tailwind CDN.
- Hỗ trợ Safe Area.
- FAB không được che Bottom Navigation.
- Hỗ trợ loading, empty và error states.
- Giữ đúng UI design đã cung cấp.

### Shared Backend

```text
Expo Mobile
     |
     v
Hono API
     |
     +-- Nutrition Service
     +-- Meal Planning Service
     +-- AI Food Analysis Service
     |
     v
Cloudflare D1
```

Web có thể sử dụng lại API và shared contracts, nhưng không cần triển khai UI Web trong giai đoạn này.

---

## 9. Implementation Priority

| Phase | Scope                               |
| ----- | ----------------------------------- |
| 1     | Meal Plan UI + Nutrition Dashboard  |
| 2     | Meal Plan và Meal Log CRUD          |
| 3     | Camera + AI Food Analysis           |
| 4     | Confirm, Adjust và Quick Search     |
| 5     | Đồng bộ dữ liệu, kiểm thử và tối ưu |

### Khuyến nghị

**Giữ nguyên thiết kế Stitch/HTML hiện tại.**

Chỉ điều chỉnh ba điểm về chức năng:

1. **Bỏ Voice Log.**
2. **Phân biệt Meal Plan với Meal Log.**
3. **AI Food Analysis bắt buộc xác nhận trước khi tính vào Nutrition Dashboard.**

Như vậy, AIVO có thể phát triển Meal Plan theo hướng Mobile First mà không cần thiết kế lại giao diện.

**Tóm tắt thay đổi:** Mình giữ nguyên bố cục và design tokens, chuyển các thành phần thành React Native screens, đồng thời bổ sung logic dữ liệu để AI analysis, meal planning và nutrition tracking hoạt động nhất quán.

---

## 10. Approved Decisions (2026-12-31)

Các quyết định đã được xác nhận; không mở lại khi triển khai.

| Quyết định | Lựa chọn |
| --- | --- |
| Phạm vi | Triển khai toàn bộ Phase 1–5: Mobile UI, Meal Plan/Meal Log CRUD, Camera + AI Food Analysis, Confirm/Adjust/Quick Search |
| AI Food Analysis | Thêm binding `AI` (Cloudflare Workers AI) vào `apps/api/cloudflare.config.ts`, gọi vision model `@cf/meta/llama-3.2-11b-vision-instruct`; validate structured output bằng Zod; trả `503 AI_UNAVAILABLE` nếu binding/model chưa sẵn sàng |
| Ảnh món ăn | Không lưu ảnh, không thêm R2; `imageUrl` trong `AIFoodAnalysis` là data URI tạm thời trong phiên client để preview, không lưu trên server. Giới hạn upload: JPEG/PNG/WebP, tối đa 4 MB (~5.5 MB base64) |
| Nutrition targets | Hằng số mặc định: `2100 kcal`, protein `150g`, carbs `210g`, fat `65g` (khớp Stitch). Chưa có cấu hình/profile người dùng |
| Quick Search | Food catalog tĩnh trong `@aivo/contracts`, tìm kiếm/filter server-side theo tên (case-insensitive) |

### API Contracts (bổ sung, tất cả `/api/v1/*` bắt buộc Better Auth)

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| GET | `/api/v1/nutrition/day?date=YYYY-MM-DD` | Nutrition summary + meal plans + meal logs + pending AI analyses trong ngày (mặc định hôm nay theo UTC) |
| GET | `/api/v1/meals/plans?date=YYYY-MM-DD` | Meal plans theo ngày |
| PATCH | `/api/v1/meals/plans/:id` | Cập nhật `{ status: "planned" \| "skipped" }` |
| POST | `/api/v1/meals/analyze` | `{ imageBase64, mealType? }` → `AIFoodAnalysis` (`status: "pending"`, `id`, `foods`, `nutrition`, `mealType`) |
| POST | `/api/v1/meals/logs` | Confirm & Log: `{ analysisId?, mealType, name, calories, proteinGrams, carbsGrams, fatGrams, loggedAt? }` → `MealLog`; nếu có `analysisId` thì analysis chuyển `confirmed` và chỉ tạo 1 log (idempotent) |
| PATCH | `/api/v1/meals/logs/:id` | Chỉnh sửa Meal Log |
| DELETE | `/api/v1/meals/logs/:id` | Xóa Meal Log |
| GET | `/api/v1/meals/search?q=...` | Tìm món trong food catalog |

### Shared Contract Types (`packages/contracts/src/meal.ts`)

```ts
type MealType = "breakfast" | "lunch" | "dinner" | "snack";
type MealStatus = "planned" | "logged" | "skipped";
type AnalysisStatus = "pending" | "confirmed";

interface NutritionTotals { calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number; }
interface MealPlan { id: string; userId: string; date: string; mealType: MealType; status: MealStatus; name: string; nutrition: NutritionTotals; }
interface MealLog { id: string; userId: string; date: string; mealType: MealType; name: string; nutrition: NutritionTotals; loggedAt: string; analysisId: string | null; }
interface AIFoodAnalysis { id: string; userId: string; date: string; mealType: MealType; foods: { name: string; estimatedGrams: number }[]; nutrition: NutritionTotals; status: AnalysisStatus; }
interface NutritionDayResponse { date: string; targets: NutritionTotals; consumed: NutritionTotals; remainingCalories: number; calorieProgress: number; plans: MealPlan[]; logs: MealLog[]; pendingAnalyses: AIFoodAnalysis[]; }
interface FoodCatalogItem { id: string; name: string; servingLabel: string; nutrition: NutritionTotals; }
```

### Deterministic Nutrition Rules

- Mọi phép tính nằm ở `@aivo/contracts` (pure functions), không nằm trong prompt AI.
- `consumed = sum(mealLogs[nutrition])` — chỉ Meal Log đã lưu mới tính.
- `remainingCalories = targets.calories - consumed.calories` (âm khi vượt mục tiêu).
- `calorieProgress = Math.min(consumed.calories / targets.calories, 1)`; macro progress tương tự, clamp `[0, 1]`.
- Khi `remainingCalories < 0`, UI hiển thị `{abs(remaining)} kcal over`.
- Mọi số calories/macro là số nguyên không âm; từ chối `calories > 10000` hoặc macro `> 1000`.
- AI analysis có `status: "pending"` không bao giờ nằm trong `consumed`; chỉ sau `POST /api/v1/meals/logs` thành công mới tính.
- Confirm & Log chống duplicate: trong D1 transaction, chỉ chuyển `pending → confirmed` nếu `changes === 1`; nếu đã confirmed thì trả `409 CONFLICT` kèm `analysisId`, không tạo log thứ hai.
- Mọi query D1 đều lọc theo `userId` từ session (không tin client); PATCH/DELETE trả `404 NOT_FOUND` nếu không thuộc user hiện tại.
- `date` format `YYYY-MM-DD`, lưu theo UTC; mặc định ngày hiện tại nếu không truyền.

### Mobile UI Scope (theo approved Stitch screen)

- Route chính: `/meal-plan` (tab Meal Plan) gồm `MealHeader`, `NutritionSummary`, `MacroProgress`, `AIFoodAnalysisCard`, `TodayMealPlan`, `MealLogFAB` (chỉ **Scan Food** + **Quick Search**, **không Voice Log**).
- Sub-routes: `/meal/scan`, `/meal/analysis`, `/meal/search`, `/meal/[id]`.
- FAB nằm phía trên Bottom Navigation và không che navbar.
- Giữ nguyên design tokens trong `AivoColors` và layout dark theme; dùng Material Symbols font có sẵn.
- Hiển thị đầy đủ loading, empty, error, retry, offline states; không giả lập AI result hay lưu thành công khi API lỗi.
- Không triển khai UI Web trong giai đoạn này (Web dùng lại API/contracts khi cần).

### Explicit Exclusions

- Không voice logging.
- Không R2/image persistence; không lưu ảnh food trên server.
- Không user-editable calorie/macro targets, không Health Dashboard/AI Coach/Daily Plan UI.
- Không thay đổi Better Auth, migrations cũ, hoặc đẩy production migration/deploy khi chưa có authorization.

### Acceptance Criteria & Test Plan

1. `packages/contracts`: schema validation chặn macro âm, calories quá lớn, date sai định dạng; pure nutrition calculation đúng ví dụ spec (`1450/2100`, `650 kcal left`, vượt mục tiêu hiển thị over); food catalog search case-insensitive.
2. `apps/api` integration tests (Miniflare + D1, migration `0003_meal.sql`):
   - Unauthenticated → 401 cho mọi endpoint meal.
   - User A không đọc/sửa/xóa được plan, log, analysis của User B (ownership).
   - Chỉ Meal Log tính vào `consumed`; planned/skipped/pending AI analysis không tính.
   - Confirm & Log với cùng `analysisId` chỉ tạo 1 log, lần 2 → 409.
   - PATCH plan `planned ↔ skipped`, PATCH/DELETE log cập nhật đúng summary.
   - `/api/v1/meals/analyze` trả 503 khi `AI` binding không cấu hình; khi AI trả JSON hợp lệ thì lưu `pending` analysis; khi AI trả malformed JSON thì trả lỗi mà không lưu analysis.
   - `/api/v1/meals/search` trả đúng catalog items.
3. `apps/mobile`: `check-types`, `lint` pass; màn hình Meal Plan render đúng cấu trúc Stitch với dữ liệu từ API, FAB có 2 option, không Voice Log, xử lý loading/empty/error, camera permissions bị từ chối vẫn cho chọn ảnh từ thư viện.
4. OpenAPI spec bổ sung đầy đủ endpoints meal/nutrition.
5. Chạy `pnpm --filter @aivo/contracts test`, `pnpm --filter api exec vitest run` (sau `pnpm --filter api build`), `pnpm --filter api check-types`, `pnpm --filter mobile check-types`, `pnpm lint`.
