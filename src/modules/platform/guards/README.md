# platform/guards

## Overview
`SubscriptionGuard` — obunasi tugagan yoki bloklangan restoranni to'sadigan
global guard. `app.module.ts` da `APP_GUARD` zanjirining oxirgisi sifatida
ulanadi (`req.user` ga muhtoj).

## Interface
- `SubscriptionGuard.canActivate(context)` [subscription.guard.ts:SubscriptionGuard]

## Invariants
- `@AllowExpired()` (`ALLOW_EXPIRED_KEY`) bo'lsa tekshiruv o'tkazib yuboriladi [subscription.guard.ts:SubscriptionGuard.canActivate]
- `req.user` yo'q (`@Public()`), SUPER_ADMIN yoki `tenantId` siz foydalanuvchi — o'tkaziladi [subscription.guard.ts:SubscriptionGuard.canActivate]
- Qolgan holatda `SubscriptionService.assertActive(tenantId)`: bloklangan — 403, obuna yaroqsiz — 402, tenant yo'q — 404 [subscription.guard.ts:SubscriptionGuard.canActivate, ../subscription.service.ts:SubscriptionService.assertActive]

## Side Effects
- Har bir tenantli so'rovda bitta `tenant` o'qish (oxirgi obuna bilan) [../subscription.service.ts:SubscriptionService.assertActive]

## Verification
- Run: `pnpm test -- src/modules/platform` (hozircha `.spec.ts` yo'q)
