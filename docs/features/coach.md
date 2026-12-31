# AIVO AI Coach: Mobile-First Feature Design

**Feature:** AI Camera Workout & Real-Time Form Correction  
**Platform:** Expo + React Native (iOS & Android)  
**Backend:** Hono + Cloudflare Workers  
**Status:** Feature Design Specification

@Stitch UI from :
https://stitch.google.com/projects/15267765262943648802?node-id=e587e0b54a1e4aaf83f623fbad08541b
\*\* mobile first

Mình sẽ sử dụng HTML bạn cung cấp làm **UI source of truth** cho tính năng AI Coach của AIVO.

Mục tiêu là xây dựng AI Fitness Coach có khả năng theo dõi chuyển động qua camera, đếm số lần tập, phân tích kỹ thuật và đưa ra hướng dẫn theo thời gian thực.

**Nguyên tắc:** Giữ nguyên giao diện đã duyệt. Chỉ bổ sung logic cần thiết để biến bản thiết kế thành tính năng hoạt động thực tế.

---

# 1. Tổng quan tính năng

AI Coach gồm 5 chức năng chính:

| Feature                   | Description                           |
| ------------------------- | ------------------------------------- |
| AI Pose Tracking          | Nhận diện tư thế cơ thể qua camera    |
| Automatic Rep Counting    | Tự động đếm số lần tập                |
| Real-Time Form Correction | Phát hiện và cảnh báo sai kỹ thuật    |
| AI Voice Feedback         | Đọc hướng dẫn kỹ thuật bằng giọng nói |
| Workout Session Tracking  | Theo dõi và lưu kết quả tập luyện     |

### User Flow

1. Người dùng chọn AI Coach.
2. Chọn bài tập hoặc chương trình tập luyện.
3. Mở màn hình Camera Workout.
4. Kiểm tra vị trí camera và khả năng nhận diện cơ thể.
5. Bắt đầu bài tập.
6. AI theo dõi chuyển động và đếm reps.
7. AI đưa ra feedback.
8. Người dùng hoàn thành set hoặc chuyển bài tập.
9. Kết thúc session.
10. Lưu kết quả tập luyện.

---

# 2. Mobile UI Architecture

Giữ nguyên bố cục HTML.

## 2.1. Camera Workout Screen

Màn hình sử dụng toàn bộ chiều cao thiết bị.

### Component Structure

| Component             | Responsibility               |
| --------------------- | ---------------------------- |
| `WorkoutCamera`       | Hiển thị camera preview      |
| `PoseSkeletonOverlay` | Vẽ skeleton theo chuyển động |
| `ExerciseHeader`      | Tên bài tập và set hiện tại  |
| `SessionTimer`        | Thời gian tập luyện          |
| `RepCounter`          | Số reps đã hoàn thành        |
| `FormFeedback`        | Hướng dẫn kỹ thuật           |
| `WorkoutControls`     | Điều khiển workout           |
| `ManualWorkoutMode`   | Chế độ tập không dùng camera |
| `BottomNavigation`    | Navigation chung             |

### Layout

**Camera Layer**

- Camera preview toàn màn hình.
- Skeleton overlay.
- Gradient tối giúp HUD dễ đọc.

**Top HUD**

- Exercise name.
- Current set.
- AI Tracking status.
- Session timer.

**Middle HUD**

- Rep counter.
- Live form feedback.

**Bottom HUD**

- Pause.
- Stop.
- Flip Camera.
- Camera On/Off.
- Voice On/Off.
- Next Exercise.

**Bottom Navigation**

- Home.
- Daily Plan.
- AI Coach.
- Meal Plan.
- Settings.

### UI Design Tokens

| Token         | Value     |
| ------------- | --------- |
| Background    | `#111317` |
| Surface       | `#1E2023` |
| Surface Low   | `#1A1C1F` |
| Primary       | `#FF6B00` |
| Primary Light | `#FFB693` |
| Tertiary      | `#9CCAFF` |
| Text          | `#E2E2E6` |
| Font Heading  | Manrope   |
| Font Body     | Inter     |

