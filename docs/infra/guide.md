# AIVO Cloudflare Setup & Secret Configuration Guide

Tài liệu này mô tả cách thiết lập môi trường, cấu hình secret và triển khai toàn bộ AIVO lên Cloudflare (`api` Worker, `web` assets Worker, D1).

## 1. Tổng quan hạ tầng

| Thành phần | Tên | Endpoint / Tài nguyên |
| --- | --- | --- |
| API Worker | `api` | https://api.aivo.website (workers.dev: `https://api.htdung-vnn.workers.dev`) |
| Web Worker (static assets, SPA) | `web` | https://aivo.website (workers.dev: `https://web.htdung-vnn.workers.dev`) |
| D1 (duy nhất) | `aivo-db` | `81d02fe0-4655-41ae-998c-d8fb805916a9` |
| DNS Zone | `aivo.website` | `05e0a1cb59ec0892e68cbc0387020bbc` |
| Swagger UI | — | https://api.aivo.website/docs |
| OpenAPI JSON | — | https://api.aivo.website/openapi.json |

Cấu hình binding nằm ở `apps/api/cloudflare.config.ts`; ID D1 được khóa trong `bindings.d1({ name: 'aivo-db', id: '...' })` để `cf deploy` không tạo DB mới.

## 2. Yêu cầu

- Node.js 24+, pnpm 11.25.0
- Cloudflare account `aivo` (`312b98fff6f54aa11ae59cb06d30015a`)
- Quyền: Workers Scripts Write, D1 Write, DNS Records Edit, Workers Routes Write, Account API Tokens Create (nếu tạo token mới)
- Đăng nhập CLI: `pnpm --filter api exec cf auth login` (kiểm tra bằng `pnpm --filter api exec cf whoami`)

## 3. Biến môi trường & Secret

### 3.1. Secrets trên `api` Worker (bắt buộc / tùy chọn)

Đặt bằng một trong hai cách:

```bash
# Cách 1: cf CLI (khuyên dùng, OAuth hoặc CLOUDFLARE_API_TOKEN)
printf '%s' '<value>' | pnpm --filter api exec cf workers secrets update <NAME> --worker api --type secret_text

# Cách 2: GitHub Actions secrets/vars (.github/workflows/deploy.yml tự sync khi deploy)
```

**GitHub Actions secrets/vars:**
- Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_SECRET`, `FACEBOOK_CLIENT_SECRET`
- Vars: `ALLOWED_ORIGINS`, `EMAIL_FROM`, `GOOGLE_CLIENT_ID`, `FACEBOOK_CLIENT_ID`
- `CLOUDFLARE_API_TOKEN` cần quyền **D1 Write** (cho `d1 migrations apply`) và **Workers Scripts Write** (deploy Worker/secrets), phải thuộc đúng account `312b98fff6f54aa11ae59cb06d30015a` (`aivo`). Nếu token không có `D1 Write`, bước migration trả `403 / 7403 Service authorization failure`; CD sẽ bỏ qua migration khi thiếu biến/token D1, nhưng cần cập nhật token để migration tự động hoạt động.
```

| Tên | Bắt buộc | Giá trị hiện tại / mô tả |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Có | Chuỗi ngẫu nhiên ≥ 32 ký tự; giữ nguyên khi deploy lại để không vô hiệu hóa session |
| `BETTER_AUTH_URL` | Có | `https://api.aivo.website` — base URL của Better Auth |
| `ALLOWED_ORIGINS` | Có | `https://aivo.website,https://api.aivo.website,exp://localhost:8081` — danh sách origin được phép (CORS + `trustedOrigins`) |
| `AUTH_FROM_EMAIL` | Có | Địa chỉ gửi email đã được phép của Cloudflare Email Sending (`noreply@aivo.website`, thuộc sending domain `aivo.website`) |
| `EMAIL_FROM` | Không | Mặc định `noreply@aivo.website` trong `apps/api/src/auth/config.ts` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Tùy chọn | Để trống sẽ tắt Google OAuth |
| `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` | Tùy chọn | Để trống sẽ tắt Facebook OAuth |
| `WEB_APP_URL`, `MOBILE_APP_SCHEME` | Tùy chọn | URL/Link đích dùng bởi các luồng xác thực (không đọc trực tiếp trong bundle hiện tại, giữ lại cho cấu hình môi trường) |

> **Lưu ý secret & email**: Cloudflare `send_email` binding chỉ gửi được từ địa chỉ được phép trong `allowedSenderAddresses` (`noreply@aivo.website`). Nếu `POST /api/v1/auth/otp/send` trả `OTP_DELIVERY_FAILED`, kiểm tra địa chỉ gửi, DNS/DKIM/SPF/DMARC của `aivo.website` và trạng thái Email Sending trong dashboard.

### 3.2. Local development

