# AIVO Health Dashboard: Mobile-First Feature Design

**Feature:** Health Dashboard & AI Health Insights  
**Platform:** Expo + React Native (iOS & Android)  
**Backend:** Hono + Cloudflare Workers + D1  
**Authentication:** Better Auth  
**Status:** Feature Design Specification

@Sticth UI :
https://stitch.google.com/projects/15267765262943648802?node-id=ccc9cf3b076f4beb991b1a7e1654d959

Mình sẽ sử dụng HTML bạn cung cấp làm **UI source of truth** cho màn hình Home của AIVO.

Health Dashboard đóng vai trò **trung tâm theo dõi sức khỏe**, tổng hợp dữ liệu từ Meal Plan, AI Coach, Daily Plan và Health Tracking.

**Nguyên tắc:**

- Giữ nguyên thiết kế Stitch/HTML đã duyệt.
- Mobile First.
- Không hardcode dữ liệu sức khỏe.
- Không tạo số liệu giả khi thiếu dữ liệu.
- AI Insights phải dựa trên dữ liệu thực tế.
- Dùng chung backend và contracts với Web.

---

# 1. Tổng quan tính năng

Health Dashboard gồm 5 phần chính:

| Feature              | Description                             |
| -------------------- | --------------------------------------- |
| Health Overview      | Cân nặng, BMI, body fat, calorie target |
| Health Goals         | Mục tiêu sức khỏe và tiến độ            |
| Daily Health Summary | Tổng hợp hoạt động trong ngày           |
| Health Trends        | Biểu đồ thay đổi theo thời gian         |
| AI Health Insights   | Phân tích dữ liệu và đề xuất cải thiện  |

### User Flow

1. Người dùng mở Home.
2. Hệ thống tải dữ liệu sức khỏe mới nhất.
3. Hiển thị Health Overview.
4. Tính tiến độ mục tiêu.
5. Tổng hợp dữ liệu trong ngày.
6. Hiển thị Health Trends.
7. AI phân tích dữ liệu khi đủ điều kiện.
8. Người dùng có thể áp dụng đề xuất AI.
9. Các thay đổi được đồng bộ với Meal Plan, Daily Plan và AI Coach.

---

# 2. Mobile UI Architecture

Giữ nguyên thứ tự các section trong HTML.

| Order | Component               | Responsibility              |
| ----- | ----------------------- | --------------------------- |
| 1     | `HealthDashboardHeader` | Avatar, ngày, notifications |
| 2     | `HealthOverview`        | Các chỉ số sức khỏe         |
| 3     | `HealthGoalsCard`       | Mục tiêu và tiến độ         |
| 4     | `DailyHealthSummary`    | Tổng hợp hoạt động          |
| 5     | `HealthTrendsChart`     | Biểu đồ lịch sử             |
| 6     | `AIHealthInsightsCard`  | Phân tích và đề xuất        |
| 7     | `BottomNavigation`      | Điều hướng chung            |

## UI Design Tokens

| Token          | Value     |
| -------------- | --------- |
| Background     | `#111317` |
| Surface        | `#1E2023` |
| Surface Low    | `#1A1C1F` |
| Primary        | `#FF6B00` |
| Primary Light  | `#FFB693` |
| Tertiary       | `#9CCAFF` |
| Text           | `#E2E2E6` |
| Secondary Text | `#E2BFB0` |
| Heading        | Manrope   |
| Body           | Inter     |

Không thay đổi hierarchy, màu sắc hoặc layout đã duyệt.

---

# 3. Health Overview

## 3.1. Current Weight

### UI

```text
Current Weight

75.0 kg

-0.4 kg this week
```

### Data Model

```ts
type WeightRecord = {
  id: string;
  userId: string;

  weightKg: number;

  measuredAt: string;

  source: "manual" | "apple_health" | "health_connect";
};
```

### Logic

Current Weight lấy từ bản ghi hợp lệ mới nhất theo `measuredAt`.

```ts
currentWeight = latestWeightRecord.weightKg;
```

### Weekly Change

```ts
weeklyChange = currentWeight - previousWeekWeight;
```

**Quy tắc:**