Giữ nguyên kích thước, màu sắc, border và hierarchy của thiết kế gốc.

---

# 3. AI Pose Tracking

## 3.1. Mục tiêu

Camera nhận diện các điểm chính trên cơ thể:

- Head
- Shoulders
- Elbows
- Wrists
- Hips
- Knees
- Ankles

Các điểm được kết nối thành skeleton.

### Pose Data

```ts
type PoseLandmark = {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
};

type PoseFrame = {
  timestamp: number;
  landmarks: PoseLandmark[];
  confidence: number;
};
```

### Tracking Pipeline

1. Camera nhận frame.
2. Pose estimation model xử lý frame.
3. Trả về body landmarks.
4. Chuẩn hóa tọa độ theo camera preview.
5. Tính joint angles.
6. Phân tích movement phase.
7. Cập nhật skeleton và feedback.

### Công nghệ đề xuất

**Expo Camera + Native Pose Estimation Adapter**

Có thể đánh giá:

- MediaPipe Pose Landmarker.
- Native pose detection runtime.
- Frame processing thông qua native module.

**Lưu ý:** Không nên giả định MediaPipe Web SDK có thể chạy trực tiếp trên Expo native. Cần kiểm chứng native runtime và khả năng xử lý camera frame trước khi chọn implementation.

### Performance Targets

Mục tiêu ban đầu:

- Camera preview: 30 FPS.
- Pose inference: 10–15 FPS.
- Feedback latency: dưới 300 ms khi thiết bị đáp ứng.
- Không block UI thread.

Đây là mục tiêu kỹ thuật, chưa phải hiệu năng đã được xác nhận.

---

# 4. Automatic Rep Counting

Không được tăng rep chỉ dựa trên một frame hoặc một góc khớp.

Rep counting cần sử dụng **movement state machine**.

## 4.1. Squat Example

### Movement States

```ts
type SquatPhase = "standing" | "descending" | "bottom" | "ascending";
```

### Logic

**Standing → Descending → Bottom → Ascending → Standing**

Một rep được tính khi người dùng hoàn thành chu kỳ chuyển động hợp lệ.

### Ví dụ

```text
Standing
   ↓
Descending
   ↓
Bottom
   ↓
Ascending
   ↓
Standing
   ↓
Rep +1
```

### Validation

- Landmark confidence đủ cao.
- Chuyển động diễn ra theo thứ tự hợp lệ.
- Góc khớp vượt ngưỡng tương ứng.
- Không đếm lại khi người dùng đứng yên.
- Không đếm nhiều lần do landmark jitter.

Các ngưỡng góc phải được hiệu chỉnh theo bài tập, hướng camera và dữ liệu kiểm thử, không sử dụng một ngưỡng cố định cho tất cả người dùng.

### Rep State

```ts
type RepState = {
  currentReps: number;
  targetReps: number;
  phase: SquatPhase;
  lastCompletedAt?: number;
};
```

**Quan trọng:** Một rep được hoàn thành không đồng nghĩa với kỹ thuật hoàn hảo. Hệ thống cần phân biệt rep count và form feedback.

---

# 5. Real-Time Form Correction

Đây là chức năng tạo khác biệt chính của AIVO.

## 5.1. Form Analysis

Ví dụ với Barbell Squat:

| Condition                                           | Feedback               |
| --------------------------------------------------- | ---------------------- |
| Movement đạt điều kiện kỹ thuật                     | Good depth             |
| Thân trên nghiêng quá mức theo ngưỡng đã hiệu chỉnh | Keep chest up          |
| Độ sâu chưa đạt mục tiêu                            | Go slightly deeper     |
| Mất khả năng nhận diện                              | Adjust camera position |
| Landmark confidence thấp                            | Tracking unavailable   |

Không nên hiển thị cảnh báo kỹ thuật khi AI không đủ độ tin cậy.

## 5.2. Feedback Model

```ts
type FormFeedback = {
  code: string;

  severity: "info" | "warning" | "critical";

  message: string;

  confidence: number;

  timestamp: number;
};
```

