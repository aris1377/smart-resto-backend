# EGM Lite Checklist — Baza ulanmasa ilova to'xtasin

**Vazifa:** `PrismaService.onModuleInit` dagi `$connect()` xatosi faqat logga
yozilib, yutib yuborilmasin. Baza ulanmasa ilova aniq xato bilan `exit(1)`
qilsin, PM2 uni qayta ishga tushirsin.

**Qarorlar (foydalanuvchi bilan kelishilgan):**

- Servis bitta aniq xabar yozadi va **asl xatoni o'zgartirmasdan** qayta
  tashlaydi. `process.exit` servis ichida chaqirilmaydi: xato
  `app.listen()` -> `init()` orqali `bootstrap().catch` ga yetadi, u esa
  `process.exit(1)` qiladi (`@nestjs/core` `nest-application.js:175-178`
  da tekshirilgan).
- Qayta urinish (retry) yozilmaydi — qayta ishga tushirish PM2 ning ishi.
- Kodni Claude yozadi. Commit qilinmaydi: avval `git diff` ko'rsatiladi.

## Review Baseline

- Starting commit: `90024316671949297603fe24952a7de1f0172c28`
- Oldindan bor, vazifaga **aloqasiz** o'zgarish (review'ga kirmaydi):
  `src/modules/menu/category.service.ts` (M).

## Tasks

- [x] [src/prisma/prisma.service.ts](../../src/prisma/prisma.service.ts#L17-L25)
  — `catch` da aniq xabar (`PostgreSQL ga ulanib bo'lmadi`) bilan log,
  keyin `throw error`.
- [x] [src/prisma/prisma.service.spec.ts](../../src/prisma/prisma.service.spec.ts)
  (yangi) — `$connect` mock: (1) xato bo'lsa `onModuleInit` o'sha xato
  bilan rad etiladi va xato logga yoziladi; (2) muvaffaqiyatda rad
  etilmaydi.
- [x] [src/prisma/README.md](../../src/prisma/README.md) — "Invariants"
  dagi "xato tashlanmaydi" bandini yangi xatti-harakatga moslash.
- [x] `pnpm test -- src/prisma` va `pnpm lint` ni ishga tushirish.

## Riskler va keyinga qoldirilganlar

- ✅ Tekshirildi: `new PrismaService()` jest'da `DATABASE_URL` siz yaratiladi (2/2 test o'tdi).
- `[⏳ ACK]` PM2 qayta ishga tushirish tsikli: baza uzoq o'chiq bo'lsa
  tinimsiz restart. Repoda `ecosystem.config.js` yo'q —
  `exp_backoff_restart_delay` **alohida vazifa**.
- Pre-review exclusion: `enableShutdownHooks()` yo'qligi (SIGTERM da
  `onModuleDestroy` ishlamaydi) — **alohida vazifa**.
- Pre-review exclusion: Redis adapter `listen()` dan oldin ulanadi; baza
  xatosida protsess `exit(1)` bilan yopiladi — zararsiz, tegilmaydi.

---

### 🔍 Assumption Lifecycle Legend:

- `[⚠️ UNVERIFIED]`: Siloed external contract. Requires indisputable
  evidence to verify.
- `[⏳ ACK]`: Acknowledged assumption. Factual evidence unavailable; risk
  accepted and opaque-box empirical test strictly scheduled.

## Exec natijasi

- `pnpm test`: 3 suite, 12/12 o'tdi (yangi: `prisma.service.spec.ts` 2/2).
- `eslint src/prisma`: toza. Prettier: yangi spec toza; `prisma.service.ts`,
  `prisma.module.ts`, `README.md` dagi ogohlantirish — ishchi papkadagi CRLF,
  baseline'da ham bor (git'dagi nusxa toza), vazifaga aloqasiz.
- ✅ Jonli tekshiruv (2026-12-02): Redis (`redis-local`, 6379) ulandi,
  `node dist/main` noto'g'ri `DATABASE_URL` (`127.0.0.1:59999`) bilan ->
  `ERROR [PrismaService] ❌ PostgreSQL ga ulanib bo'lmadi` (P1001), keyin
  `ERROR [Bootstrap]` va **exit kodi 1**.