- Ưu tiên so sánh với bản ghi gần mốc 7 ngày trước.
- Không tự coi bản ghi cũ nhất là cân nặng tuần trước.
- Nếu không có đủ dữ liệu, hiển thị `Not enough data`.
- Không tự động xem giảm cân là tích cực với mọi người dùng.
- Đơn vị hiển thị theo cài đặt người dùng.

### Interaction

Nhấn vào Current Weight:

1. Mở Weight History.
2. Hiển thị các lần đo.
3. Cho phép thêm cân nặng.
4. Cho phép chỉnh sửa hoặc xóa bản ghi thủ công.

---

## 3.2. Target Weight

### UI

```text
Target Weight

70.0 kg

5.0 kg remaining
```

### Logic

```ts
remainingWeight = Math.abs(targetWeight - currentWeight);
```

### Rules

- Target Weight lấy từ Health Goals.
- Nếu chưa có mục tiêu, hiển thị `Set your target`.
- Khi đạt mục tiêu, hiển thị `Goal reached`.
- Nếu vượt qua mục tiêu, hiển thị trạng thái phù hợp.
- Không tự động thay đổi mục tiêu của người dùng.

---

## 3.3. BMI

### UI

```text
BMI

24.5

Normal
```

### Calculation

```ts
bmi = weightKg / heightMeters ** 2;
```

Ví dụ:

```text
Weight: 75 kg
Height: 1.75 m

BMI = 24.49
```

### Rules

- Chỉ tính khi có chiều cao và cân nặng hợp lệ.
- Làm tròn đến một chữ số thập phân.
- Không dùng BMI để suy luận trực tiếp body fat.
- Không dùng BMI làm đánh giá sức khỏe toàn diện.
- Phân loại BMI chỉ áp dụng khi phù hợp với nhóm người dùng và tiêu chuẩn đã chọn.

### Missing Data

Nếu chưa có chiều cao:

```text
BMI

--

Add your height
```

---

## 3.4. Body Fat

### UI

```text
Body Fat

18.2%

-0.6% vs last month
```

### Data Model

```ts
type BodyCompositionRecord = {
  id: string;

  bodyFatPercent: number;

  measuredAt: string;

  source: "manual" | "smart_scale" | "health_integration";
};
```

### Logic

- Lấy bản ghi body fat mới nhất.
- So sánh với bản ghi gần mốc 30 ngày trước.
- Hiển thị thay đổi theo **điểm phần trăm**, không nhầm với phần trăm thay đổi tương đối.

Ví dụ:

```text
Previous: 18.8%
Current: 18.2%

Change: -0.6 percentage points
```

Không tự suy ra body fat từ BMI nếu chưa có phương pháp ước tính được người dùng chấp thuận.

---

## 3.5. Daily Calorie Target

### UI

```text
Daily Calorie Target

2,100 kcal / day

Deficit
```

### Data Source

Lấy từ Nutrition Target của người dùng.

```ts
type CalorieTarget = {
  calories: number;

  strategy: "deficit" | "maintenance" | "surplus";

  effectiveFrom: string;
};
```

### Logic

- `deficit`: Mục tiêu giảm cân.
- `maintenance`: Mục tiêu duy trì.
- `surplus`: Mục tiêu tăng cân hoặc tăng khối lượng.

**Quan trọng:** Đây là chiến lược mục tiêu, không phải bằng chứng người dùng thực sự đang thâm hụt năng lượng.

Calorie Target phải đồng bộ với Meal Plan và Daily Plan.

---

# 4. Health Goals

## 4.1. UI

Giữ nguyên:

**Primary Goal: Lose Weight**

```text
Start: 80.0 kg

Current: 75.0 kg

Target: 70.0 kg

50% Complete
```

### Data Model

```ts
type HealthGoal = {
  id: string;
  userId: string;

  type:
    | "lose_weight"
    | "gain_weight"
    | "maintain_weight"
    | "build_muscle"
    | "improve_fitness";

  startWeightKg?: number;
  targetWeightKg?: number;

  startedAt: string;
  targetDate?: string;

  status: "active" | "completed" | "cancelled";
};
```

## 4.2. Weight Goal Progress

Với mục tiêu thay đổi cân nặng:

```ts
progress = (startWeight - currentWeight) / (startWeight - targetWeight);
```

Sau đó:

```ts
progressPercent = Math.max(0, Math.min(progress * 100, 100));
```

### Example

```text
Start: 80 kg
Current: 75 kg
Target: 70 kg

Progress: 50%
```

### Edge Cases

- Start Weight bằng Target Weight.
- Người dùng tăng cân trong mục tiêu giảm cân.
- Người dùng vượt mục tiêu.
- Người dùng thay đổi mục tiêu.
- Thiếu bản ghi cân nặng.

Không được chia cho 0 hoặc hiển thị `NaN`.

### Target Date

Ngày mục tiêu phải được lấy từ dữ liệu thật.

HTML mẫu hiển thị `Dec 15, 2024`, đây chỉ là dữ liệu thiết kế và không được hardcode vào ứng dụng.

---

# 5. Daily Health Summary

Đây là phần tổng hợp dữ liệu từ các feature khác.

## 5.1. Summary Model

```ts
type DailyHealthSummary = {
  date: string;

  calories: {
    consumed: number;
    target: number;
  };

  workout: {
    completedMinutes: number;
    targetMinutes: number;
  };

  nutrition: {
    proteinGrams: number;
    proteinTargetGrams: number;
  };

  hydration: {
    consumedMl: number;
    targetMl: number;
  };

  sleep: {
    durationMinutes: number | null;
    targetMinutes: number;
  };
};
```

## 5.2. Progress Calculation

Sử dụng một hàm chung:

```ts
function calculateProgress(current: number, target: number): number {
  if (target <= 0) return 0;

  return Math.min(Math.max(current / target, 0), 1);
}
```

### Calories

Nguồn: Nutrition Service.

```ts
consumedCalories = sum(confirmedMealLogs.calories);
```

Không tính:

- Meal Plan chưa thực hiện.
- AI Food Analysis chưa xác nhận.
- Meal Logs đã xóa.
- Meals đã skipped.

### Workout

Nguồn: Coach Service.

```ts
completedWorkoutMinutes = sum(completedWorkoutSessions.durationMinutes);
```

Không tính session chỉ mới bắt đầu hoặc bị discard.

### Nutrition

Nguồn: Meal Logs.

```ts
consumedProtein = sum(confirmedMealLogs.proteinGrams);
```

### Water

Nguồn: Hydration Records.

```ts
consumedWater = sum(todayHydrationRecords.amountMl);
```

### Sleep

Nguồn:

- Apple Health.
- Health Connect.
- Manual input.

Không tự tạo thời gian ngủ nếu chưa có dữ liệu.

---

# 6. Health Trends

## 6.1. UI

Giữ nguyên:

**Timeframe**

- 7D
- 30D
- 90D

**Metrics**

- Weight
- Calories
- Workout

## 6.2. Chart State

```ts
type HealthTrendMetric = "weight" | "calories" | "workout";

type HealthTrendRange = "7D" | "30D" | "90D";
```

### Trend Point

```ts
type TrendPoint = {
  date: string;
  value: number | null;
};
```

### Trend Response

```ts
type HealthTrend = {
  metric: HealthTrendMetric;
  range: HealthTrendRange;

  points: TrendPoint[];

  latestValue: number | null;
  change: number | null;
};
```

## 6.3. Weight Trend

- Dùng các bản ghi cân nặng thực tế.
- Không tạo dữ liệu giả cho ngày thiếu.
- Có thể hiển thị đường nối giữa các điểm hợp lệ.
- Phân biệt điểm đo thật với dữ liệu được nội suy nếu sử dụng nội suy.

## 6.4. Calories Trend

Tổng calories từ Meal Logs theo ngày.

```ts
dailyCalories = sum(confirmedMealLogsForDate.calories);
```

**Quan trọng:** Ngày không ghi nhận bữa ăn không nhất thiết là ngày ăn 0 kcal.

Cần phân biệt:

- `0`: Giá trị thực sự bằng 0.
- `null`: Không có dữ liệu.

## 6.5. Workout Trend

Có thể tổng hợp theo:

- Số workout sessions.
- Tổng phút tập.
- Số ngày có tập luyện.