### Feedback Rules

- Không phát cùng một cảnh báo liên tục.
- Ưu tiên một hướng dẫn quan trọng tại một thời điểm.
- Có cooldown giữa các feedback.
- Không phát âm thanh khi Voice đang tắt.
- Không đưa ra kết luận chắc chắn nếu pose confidence thấp.

### UI

Giữ nguyên feedback pill:

**Good depth — keep chest up**

Màu sắc phản ánh trạng thái:

- Orange: hướng dẫn cần chú ý.
- Blue: thông tin.
- Màu cảnh báo: tình huống cần dừng hoặc kiểm tra lại.

---

# 6. AI Voice Feedback

Khác với Meal Plan, tính năng AI Coach vẫn giữ **Voice Feedback** theo thiết kế.

Đây là chức năng đọc hướng dẫn, không phải Voice Logging.

### Behavior

**Voice ON**

- Đọc feedback quan trọng.
- Thông báo hoàn thành set.
- Thông báo chuyển bài tập.

**Voice OFF**

- Không phát giọng nói.
- Feedback vẫn hiển thị bằng văn bản.

### Voice Engine

Đề xuất sử dụng Text-to-Speech trên thiết bị cho MVP.

Không cần gửi mỗi feedback lên AI server để tạo audio.

---

# 7. Workout Controls

## 7.1. Pause / Resume

### Pause

- Dừng session timer.
- Dừng rep counting.
- Không lưu thêm rep tự động.
- Giữ nguyên dữ liệu session.

### Resume

- Tiếp tục timer.
- Khởi tạo lại tracking state.
- Tiếp tục đếm reps.

## 7.2. Stop

Khi nhấn Stop:

Hiển thị confirmation:

**End Workout?**

Actions:

- Continue Workout
- Finish & Save
- Discard Workout

Không kết thúc session ngay khi nhấn Stop.

## 7.3. Flip Camera

- Chuyển front/back camera.
- Khởi tạo lại pose tracking.
- Giữ nguyên reps và session timer.
- Hiển thị trạng thái tracking tạm thời.

## 7.4. Camera On/Off

Khi tắt camera:

- Dừng camera stream.
- Dừng pose inference.
- Chuyển sang Manual Mode.
- Giữ nguyên workout progress.

Khi bật lại:

- Yêu cầu camera permission nếu cần.
- Khởi động tracking.
- Không reset reps.

## 7.5. Next Exercise

Không nên chuyển bài tập ngay lập tức như JavaScript demo.

Flow:

1. Kiểm tra set hiện tại.
2. Lưu tiến độ.
3. Nếu chưa hoàn thành, hỏi xác nhận bỏ qua.
4. Chuyển bài tập tiếp theo.
5. Reset rep counter cho set mới.
6. Giữ session timer.

Không tự động quay về bài tập đầu tiên sau bài cuối.

---

# 8. Manual Workout Mode

Manual Mode là fallback bắt buộc.

### Khi nào kích hoạt?

- Người dùng tắt camera.
- Camera permission bị từ chối.
- Thiết bị không hỗ trợ pose estimation.
- Camera tracking không ổn định.

### UI

Giữ nguyên:

**Camera Off · Manual Mode**

**Log Rep (+1)**

### Logic

```ts
type TrackingMode = "camera" | "manual";
```

Manual Mode cho phép:

- Tăng rep.
- Theo dõi set.
- Pause/Resume.
- Next Exercise.
- Finish Workout.

### Data Integrity

Phân biệt nguồn rep:

```ts
type RepSource = "ai" | "manual";
```

Không được đánh dấu rep thủ công là rep đã được AI xác minh.

---

# 9. Workout Session Data Model

```ts
type WorkoutSession = {
  id: string;
  userId: string;

  status: "active" | "paused" | "completed" | "discarded";

  startedAt: string;
  endedAt?: string;

  durationSeconds: number;

  exercises: WorkoutExercise[];
};

type WorkoutExercise = {
  exerciseId: string;
  name: string;

  sets: WorkoutSet[];
};

type WorkoutSet = {
  id: string;

  targetReps: number;
  completedReps: number;

  trackingMode: TrackingMode;

  startedAt: string;
  completedAt?: string;
};
```

