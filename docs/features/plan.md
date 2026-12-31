# AIVO Daily Plan: Mobile-First Feature Design

**Feature:** AI Daily Planning & Activity Tracking  
**Platform:** Expo + React Native (iOS & Android)  
**Backend:** Hono + Cloudflare Workers + D1  
**Authentication:** Better Auth  
**Status:** Feature Design Specification

Mình sẽ sử dụng HTML bạn cung cấp làm **UI source of truth** cho Daily Plan của AIVO.

Mục tiêu là kết nối **AI Coach + Meal Plan + Recovery + Daily Activities** thành một lịch trình hằng ngày, giúp người dùng biết cần làm gì, khi nào thực hiện và đã hoàn thành bao nhiêu.

**Nguyên tắc:** Giữ nguyên thiết kế Stitch/HTML, ưu tiên Mobile First. Chỉ bổ sung logic để các thành phần hoạt động thực tế.

---

## 1. Tổng quan tính năng

Daily Plan gồm 5 chức năng chính:

| Feature | Description |
|---|---|
| Daily Calendar | Xem kế hoạch theo ngày |
| Daily Progress | Theo dõi tiến độ hoàn thành |
| AI Generated Plan | Tạo kế hoạch cá nhân hóa |
| Activity Timeline | Quản lý hoạt động trong ngày |
| Workout Plan | Hiển thị chương trình tập luyện |

### User Flow

1. Người dùng mở Daily Plan.
2. Hệ thống tải kế hoạch của ngày được chọn.
3. Hiển thị tiến độ và các hoạt động.
4. Người dùng thực hiện từng hoạt động.
5. Hệ thống đồng bộ trạng thái từ Meal Plan và AI Coach.
6. Người dùng có thể điều chỉnh kế hoạch.
7. AI cập nhật các đề xuất khi cần.
8. Daily Progress được tính lại từ dữ liệu thực tế.

---

# 2. Mobile UI Architecture

Giữ nguyên thứ tự các section trong HTML.

| Order | Component | Responsibility |
|---|---|---|
| 1 | `DailyPlanHeader` | Avatar, ngày hiện tại, notifications |
| 2 | `DateStrip` | Chọn ngày |
| 3 | `DailyProgressCard` | Tổng hợp tiến độ |
| 4 | `AIPlanSummaryCard` | Thông tin kế hoạch AI |
| 5 | `DailyTimeline` | Danh sách hoạt động |
| 6 | `WorkoutPlanSection` | Các bài tập trong ngày |
| 7 | `BottomNavigation` | Điều hướng chung |

### UI Design Tokens

| Token | Value |
|---|---|
| Background | `#111317` |
| Surface | `#1E2023` |
| Surface Low | `#1A1C1F` |
| Primary | `#FF6B00` |
| Primary Light | `#FFB693` |
| Tertiary | `#9CCAFF` |
| Text | `#E2E2E6` |
| Secondary Text | `#E2BFB0` |
| Font Heading | Manrope |
| Font Body | Inter |

Không thay đổi màu sắc, bố cục hoặc component hierarchy đã duyệt.

---

# 3. Daily Calendar

## 3.1. UI

Horizontal date navigation gồm:

- Thứ trong tuần.
- Ngày.
- Selected date.
- Today indicator.

### Behavior

- Mặc định chọn ngày hiện tại.
- Nhấn ngày khác để tải kế hoạch.
- Cho phép cuộn ngang.
- Ngày được chọn có nền cam.
- Ngày hiện tại được đánh dấu `TODAY`.

### Date State

```ts
type DailyPlanDateState = {
  selectedDate: string;
  today: string;
  timezone: string;
};
```

### Logic

Ngày được xác định theo timezone của người dùng.

Ví dụ:

```text
2026-12-30
Asia/Ho_Chi_Minh
```

Không sử dụng UTC trực tiếp để xác định ngày trên UI.

### Khi đổi ngày

1. Cập nhật selected date.
2. Fetch Daily Plan.
3. Fetch Progress.
4. Fetch Workout Plan.
5. Render dữ liệu mới.

**Quan trọng:** Không chỉ đổi màu date pill như HTML demo.

---

# 4. Daily Progress

## 4.1. UI

Circular Progress Indicator hiển thị:

```text
50%
DONE
```

Các chỉ số:

- Total.
- Completed.
- Pending.
- Skipped.

### Data Model

```ts
type DailyProgress = {
  total: number;
  completed: number;
  pending: number;
  skipped: number;
  scheduled: number;
  percentage: number;
};
```

### Calculation

