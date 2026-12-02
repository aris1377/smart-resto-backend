# smart-resto-backend (src) Blueprint

## System Overview

Restoranlar uchun ko'p ijarali (multi-tenant) NestJS backend. Ilova bitta
HTTP serveri (`/api/v1/*`) va shu portdagi Socket.IO serveridan iborat.
Ma'lumot PostgreSQL'da (Prisma orqali), rasmlar S3/MinIO'da, real-time
xonalar va push navbati Redis'da turadi.

Har bir HTTP so'rov quyidagi zanjirdan o'tadi:

```
helmet
  -> ThrottlerGuard -> JwtAuthGuard -> RolesGuard -> SubscriptionGuard
  -> TransformInterceptor -> ValidationPipe
  -> controller -> service (BranchScopeService bilan filial doirasi) -> Prisma
  -> TransformInterceptor (muvaffaqiyat)  |  AllExceptionsFilter (xato)
```

NestJS tartibi: guardlar -> interceptorlar -> pipe'lar -> handler. Ya'ni body
guardlardan **keyin** tekshiriladi: tokensiz va noto'g'ri body'li so'rov 400
emas, 401 oladi.

Ma'lumot ierarxiyasi: `Tenant -> Branch -> { Hall -> Table, Category -> Product, StopList, Order }`.
Sxema bu papkadan tashqarida: `../prisma/schema.prisma`.

## Local Interface & Invariants

**Interface**

- `bootstrap()` — ilovani ko'taradi: `helmet()`, `setGlobalPrefix('api')`,
  URI versiyalash (`defaultVersion: '1'`), global `ValidationPipe`, CORS,
  `RedisIoAdapter`, Swagger (`api/docs`) va `app.listen(PORT)` [main.ts:bootstrap]
- `AppModule` — ildiz modul: `ConfigModule` (global, Joi), `ThrottlerModule`,
  `BullModule`, `ScheduleModule` va 10 ta ilova moduli (`PrismaModule`,
  `CommonModule`, `StorageModule`, `AuthModule`, `PlatformModule`,
  `BranchModule`, `MenuModule`, `RealtimeModule`, `NotificationModule`,
  `GuestModule`) [app.module.ts:AppModule]
- `GET /api/v1` — `@Public()` health-check, `'Hello World!'` qaytaradi
  [app.controller.ts:AppController.getHello] [app.service.ts:AppService.getHello]

**Invariants**

- `APP_GUARD` tartibi: `ThrottlerGuard` -> `JwtAuthGuard` -> `RolesGuard` ->
  `SubscriptionGuard`. Oxirgisi `req.user.tenantId` ga muhtoj, shuning uchun
  tartib o'zgarmasligi kerak [app.module.ts:APP_GUARD]
- `ValidationPipe` `whitelist`, `forbidNonWhitelisted`, `transform` bilan:
  DTO'da e'lon qilinmagan maydon 400 beradi [main.ts:ValidationPipe]
- Swagger faqat `NODE_ENV !== 'production'` da yoqiladi [main.ts:isProduction]
- `CORS_ORIGINS` berilmasa CORS hamma manbaga ochiq (`origin: true`); prodda
  esa uni env sxemasi majburiy qiladi [main.ts:enableCors] [config/env.validation.ts:CORS_ORIGINS]
- Env noto'g'ri bo'lsa ilova ko'tarilmaydi: `ConfigModule.forRoot` `envValidationSchema` bilan tekshiradi
  [app.module.ts:ConfigModule.forRoot]
- `bootstrap()` xatosi logga yoziladi va jarayon `process.exit(1)` bilan
  to'xtaydi [main.ts:bootstrap]
- Global rate-limit env'dan: `THROTTLE_TTL_SECONDS` (default 60),
  `THROTTLE_LIMIT` (default 100) [app.module.ts:ThrottlerModule.forRootAsync]

**Side Effects**

- Ishga tushishda Redis'ga ulanadi (`RedisIoAdapter.connect`); Redis
  ishlamasa `bootstrap()` xato bilan tugaydi [main.ts:redisIoAdapter.connect]
- BullMQ Redis ulanishi `REDIS_HOST`/`REDIS_PORT` dan,
  `maxRetriesPerRequest: null` [app.module.ts:BullModule.forRootAsync]