Nên lưu thêm:

- Rep source.
- Form feedback events.
- Tracking interruptions.
- Exercise completion status.

Không lưu video camera mặc định.

---

# 10. Backend API

Hono endpoints đề xuất:

| Method | Endpoint                            | Purpose          |
| ------ | ----------------------------------- | ---------------- |
| POST   | `/api/v1/coach/sessions`            | Start session    |
| GET    | `/api/v1/coach/sessions/:id`        | Session details  |
| PATCH  | `/api/v1/coach/sessions/:id`        | Pause/Resume     |
| POST   | `/api/v1/coach/sessions/:id/sets`   | Save set         |
| POST   | `/api/v1/coach/sessions/:id/finish` | Finish workout   |
| GET    | `/api/v1/coach/exercises`           | Exercise library |
| GET    | `/api/v1/coach/history`             | Workout history  |

### Backend Responsibilities

- Better Auth authentication.
- Session ownership validation.
- Workout persistence.
- Idempotent writes.
- Workout history.
- Progress aggregation.

### Mobile Responsibilities

- Camera processing.
- Pose estimation.
- Rep counting.
- Real-time feedback.
- Local workout state.

**Không gửi toàn bộ camera frames lên Hono API trong MVP.**

Ưu tiên xử lý pose estimation trên thiết bị để giảm độ trễ, chi phí và rủi ro riêng tư.

---

# 11. Expo Router Structure

```text
apps/mobile/
└── app/
    ├── (tabs)/
    │   └── coach.tsx
    │
    └── coach/
        ├── exercises.tsx
        ├── workout.tsx
        ├── summary.tsx
        └── history.tsx
```

### Components

```text
features/coach/
├── components/
│   ├── WorkoutCamera.tsx
│   ├── PoseSkeletonOverlay.tsx
│   ├── ExerciseHeader.tsx
│   ├── SessionTimer.tsx
│   ├── RepCounter.tsx
│   ├── FormFeedback.tsx
│   ├── WorkoutControls.tsx
│   └── ManualWorkoutMode.tsx
│
├── hooks/
│   ├── useWorkoutSession.ts
│   ├── usePoseTracking.ts
│   ├── useRepCounter.ts
│   └── useVoiceFeedback.ts
│
├── services/
│   ├── pose-estimator.ts
│   ├── rep-counter.ts
│   ├── form-analyzer.ts
│   └── workout-api.ts
│
└── types/
    └── coach.types.ts
```

---

# 12. Mobile Performance & Privacy

### Performance

- Không xử lý AI inference trên JS UI thread.
- Giới hạn inference FPS.
- Tạm dừng inference khi camera tắt.
- Giải phóng camera resources khi rời màn hình.
- Kiểm soát nhiệt độ và mức tiêu thụ pin.

### Privacy

- Camera permission rõ ràng.
- Video được xử lý trên thiết bị theo mặc định.
- Không upload video nếu người dùng chưa đồng ý.
- Không lưu raw camera frames mặc định.
- Chỉ đồng bộ workout metrics cần thiết.

### Reliability

- Xử lý mất camera permission.
- Xử lý ứng dụng chuyển background.
- Không làm mất session khi có gián đoạn ngắn.
- Tránh duplicate rep hoặc duplicate set.
- Không tuyên bố phát hiện kỹ thuật chính xác khi tracking confidence thấp.

---

# 13. Implementation Phases

| Phase | Scope                                 |
| ----- | ------------------------------------- |
| 1     | Camera Workout UI theo Stitch         |
| 2     | Workout Session State + Manual Mode   |
| 3     | Native Camera + Pose Estimation       |
| 4     | Automatic Rep Counting                |
| 5     | Real-Time Form Feedback               |
| 6     | Voice Feedback                        |
| 7     | Backend Persistence + Workout History |
| 8     | Performance, Privacy & Testing        |

### Testing

**Unit Tests**

