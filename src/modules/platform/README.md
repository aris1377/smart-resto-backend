# platform

## Overview
C qatlam — platforma egasi (SUPER_ADMIN): restoranlar (tenant), tariflar,
obunalar, hisob-fakturalar va statistika. Bundan tashqari B qatlam uchun
`GET /subscription/me`, global `SubscriptionGuard` va kunlik obuna cron'i.
`SubscriptionService` eksport qilinadi (guard, filial moduli va QR oqimi
ishlatadi). OWNER parolini hashlash uchun `AuthModule` import qilingan.

## Interface
- `PlatformModule` — eksport: `SubscriptionService` [platform.module.ts:PlatformModule]
- `/platform/*` — klass darajasida `@Roles(Role.SUPER_ADMIN)` [platform.controller.ts:PlatformController]
  - `GET tenants`, `GET tenants/:id`, `POST tenants`, `PATCH tenants/:id`, `PATCH tenants/:id/status`, `POST tenants/:id/subscription`
  - `GET plans`, `POST plans`, `PATCH plans/:id`
  - `GET invoices`, `GET stats`, `GET stats/monthly`
- `GET /subscription/me` — `@AllowExpired()`, `@Roles(OWNER, MANAGER)` [subscription.controller.ts:SubscriptionController.getMySubscription]
- `PlatformService` — `listTenants`, `getTenant`, `createTenant`, `updateTenant`, `setTenantStatus`, `getStats`, `getMonthlyStats`, `listInvoices` [platform.service.ts:PlatformService]
- `PlanService` — `findAll`, `create`, `update` [plan.service.ts:PlanService]
- `SubscriptionService` — `assertActive`, `assertCanAddBranch`, `getCurrentForTenant`, `grant` [subscription.service.ts:SubscriptionService]
- Yordamchilar: `CURRENT_SUBSCRIPTION`, `CurrentSubscription`, `validSubscriptionNow()`, `daysLeftUntil()` [subscription.service.ts]
- `SubscriptionCron.reviewSubscriptions` — `@Cron(EVERY_DAY_AT_3AM)` [subscription.cron.ts:SubscriptionCron]
- Kichik papkalar: [dto](./dto/README.md), [guards](./guards/README.md)

## Invariants
- "Joriy obuna" = `expiresAt` eng kattasi [subscription.service.ts:CURRENT_SUBSCRIPTION, assertActive]
- `assertActive`: tenant yo'q — 404, `Tenant.isActive: false` — 403, joriy obuna `ACTIVE` va muddati o'tmagan bo'lmasa — 402 [subscription.service.ts:SubscriptionService.assertActive]
- `assertCanAddBranch`: obuna yo'q yoki filiallar soni `plan.maxBranches` ga yetgan — 409 [subscription.service.ts:SubscriptionService.assertCanAddBranch]
- Obuna berish har safar yangi qator yaratadi; amaldagi obuna tugamagan bo'lsa yangi davr uning `expiresAt` idan boshlanadi; oy qo'shishda oyning oxirgi kuniga qisiladi [subscription.service.ts:SubscriptionService.grant, addMonths]
- Narx tartibi: `dto.priceMonthly` -> shu tarifdagi oldingi kelishuv -> tarif narxi; sotuvdan olingan tarif — 400 [subscription.service.ts:SubscriptionService.grant]
- `GET /subscription/me` va ro'yxatdagi amaldagi narx: kelishilgani bo'lmasa tarifniki; `isNegotiated` chegirmani bildiradi [subscription.service.ts:getCurrentForTenant, platform.service.ts:PlatformService.describeSubscription]
- `GET tenants` va `GET tenants/:id` bitta `TENANT_CARD` select'idan foydalanadi; `owner` — eng eski OWNER [platform.service.ts:TENANT_CARD, TENANT_OWNER]
- `?planId=` joriy obuna bo'yicha filtrlaydi (`DISTINCT ON (tenant_id)`), tarix bo'yicha emas [platform.service.ts:PlatformService.tenantIdsWithCurrentPlan]
- `?search=` restoran nomi, OWNER ismi yoki telefoni bo'yicha [platform.service.ts:PlatformService.buildTenantFilter]
- Tenant va birinchi OWNER bitta `$transaction` da yaratiladi; email band bo'lsa 409; parol tranzaksiyadan tashqarida hashlanadi; filial ochilmaydi [platform.service.ts:PlatformService.createTenant]
- `GET stats` restoranlarni sanaydi (har restorandan eng kech tugaydigan obuna), shuning uchun `total = active + expired + blocked` [platform.service.ts:PlatformService.getStats, summarizeActive]
- `GET stats/monthly` oylarni mahalliy vaqtda guruhlaydi, ma'lumotsiz oy ham `0` bilan qaytadi [platform.service.ts:PlatformService.getMonthlyStats, buildMonthBuckets, monthKey]
- Tarif nomi takrorlanmaydi — 409; narx o'zgarishi eski obuna/hisob-fakturalarga ta'sir qilmaydi [plan.service.ts:PlanService.create, update]
- Ro'yxatlar `{ items, meta: { page, limit, total, totalPages } }` qaytaradi [platform.service.ts:PlatformService.listTenants, listInvoices]

## Side Effects
- `grant`: `subscription.create` + `tenantInvoice.create` (`status: PAID`, `paidAt: now`) bitta `$transaction` da [subscription.service.ts:SubscriptionService.grant]
- `createTenant`: `tenant.create` + `user.create` (OWNER, `branchId: null`) bitta `$transaction` da [platform.service.ts:PlatformService.createTenant]
- Cron har kuni 03:00: muddati o'tgan `ACTIVE` obunalarni `EXPIRED` qiladi va 3 kun qolganlarni logga yozadi; bir nechta instansiyada har birida ishlaydi (lock yo'q) [subscription.cron.ts:SubscriptionCron.reviewSubscriptions]
- Xom SQL: `$queryRaw` `subscriptions` jadvaliga [platform.service.ts:PlatformService.tenantIdsWithCurrentPlan]

## Verification
- Run: `pnpm test -- src/modules/platform` (hozircha `.spec.ts` yo'q)
