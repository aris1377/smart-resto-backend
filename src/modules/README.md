# modules

## Overview
Biznes-modullar. Har biri NestJS moduli (`<feature>.module.ts`,
controller, service, `dto/`). Bog'liqliklar: `guest` -> `menu`, `branch`,
`platform`, `realtime`, `notification`; `branch` -> `platform`;
`platform` va `realtime` -> `auth`; `storage` global, `menu` uni ishlatadi.

## Subdirectories & Boundaries
- auth: [./auth/README.md](./auth/README.md) - Email/parol va PIN login, refresh token rotatsiyasi, `GET /auth/me`; `HashService` va `JwtModule` ni eksport qiladi.
- branch: [./branch/README.md](./branch/README.md) - Filial -> zal -> stol CRUD, stol QR (PNG) va stol statusi; `TableStatusService` ni eksport qiladi.
- guest: [./guest/README.md](./guest/README.md) - `@Public()` QR mehmon oqimi: menyu, buyurtma, taom qo'shish, hisob so'rash (`X-Guest-Session`).
- menu: [./menu/README.md](./menu/README.md) - Kategoriya, mahsulot (rasm bilan), stop-list va yig'ilgan menyu; `MenuService` ni eksport qiladi.
- notification: [./notification/README.md](./notification/README.md) - Qurilma tokenlari va BullMQ + FCM push; `PushService` ni eksport qiladi.
- platform: [./platform/README.md](./platform/README.md) - SUPER_ADMIN: tenant, tarif, obuna, hisob-faktura, statistika; `SubscriptionGuard`, kunlik cron, `GET /subscription/me`.
- realtime: [./realtime/README.md](./realtime/README.md) - Socket.IO gateway (handshake auth, filial/rol xonalari), Redis adapter; `RealtimeService` ni eksport qiladi.
- storage: [./storage/README.md](./storage/README.md) - `@Global()` S3/MinIO rasm saqlash.