```ts
percentage =
  total > 0
    ? Math.round((completed / total) * 100)
    : 0;
```

### Rules

- `completed`: Hoạt động đã hoàn thành.
- `pending`: Hoạt động cần thực hiện.
- `scheduled`: Hoạt động chưa đến thời gian thực hiện.
- `skipped`: Hoạt động bị bỏ qua.

`scheduled` và `pending` là hai trạng thái khác nhau, nhưng đều chưa hoàn thành.

### Ví dụ

```text
Total: 8
Completed: 4
Pending: 3
Skipped: 1

Progress: 50%
```

### Important

HTML mẫu hiển thị:

```text
5 ACTIVITIES
```

Nhưng Progress Card lại có:

```text
TOTAL 8
```

Trong production, phải xác định rõ `total` có bao gồm những hoạt động không hiển thị trên timeline hay không.

**Đề xuất:** Progress tính trên tất cả activities của ngày. Timeline có thể hiển thị danh sách rút gọn, nhưng cần có cách xem toàn bộ.

---

# 5. AI Generated Plan

## 5.1. UI

Giữ nguyên AI Summary Card:

**Metabolic & Power**

Thông tin:

| Field | Example |
|---|---|
| Plan Name | Metabolic & Power |
| Status | Active |
| Daily Focus | Zone 2 + Upper |
| Intensity | High (RPE 8) |
| Nutrition | 2,450 kcal |
| Duration | 65 mins total |

### AI Plan Model

```ts
type AIDailyPlan = {
  id: string;
  date: string;

  name: string;

  status:
    | "draft"
    | "active"
    | "completed";

  dailyFocus: string;

  intensity: {
    level: "low" | "moderate" | "high";
    targetRpe?: number;
  };

  nutritionTarget: {
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };

  plannedDurationMinutes: number;

  generatedByAI: boolean;
};
```

## 5.2. AI Personalization

AI có thể sử dụng:

- Fitness goal.
- Training experience.
- Workout history.
- Nutrition targets.
- User preferences.
- Available equipment.
- Available workout time.
- Recovery information nếu người dùng cung cấp.

Không được tự tạo HRV, sleep hoặc health metrics khi không có dữ liệu thực tế.

### Generation Flow

1. Thu thập dữ liệu đã được người dùng cho phép.
2. Xác định mục tiêu.
3. Tạo Daily Plan.
4. Validate kết quả.
5. Lưu kế hoạch.
6. Hiển thị cho người dùng.

---

# 6. Regenerate / Adjust

Đây là hành động quan trọng của AI Plan.

### Khi nhấn

**Regenerate / Adjust**

Mở màn hình hoặc bottom sheet.

### Các tùy chọn

- Change workout intensity.
- Change workout duration.
- Change daily focus.
- Adjust nutrition target.
- Replace exercises.
- Move activities.
- Regenerate remaining activities.

### Recommended Flow

1. Người dùng chọn thay đổi.
2. Hệ thống tạo preview kế hoạch mới.
3. Hiển thị những thay đổi.
4. Người dùng xác nhận.
5. Lưu phiên bản kế hoạch mới.

### Rules

- Không tự động ghi đè kế hoạch hiện tại.
- Không thay đổi activities đã completed.
- Không xóa Meal Logs.
- Không xóa Workout Sessions.
- Không thay đổi lịch sử của ngày trước.
- Không tự ý tăng cường độ tập vượt giới hạn an toàn đã cấu hình.

### Plan Versioning

```ts
type DailyPlanVersion = {
  id: string;
  planId: string;
  version: number;
  createdAt: string;
  reason?: string;
};
```

**Quan trọng:** AI regeneration chỉ thay đổi kế hoạch, không thay đổi dữ liệu hoạt động thực tế.

---

# 7. Daily Timeline

## 7.1. Activity Types

```ts
type ActivityType =
  | "sleep"
  | "hydration"
  | "meal"
  | "workout"
  | "recovery";
```

### Activity Status

```ts
type ActivityStatus =
  | "scheduled"
  | "pending"
  | "completed"
  | "skipped";
```

### Activity Model

```ts
type DailyActivity = {
  id: string;
  dailyPlanId: string;

  type: ActivityType;

  title: string;
  description?: string;

  scheduledAt: string;

  status: ActivityStatus;

  completedAt?: string;

  linkedResourceId?: string;
};
```

## 7.2. Activity Behavior

### Sleep & HRV Check

Hiển thị:

- Sleep duration.
- HRV nếu có dữ liệu.
- Recovery information.

Nguồn dữ liệu có thể là:

- Health integration.
- User input.