Theo HTML, metric là `Workout (freq)`.

**Đề xuất:** Sử dụng số workout sessions đã hoàn thành.

Không tính session bị discard.

## 6.6. Chart Interaction

Khi chọn `7D`, `30D`, `90D`:

1. Cập nhật range.
2. Fetch dữ liệu tương ứng.
3. Cập nhật chart.
4. Cập nhật latest value.
5. Cập nhật delta.
6. Cập nhật labels.

Khi chọn metric khác, thực hiện tương tự.

Không dùng các SVG path hardcoded từ HTML demo.

---

# 7. AI Health Insights

Đây là phần cần thiết kế logic cẩn thận nhất.

## 7.1. Mục tiêu

AI phân tích xu hướng và đưa ra đề xuất cá nhân hóa.

Ví dụ:

- Protein intake thấp hơn mục tiêu.
- Workout consistency đang cải thiện.
- Water intake thường thấp.
- Cân nặng thay đổi theo xu hướng.
- Recovery data chưa đủ để đánh giá.

## 7.2. Insight Model

```ts
type AIHealthInsight = {
  id: string;

  title: string;
  description: string;

  category: "nutrition" | "workout" | "weight" | "hydration" | "recovery";

  priority: "low" | "medium" | "high";

  evidence: {
    metric: string;
    value: number;
    unit: string;
    period: string;
  }[];

  recommendation?: {
    type: string;
    payload: Record<string, unknown>;
  };

  generatedAt: string;
};
```

## 7.3. AI Insight Pipeline

1. Thu thập dữ liệu đã được người dùng cho phép.
2. Tính các chỉ số bằng logic xác định.
3. Kiểm tra dữ liệu có đủ hay không.
4. Phát hiện xu hướng.
5. AI tạo phần giải thích và đề xuất.
6. Validate insight.
7. Hiển thị cho người dùng.

**Không để LLM tự tính toán các chỉ số sức khỏe quan trọng từ dữ liệu thô nếu backend có thể tính chính xác.**

## 7.4. Data Validation

Trước khi tạo insight:

- Kiểm tra số ngày có dữ liệu.
- Kiểm tra độ mới của dữ liệu.
- Kiểm tra nguồn dữ liệu.
- Kiểm tra các giá trị bất thường.
- Không đưa ra kết luận vượt quá dữ liệu hỗ trợ.

### Ví dụ cần sửa trong HTML

HTML mẫu ghi:

> Optimal Fat-Loss Velocity Detected

Và khẳng định:

> preserved lean mass while accelerating fat oxidation

Những kết luận này không thể được xác nhận chỉ từ calorie logs và số buổi tập.

**Đề xuất:** Giữ nguyên thiết kế card nhưng thay nội dung bằng insight có bằng chứng rõ ràng.

Ví dụ:

**Protein Intake Below Target**

> Your logged protein intake averaged 118g against a daily target of 150g over the last 7 days.

Đề xuất:

**Review Dinner Protein**

Đây là insight phù hợp hơn vì dựa trên dữ liệu có thể đo lường.

---

# 8. Apply AI Recommendation

HTML có CTA:

**Apply +15g Protein to Dinner**

Cần phân biệt giữa **điều chỉnh kế hoạch** và **ghi nhận thực tế**.

### Recommended Flow

1. Người dùng nhấn Apply.
2. Mở preview thay đổi.
3. Hiển thị mục tiêu hoặc Meal Plan sẽ thay đổi.
4. Người dùng xác nhận.
5. Backend cập nhật Meal Plan.
6. Daily Plan và Meal Plan đồng bộ.

### Important Rules

- Không tự động tạo Meal Log.
- Không cộng thêm protein vào Nutrition Summary.
- Không chỉnh sửa bữa ăn đã logged.
- Không ghi đè mục tiêu nếu người dùng chưa xác nhận.
- Không áp dụng cùng một recommendation hai lần.

### Recommendation Status

```ts
type RecommendationStatus = "suggested" | "accepted" | "applied" | "dismissed";
```

---

# 9. Cross-Feature Integration

Health Dashboard là **read-model tổng hợp**, không phải nơi sở hữu toàn bộ dữ liệu.

