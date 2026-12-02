# notification/interfaces

## Overview
Push navbatidagi ish va push matni uchun buyurtma ma'lumoti tiplari.

## Interface
- `PushJobData` — `branchId`, `roles: Role[]`, `title`, `body`, `data: Record<string, string>` [push-job.interface.ts:PushJobData]
- `OrderPushPayload` — `{ id, table: { number } }` [push-job.interface.ts:OrderPushPayload]
- Barrel `export type` [index.ts]

## Invariants
- Ishda token ro'yxati yo'q — faqat filial va rollar; qurilmalar yuborish paytida tanlanadi [push-job.interface.ts:PushJobData]
- FCM `data` faqat matn qiymatlar [push-job.interface.ts:PushJobData.data]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/notification` (hozircha `.spec.ts` yo'q)