Nếu không có dữ liệu, hiển thị trạng thái chưa có thông tin.

Không hiển thị số liệu giả.

### Morning Hydration

Hiển thị:

- Water target.
- Water consumed.
- Electrolytes nếu được ghi nhận.

Cho phép:

- Log water.
- Edit amount.
- Mark completed.

### Meal Activity

Ví dụ:

**Pre-Workout Fuel**

Actions:

- Log Meal.
- Skip.

#### Log Meal

1. Mở Meal Plan hoặc Meal Logging.
2. Người dùng chọn Scan Food hoặc Quick Search.
3. Ghi nhận Meal Log.
4. Đồng bộ trạng thái Daily Activity.

**Không tự động hoàn thành activity chỉ vì người dùng mở màn hình Meal Plan.**

Chỉ hoàn thành khi Meal Log được lưu thành công.

#### Skip

1. Người dùng chọn Skip.
2. Xác nhận nếu cần.
3. Cập nhật activity thành `skipped`.
4. Không tạo Meal Log.

### Workout Activity

Ví dụ:

**Upper Body Power**

Action:

**Start Session**

Flow:

1. Mở AI Coach.
2. Truyền workout plan tương ứng.
3. Tạo hoặc tiếp tục Workout Session.
4. Người dùng thực hiện bài tập.
5. Hoàn thành session.
6. Đồng bộ trạng thái activity.

### Recovery Activity

Ví dụ:

**Mobility & Breathwork**

Cho phép:

- Start activity.
- Mark completed.
- Skip.

Không yêu cầu camera AI nếu hoạt động không cần pose tracking.

---

# 8. Workout Plan Section

## 8.1. UI

Giữ nguyên Exercise Cards.

Ví dụ:

**Incline Dumbbell Press**

- Equipment: Dumbbells, Bench.
- Level: Intermediate.
- Sets: 4.
- Reps: 8–10.
- Rest: 90s.

### Workout Exercise Model

```ts
type PlannedExercise = {
  id: string;

  exerciseId: string;
  name: string;

  equipment: string[];

  difficulty:
    | "beginner"
    | "intermediate"
    | "advanced";

  sets: number;

  minReps: number;
  maxReps: number;

  restSeconds: number;

  order: number;
};
```

### Start Workout

Khi nhấn:

**Start Workout**

Hệ thống:

1. Kiểm tra Workout Session hiện tại.
2. Nếu có session đang chạy, cho phép Resume.
3. Nếu chưa có, tạo session mới.
4. Mở AI Coach Camera Workout.
5. Truyền danh sách bài tập.
6. Bắt đầu theo dõi workout.

### Data Consistency

Workout Plan chỉ mô tả bài tập dự kiến.

Workout Session lưu kết quả thực tế.

Không đánh dấu workout hoàn thành khi chỉ nhấn Start Workout.

---

# 9. Cross-Feature Integration

Daily Plan là lớp điều phối các tính năng AIVO.

### Integration Map

| Feature | Daily Plan Integration |
|---|---|
| Meal Plan | Meal activity và nutrition target |
| AI Coach | Workout activity và workout session |
| Health Tracking | Sleep, HRV, recovery |
| Hydration | Water logging |
| Progress | Activity completion |

### Important Rules

**Daily Plan không sở hữu dữ liệu Meal Log hoặc Workout Session.**

- Meal Log thuộc Nutrition Service.
- Workout Session thuộc Coach Service.
- Daily Plan lưu activity và reference.

Ví dụ:

```ts
type ActivityReference = {
  activityId: string;

  resourceType:
    | "meal_log"
    | "workout_session";

  resourceId: string;
};
```

Điều này tránh duplicate dữ liệu giữa các feature.

---

# 10. Backend API

Đề xuất Hono endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/daily-plans/:date` | Get daily plan |
| POST | `/api/v1/daily-plans/generate` | Generate AI plan |
| POST | `/api/v1/daily-plans/:id/regenerate` | Regenerate plan |
| PATCH | `/api/v1/daily-plans/:id` | Adjust plan |
| GET | `/api/v1/daily-plans/:id/activities` | Get activities |
| PATCH | `/api/v1/daily-activities/:id` | Update activity |
| GET | `/api/v1/daily-plans/:id/progress` | Daily progress |

### Backend Responsibilities

- Better Auth authentication.
- User ownership validation.
- AI plan generation.
- Plan persistence.
- Activity state management.
- Progress calculation.
- Cross-feature references.
- Idempotent mutations.

### Date Handling

API phải sử dụng timezone của người dùng.

Không xác định ngày chỉ bằng UTC server time.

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
    └── daily-plan/
        ├── adjust.tsx
        ├── activity/
        │   └── [id].tsx
        └── history.tsx
```