| Data         | Source of Truth     |
| ------------ | ------------------- |
| Weight       | Health Tracking     |
| Body Fat     | Health Tracking     |
| Health Goals | User Health Profile |
| Calories     | Nutrition Service   |
| Protein      | Nutrition Service   |
| Workout      | Coach Service       |
| Water        | Hydration Service   |
| Sleep        | Health Integration  |
| AI Insights  | Insights Service    |

### Architecture

```text
Expo Mobile
    |
    v
Hono API
    |
    +-- Health Profile
    +-- Health Metrics
    +-- Nutrition Service
    +-- Coach Service
    +-- Hydration Service
    +-- Insights Service
    |
    v
Cloudflare D1
```

### Consistency Rules

- Meal Log thay đổi → Calories và Protein được cập nhật.
- Workout Session hoàn thành → Workout Summary được cập nhật.
- Weight Record mới → Health Overview và Trends được cập nhật.
- Health Goal thay đổi → Goal Progress được tính lại.
- Hydration Record mới → Water Progress được cập nhật.

Không tạo bản sao dữ liệu không cần thiết giữa các service.

---

# 10. Backend API

Đề xuất Hono endpoints:

| Method | Endpoint                            | Purpose              |
| ------ | ----------------------------------- | -------------------- |
| GET    | `/api/v1/health/dashboard`          | Dashboard tổng hợp   |
| GET    | `/api/v1/health/metrics`            | Health metrics       |
| POST   | `/api/v1/health/weight`             | Log weight           |
| GET    | `/api/v1/health/weight/history`     | Weight history       |
| GET    | `/api/v1/health/goals`              | Health goals         |
| PATCH  | `/api/v1/health/goals/:id`          | Update goal          |
| GET    | `/api/v1/health/summary/day`        | Daily summary        |
| GET    | `/api/v1/health/trends`             | Health trends        |
| GET    | `/api/v1/health/insights`           | AI insights          |
| POST   | `/api/v1/health/insights/:id/apply` | Apply recommendation |

### Example Dashboard Response

```ts
type HealthDashboardResponse = {
  date: string;
  timezone: string;

  overview: {
    currentWeightKg: number | null;
    targetWeightKg: number | null;
    bmi: number | null;
    bodyFatPercent: number | null;
    calorieTarget: number | null;
  };

  goal: HealthGoal | null;

  dailySummary: DailyHealthSummary;

  insights: AIHealthInsight[];
};
```

### Backend Requirements

- Better Auth authentication.
- User ownership validation.
- Input validation.
- Idempotent mutations.
- Timezone-aware aggregation.
- Data source tracking.
- Missing data handling.
- No fabricated health metrics.

---

# 11. Mobile Navigation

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
    └── health/
        ├── weight.tsx
        ├── goals.tsx
        ├── trends.tsx
        └── insights/
            └── [id].tsx
```

### Feature Components

```text
features/health/
├── components/
│   ├── HealthDashboardHeader.tsx
│   ├── HealthOverview.tsx
│   ├── HealthMetricCard.tsx
│   ├── HealthGoalsCard.tsx
│   ├── DailyHealthSummary.tsx
│   ├── HealthProgressRow.tsx
│   ├── HealthTrendsChart.tsx
│   └── AIHealthInsightsCard.tsx
│
├── hooks/
│   ├── useHealthDashboard.ts
│   ├── useHealthMetrics.ts
│   ├── useHealthTrends.ts
│   └── useHealthInsights.ts
│
├── services/
│   ├── health-api.ts
│   ├── health-calculations.ts
│   └── health-sync.ts
│
└── types/
    └── health.types.ts