Từ root monorepo:

```bash
pnpm dev
```

`pnpm dev` tự tạo các file env local từ `*.example` (nếu chưa có), sinh `BETTER_AUTH_SECRET` cho `apps/api/.env.local`, áp dụng D1 migration local lần đầu, đóng process đang chiếm đúng port API/Web đã cấu hình rồi chạy `turbo run dev`. Dùng `pnpm dev:local-env` nếu chỉ muốn chuẩn bị env + migration.

| App | File env local | Biến | Mặc định |
| --- | --- | --- | --- |
| API | `apps/api/.env.local` | `AIVO_API_PORT`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ALLOWED_ORIGINS`, `EMAIL_FROM` | `8787`, `http://localhost:8787` |
| Web | `apps/web/.env.local` | `AIVO_WEB_PORT`, `VITE_API_PROXY_TARGET` | `5173`, `http://localhost:8787` |
| Mobile | `apps/mobile/.env` | `EXPO_PUBLIC_API_URL` | production `https://api.aivo.website` |

Cloudflare Vite plugin tự đọc `apps/api/.env.local`; web proxy `/api` tới `VITE_API_PROXY_TARGET`. Không commit file env local hay secret thật.

### 3.3. Mobile & Web

- Mobile (`apps/mobile/src/lib/auth.ts`): mặc định gọi auth qua `https://api.aivo.website` (`${EXPO_PUBLIC_API_URL}/api`). Để dùng API local khi chạy `pnpm dev`, đặt `EXPO_PUBLIC_API_URL=http://localhost:8787` (simulator) hoặc IP LAN của máy (thiết bị thật) trong `apps/mobile/.env`, rồi restart Expo.
- Web (`apps/web/src/lib/auth.ts`): dev gọi cùng origin `/api/auth` qua Vite proxy tới API local; production build nhúng `VITE_API_URL=https://api.aivo.website` (CD tự set khi build web) để gọi trực tiếp `api` Worker với CORS cho phép `https://aivo.website`. Không dùng `https://aivo.website/api/*` (web Worker chỉ phục vụ static assets, trả 405 cho non-GET).

## 4. D1 database & migrations

Chỉ dùng **một** D1: `aivo-db` (`81d02fe0-4655-41ae-998c-d8fb805916a9`), thay thế DB tự tạo trước đó (đã xóa).

```bash
# Kiểm tra DB & migration
pnpm --filter api exec cf d1 list
pnpm --filter api exec cf d1 migrations list 81d02fe0-4655-41ae-998c-d8fb805916a9

# Áp dụng migration (tự động trong CD)
pnpm --filter api exec cf d1 migrations apply 81d02fe0-4655-41ae-998c-d8fb805916a9 < /dev/null
```

Migration hiện có: `0001_better_auth.sql`, `0002_terms_acceptance.sql`.

## 5. Custom domains

Đã gắn trong Cloudflare (`PUT /accounts/{account_id}/workers/domains`):

- `api.aivo.website` → `api` Worker (cert `debe88e4-13a4-4594-8312-cb43c96215e9`)
- `aivo.website` → `web` Worker (cert `13d575d5-6a53-4696-80f4-0a882686652f`)

Cloudflare tự tạo bản ghi `AAAA 100::` proxied cho mỗi hostname; **không xóa** các bản ghi này. Để gắn domain mới bằng API:

```bash
curl -X PUT "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/workers/domains" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H 'Content-Type: application/json' \
  -d '{"hostname":"<host>","service":"<worker>","zone_id":"05e0a1cb59ec0892e68cbc0387020bbc","zone_name":"aivo.website","enabled":true,"previews_enabled":false}'
```

## 6. Deploy

```bash
# Build & deploy API (rebuild sau khi đổi cloudflare.config.ts)
pnpm --filter api build
pnpm --filter api exec cf deploy --prebuilt --force

# Build & deploy Web (assets-only Worker)
pnpm --filter web build
pnpm --filter web exec cf deploy ./dist --force
```

CD tự động: `.github/workflows/deploy.yml` chạy trên `main` (cần `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID` và các secret ở mục 3.1).

## 7. Kiểm chứng sau deploy

```bash
curl -fsS https://api.aivo.website/                    # AIVO API
curl -fsS https://api.aivo.website/docs                # Swagger UI (200)
curl -fsS https://api.aivo.website/openapi.json        # 18 paths / 18 operations
curl -fsS https://api.aivo.website/api/auth/ok         # {"ok":true}
curl -fsS https://api.aivo.website/api/auth/get-session # null
curl -fsS -o /dev/null -w '%{http_code}\n' https://aivo.website/ # 200
```

Các lệnh kiểm tra chất lượng: `pnpm lint`, `pnpm check-types`, `pnpm build`, `pnpm --filter api exec vitest run`.