- `PORT` portida HTTP + WebSocket tinglanadi [main.ts:app.listen]

## Subdirectories & System Boundaries

- common: [./common/README.md](./common/README.md) - Hamma modul ishlatadigan qatlam:
  global guardlar, `AllExceptionsFilter`, `TransformInterceptor`, dekoratorlar
  (`@Public`, `@Roles`, `@AllowExpired`, `@IsNonNegativeDecimal` ...), `AuthUser`
  va filial doirasining yagona joyi `BranchScopeService`.
- config: [./config/README.md](./config/README.md) - `.env` uchun Joi sxemasi
  (`envValidationSchema`) — muhit o'zgaruvchilarining yagona haqiqat manbai.
- modules: [./modules/README.md](./modules/README.md) - Biznes-modullar: `auth`,
  `branch`, `guest`, `menu`, `notification`, `platform`, `realtime`, `storage`.
- prisma: [./prisma/README.md](./prisma/README.md) - `@Global()` `PrismaModule` va
  `PrismaService` (PrismaClient); ulanishni ochish/yopish.

## Global Invariants

- Endpointlar sukut bo'yicha yopiq; ochiq qilish faqat `@Public()` orqali
  [common/guards/jwt-auth.guard.ts:JwtAuthGuard.canActivate]
- Restoran ma'lumoti bilan ishlovchi service filialni `BranchScopeService`
  orqali aniqlaydi; begona filial — 404, filialsiz xodim (OWNER'dan boshqa) — 403
  [common/services/branch-scope.service.ts:BranchScopeService.resolve]
  [common/services/branch-scope.service.ts:assertBranchBound]
- Obunasi tugagan tenant — 402, bloklangan — 403; istisno `@AllowExpired()`
  [modules/platform/guards/subscription.guard.ts:SubscriptionGuard.canActivate]
  [modules/platform/subscription.service.ts:SubscriptionService.assertActive]
- Javob va xato konverti yagona (`{ success, statusCode, ... }`), kutilmagan
  xato matni mijozga chiqmaydi
  [common/interceptors/transform.interceptor.ts:ApiResponse]
  [common/filters/all-exceptions.filter.ts:AllExceptionsFilter.catch]
- Pul maydonlari matn sifatida kiradi va `@IsNonNegativeDecimal` bilan
  tekshiriladi (`^\d+(\.\d{1,2})?$`)
  [common/decorators/is-non-negative-decimal.decorator.ts:NON_NEGATIVE_DECIMAL]
- `JwtPayload` da faqat `sub`; rol va filial har so'rovda bazadan o'qiladi
  [modules/auth/strategies/jwt.strategy.ts:JwtStrategy.validate]

## Global Side Effects

- **PostgreSQL** — `PrismaService` orqali; ulanish xatosi `onModuleInit` da
  faqat logga yoziladi, ilova to'xtamaydi [prisma/prisma.service.ts:onModuleInit]
- **Redis** — Socket.IO xonalari (`RedisIoAdapter`) va BullMQ `push` navbati
  [modules/realtime/redis-io.adapter.ts:RedisIoAdapter.connect]
  [modules/notification/push.service.ts:PushService]
- **S3/MinIO** — mahsulot rasmlari. Ishga tushishda `HeadBucket` xato bersa
  bucket yaratiladi va ochiq o'qish siyosati qo'yiladi; mavjud bucket'ning
  siyosatiga tegilmaydi. Yaratish xatosi faqat logga yoziladi, ilova
  to'xtamaydi [modules/storage/storage.service.ts:onModuleInit]
- **Firebase Cloud Messaging** — push; kalitlar berilmagan bo'lsa
  `onModuleInit` o'chiq rejimni tanlaydi, ilova ko'tariladi
  [modules/notification/firebase.service.ts:onModuleInit]
  [modules/notification/firebase.service.ts:FirebaseService.send]
- **Cron** — har kuni 03:00 da obuna muddati tekshiriladi; bir nechta
  instansiyada lock yo'q [modules/platform/subscription.cron.ts:SubscriptionCron.reviewSubscriptions]

## System Verification

- Run: `pnpm test`
- Eslatma: hozircha birorta `*.spec.ts` yo'q, shuning uchun jest "No tests found" beradi.
  Statik tekshiruv: `pnpm lint` va `pnpm build`.