### Components

```text
features/daily-plan/
├── components/
│   ├── DailyPlanHeader.tsx
│   ├── DateStrip.tsx
│   ├── DailyProgressCard.tsx
│   ├── AIPlanSummaryCard.tsx
│   ├── DailyTimeline.tsx
│   ├── ActivityCard.tsx
│   ├── WorkoutPlanSection.tsx
│   └── ExerciseCard.tsx
│
├── hooks/
│   ├── useDailyPlan.ts
│   ├── useDailyProgress.ts
│   └── useDailyActivities.ts
│
├── services/
│   ├── daily-plan-api.ts
│   └── daily-plan-sync.ts
│
└── types/
    └── daily-plan.types.ts
```

---

# 12. Mobile-First Requirements

### UI

- React Native components.
- Safe Area support.
- Horizontal date scrolling.
- Responsive cards.
- Bottom Navigation không che nội dung.
- Loading, empty và error states.
- Hỗ trợ accessibility labels.
- Giữ nguyên Stitch design tokens.

### State Management

- Selected date được quản lý tập trung.
- API data được cache theo ngày.
- Mutation cập nhật dữ liệu liên quan.
- Tránh gọi API trùng lặp khi chuyển tab.
- Không hiển thị completed trước khi backend xác nhận.

### Offline Behavior

Đề xuất:

- Cho phép xem dữ liệu đã cache.
- Hiển thị trạng thái offline.
- Không tự động giả định mutation đã lưu thành công.
- Đồng bộ khi kết nối trở lại.

---

# 13. Implementation Phases

| Phase | Scope |
|---|---|
| 1 | Daily Plan UI theo Stitch |
| 2 | Date Navigation + Progress |
| 3 | Daily Activities CRUD |
| 4 | Meal Plan Integration |
| 5 | AI Coach Integration |
| 6 | AI Plan Generation |
| 7 | Regenerate / Adjust |
| 8 | Offline, Testing & Optimization |

---

# 14. Acceptance Criteria

- [ ] UI khớp thiết kế Stitch.
- [ ] Date navigation hoạt động.
- [ ] Chuyển ngày tải đúng dữ liệu.
- [ ] Daily Progress tính chính xác.
- [ ] Completed và Skipped được phân biệt.
- [ ] Meal activity đồng bộ với Meal Log.
- [ ] Workout activity đồng bộ với Workout Session.
- [ ] Start Workout mở đúng AI Coach session.
- [ ] Regenerate không ghi đè dữ liệu đã hoàn thành.
- [ ] AI Plan được lưu và có version.
- [ ] Không hiển thị health metrics giả.
- [ ] Timezone được xử lý chính xác.
- [ ] Không tạo duplicate activity.
- [ ] Loading, empty, error và offline states hoạt động.
- [ ] Unit và integration tests đạt yêu cầu.

---

# 15. Những điểm cần xác nhận

| Decision | Recommendation |
|---|---|
| AI Plan Generation | Backend Hono |
| AI Model | Provider abstraction, chọn sau |
| Daily Plan Storage | Cloudflare D1 |
| Activity Status | Scheduled, Pending, Completed, Skipped |
| Progress Calculation | Completed / Total |
| Meal Integration | Reference Meal Log |
| Workout Integration | Reference Workout Session |
| Regeneration | Preview + User Confirmation |
| Health Data | User input hoặc integration |
| Offline Support | Read cache trước, sync sau |

### Khuyến nghị

**Không nên triển khai AI Plan Generation trước khi hoàn thiện Activity CRUD và tích hợp Meal/Coach.**

Nếu không, AI có thể tạo kế hoạch nhưng hệ thống chưa có khả năng theo dõi việc thực hiện.

---

## 16. Kết luận

Daily Plan là tính năng kết nối toàn bộ trải nghiệm AIVO:

**AI Daily Plan → Activities → Meal Tracking / AI Coach → Progress → Plan Adjustment**

Ưu tiên triển khai:

1. Daily Plan UI.
2. Activity Management.
3. Meal & Coach Integration.
4. AI Plan Generation.
5. Adaptive Planning.

**Tóm tắt thiết kế:** Giữ nguyên bố cục và màu sắc của HTML/Stitch. Chuyển calendar, progress, timeline và workout cards thành React Native components. Bổ sung logic đồng bộ dữ liệu giữa Daily Plan, Meal Plan và AI Coach, đồng thời bảo vệ dữ liệu đã hoàn thành khi AI tạo lại kế hoạch.