```

---

# 12. Mobile-First Requirements

### UI

- React Native components.
- Safe Area support.
- Responsive 2-column cards.
- Bottom Navigation không che nội dung.
- Scrollable charts.
- Loading, empty và error states.
- Accessibility labels.
- Giữ nguyên Stitch design tokens.

### State Management

- Dashboard data cache.
- Query invalidation theo feature.
- Không gọi API trùng lặp.
- Không hiển thị mutation thành công trước khi backend xác nhận.

### Health Data Privacy

- Health data là dữ liệu nhạy cảm.
- Chỉ thu thập dữ liệu cần thiết.
- Health integration phải có permission rõ ràng.
- Không tự động upload dữ liệu ngoài phạm vi người dùng cho phép.
- Không đưa dữ liệu sức khỏe vào logs.
- Không dùng dữ liệu sức khỏe để huấn luyện mô hình nếu chưa có sự đồng ý phù hợp.

---

# 13. Implementation Phases

| Phase | Scope                            |
| ----- | -------------------------------- |
| 1     | Health Dashboard UI theo Stitch  |
| 2     | Health Profile + Weight Tracking |
| 3     | Health Goals + Progress          |
| 4     | Daily Health Summary             |
| 5     | Meal & Coach Integration         |
| 6     | Health Trends                    |
| 7     | AI Health Insights               |
| 8     | Health Integration               |
| 9     | Testing & Optimization           |

### Khuyến nghị

Không triển khai AI Health Insights trước khi dữ liệu nguồn và các phép tính tổng hợp hoạt động chính xác.

---

# 14. Acceptance Criteria

- [ ] UI khớp thiết kế Stitch.
- [ ] Health Overview hiển thị dữ liệu thật.
- [ ] Current Weight lấy từ bản ghi mới nhất.
- [ ] BMI tính chính xác khi đủ dữ liệu.
- [ ] Body Fat không bị tự suy đoán.
- [ ] Health Goal Progress tính đúng.
- [ ] Calories đồng bộ với Meal Logs.
- [ ] Workout đồng bộ với Coach Sessions.
- [ ] Water và Sleep có nguồn dữ liệu rõ ràng.
- [ ] Health Trends hỗ trợ 7D, 30D, 90D.
- [ ] Charts không dùng dữ liệu hardcoded.
- [ ] Ngày thiếu dữ liệu không bị coi là giá trị 0.
- [ ] AI Insights có bằng chứng từ dữ liệu.
- [ ] AI không đưa ra kết luận y khoa không được hỗ trợ.
- [ ] Apply Recommendation yêu cầu xác nhận.
- [ ] Không thay đổi Meal Logs khi áp dụng đề xuất.
- [ ] Timezone được xử lý chính xác.
- [ ] Health data được bảo vệ.
- [ ] Unit và integration tests đạt yêu cầu.

---

# 15. Các quyết định đề xuất

| Decision            | Recommendation               |
| ------------------- | ---------------------------- |
| UI Source           | Approved Stitch HTML         |
| Platform            | Expo React Native            |
| Health Data Storage | Cloudflare D1                |
| Authentication      | Better Auth                  |
| Weight Tracking     | Manual + Health Integration  |
| BMI                 | Deterministic calculation    |
| Body Fat            | Recorded measurement only    |
| Nutrition Summary   | Nutrition Service            |
| Workout Summary     | Coach Service                |
| Health Trends       | Backend aggregation          |
| AI Insights         | Evidence-grounded generation |
| AI Recommendations  | Preview + Confirm            |
| Health Integration  | Optional, permission-based   |

---

# 16. Kết luận

Health Dashboard là màn hình tổng hợp toàn bộ dữ liệu sức khỏe của AIVO.

Luồng chính:

**Health Tracking → Daily Summary → Health Trends → AI Insights → Recommendations**

### Thứ tự ưu tiên

1. Health Overview.
2. Health Goals.
3. Daily Health Summary.
4. Cross-Feature Integration.
5. Health Trends.
6. AI Health Insights.

**Điểm quan trọng nhất:** Health Dashboard không được chỉ là một giao diện hiển thị số liệu đẹp. Mọi chỉ số phải có nguồn dữ liệu, công thức tính và trạng thái khi thiếu dữ liệu.

### Tóm tắt thiết kế

Giữ nguyên UI HTML/Stitch làm thiết kế chuẩn. Bổ sung logic Health Metrics, Goals, Daily Summary, Trends và AI Insights. Đồng bộ dữ liệu với Meal Plan, Daily Plan và AI Coach, đồng thời bảo đảm AI không đưa ra các kết luận sức khỏe vượt quá bằng chứng hiện có.