- Rep state transitions.
- Duplicate rep prevention.
- Pause/Resume timer.
- Exercise transitions.
- Manual rep counting.

**Integration Tests**

- Session creation.
- Save set.
- Resume session.
- Finish workout.
- Idempotent writes.

**Device Tests**

- iOS camera.
- Android camera.
- Front/back camera.
- Poor lighting.
- Partial body visibility.
- Background/foreground transitions.

---

# 14. Những điểm cần xác nhận trước khi implement

Để tránh agent tự đưa ra quyết định sai, cần chốt các điểm sau:

| Decision            | Recommendation                           |
| ------------------- | ---------------------------------------- |
| AI processing       | On-device                                |
| Pose estimation     | Native MediaPipe adapter nếu tương thích |
| Initial exercises   | Squat, Romanian Deadlift, Overhead Press |
| Rep counting        | Exercise-specific state machine          |
| Form correction     | Rule-based từ pose landmarks             |
| Voice feedback      | On-device TTS                            |
| Manual Mode         | Required                                 |
| Video recording     | Disabled by default                      |
| Workout persistence | Hono + D1                                |
| Authentication      | Better Auth                              |

**Đề xuất thêm:** Trong MVP, chỉ nên bật form correction cho những bài tập đã có ngưỡng và quy tắc được kiểm thử. Không nên áp dụng cùng một thuật toán cho tất cả bài tập.

---

# 15. Acceptance Criteria

Feature được coi là hoàn thành khi:

- [ ] UI khớp thiết kế Stitch đã cung cấp.
- [ ] Camera hoạt động trên iOS và Android.
- [ ] Skeleton bám theo pose landmarks thực tế.
- [ ] Rep counter không tăng khi người dùng đứng yên.
- [ ] Không đếm trùng rep khi landmark bị nhiễu.
- [ ] Form feedback phù hợp với bài tập.
- [ ] Pause/Resume hoạt động chính xác.
- [ ] Manual Mode hoạt động khi không có camera.
- [ ] Voice Feedback có thể bật/tắt.
- [ ] Next Exercise không làm mất session progress.
- [ ] Workout session được lưu thành công.
- [ ] Không lưu hoặc upload video mặc định.
- [ ] Có xử lý lỗi camera và tracking.
- [ ] Unit, integration và device tests đạt yêu cầu.

---

## 16. Khuyến nghị cuối cùng

**Giữ nguyên UI HTML/Stitch làm thiết kế chuẩn.**

Chỉ thay thế các phần demo bằng chức năng thật:

| HTML Demo             | Production Implementation       |
| --------------------- | ------------------------------- |
| Static camera image   | Live camera preview             |
| Static SVG skeleton   | Real-time pose overlay          |
| Hardcoded rep counter | Automatic rep counting          |
| Static form feedback  | Exercise-specific form analysis |
| JavaScript timer      | Session-aware timer             |
| Manual rep button     | Persistent manual rep tracking  |
| Next exercise cycle   | Workout program progression     |
| Voice toggle          | On-device TTS                   |

**Một điểm cần sửa trong HTML mẫu:** Timer khởi tạo ở `04:12` nhưng giao diện hiển thị `06:05`. Khi triển khai, timer phải được tính từ session state thực tế, không hardcode.

### Kết luận

AIVO AI Coach nên được phát triển theo hướng:

**Camera → Pose Tracking → Rep Counting → Form Correction → Voice Feedback → Workout History**

Ưu tiên **Mobile First, On-Device AI, Low Latency và Privacy**.

Đây là hướng phù hợp để AIVO kết hợp hai giá trị cốt lõi: **AI Meal Analysis + AI Fitness Coach**, đồng thời tái sử dụng backend và contracts giữa Web và Mobile.

**Tóm tắt thiết kế:** Giữ nguyên giao diện Camera Workout đã duyệt, bổ sung state machine đếm reps, phân tích tư thế theo từng bài tập, chế độ thủ công và lưu workout session. Tách xử lý AI thời gian thực khỏi backend để giảm độ trễ và tránh phụ thuộc mạng khi đang tập.
