# config

## Overview
Ilovaning muhit oʻzgaruvchilari (`.env`) uchun yagona haqiqat manbai. Bu yerda
Joi sxemasi eʼlon qilinadi; `app.module.ts` dagi `ConfigModule.forRoot` uni
`validationSchema` sifatida ulaydi, shuning uchun notoʻgʻri yoki yetishmayotgan
oʻzgaruvchi bilan ilova koʻtarilmaydi. Boshqa kod `process.env` ni emas,
`ConfigService` ni ishlatadi.

## Interface
- `envValidationSchema` — `Joi.object` sxemasi [env.validation.ts:envValidationSchema]; `ConfigModule.forRoot({ isGlobal: true, validationSchema })` orqali isteʼmol qilinadi [../app.module.ts:ConfigModule.forRoot].
- Eʼlon qilingan kalitlar [env.validation.ts:envValidationSchema]:
  - `NODE_ENV` — `development` | `production` | `test`, default `development`.
  - `PORT` — port raqami, default `3000`.
  - `CORS_ORIGINS` — satr; `NODE_ENV=production` boʻlsa majburiy, aks holda ixtiyoriy.
  - `DATABASE_URL` — `postgresql`/`postgres` sxemali URI, majburiy.
  - `JWT_SECRET` — kamida 32 belgi, majburiy; `JWT_EXPIRES_IN` — default `15m`; `REFRESH_TOKEN_EXPIRES_DAYS` — butun son >= 1, default `7`.
  - `ADMIN_API_KEY` — ixtiyoriy satr.
  - `THROTTLE_TTL_SECONDS` (default `60`) va `THROTTLE_LIMIT` (default `100`) — butun son >= 1.
  - `S3_ENDPOINT` (default `http://localhost:9200`), `S3_REGION` (`us-east-1`), `S3_ACCESS_KEY` / `S3_SECRET_KEY` (`minioadmin`), `S3_BUCKET` (`smart-resto`), `S3_PUBLIC_URL` (`http://localhost:9200`).
  - `QR_BASE_URL` — URI, default `http://localhost:3000/api/v1/public/qr`.
  - `REDIS_HOST` (default `localhost`), `REDIS_PORT` (port, default `6379`).
  - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` (email), `FIREBASE_PRIVATE_KEY` — ixtiyoriy.

## Invariants
- `CORS_ORIGINS` prodda majburiy: `Joi.string().when('NODE_ENV', { is: 'production', then: Joi.required() })` [env.validation.ts:CORS_ORIGINS].
- `JWT_SECRET` kamida 32 belgidan iborat boʻlishi shart [env.validation.ts:JWT_SECRET].
- `DATABASE_URL` faqat `postgresql` yoki `postgres` sxemasini qabul qiladi [env.validation.ts:DATABASE_URL].
- Uchta Firebase kaliti yo birga beriladi, yo umuman berilmaydi — `.and('FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY')` [env.validation.ts:envValidationSchema.and].
- Yangi muhit oʻzgaruvchisi qoʻshilsa, shu sxema bilan birga `.env.example` ham yangilanishi kerak (loyiha qoidasi, `CLAUDE.md`).

## Side Effects
- None — modul faqat sxema obyektini eksport qiladi; tekshiruvni (va xato boʻlsa ishga tushishni toʻxtatishni) `ConfigModule.forRoot` bajaradi [../app.module.ts:ConfigModule.forRoot].

## Verification
- Run: `pnpm test`
