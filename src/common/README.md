# common

## Overview
Hamma biznes-modul ishlatadigan umumiy qatlam: global guardlar, xatolik
filtri, javob interceptori, dekoratorlar, `req.user` tipi va filial doirasi
servisi. Bitta modulga tegishli narsa bu yerga qoʻyilmaydi. Guard, filtr va
interceptor shu yerda yozilgan, lekin global qilib `app.module.ts` da
ulanadi [../app.module.ts:APP_GUARD] [../app.module.ts:APP_FILTER]
[../app.module.ts:APP_INTERCEPTOR].

## Interface
- `CommonModule` — `@Global()`, `BranchScopeService` ni taqdim etadi va eksport qiladi (har bir modulga import qilish shart emas) [common.module.ts:CommonModule]
- decorators: [./decorators/README.md](./decorators/README.md) — `Public`, `Roles`, `AllowExpired`, `BypassTransform`, `CurrentUser`, `IsNonNegativeDecimal`
- dto: [./dto/README.md](./dto/README.md) — `BranchScopeQueryDto` (`?branchId=`)
- filters: [./filters/README.md](./filters/README.md) — `AllExceptionsFilter` (yagona xatolik formati)
- guards: [./guards/README.md](./guards/README.md) — `JwtAuthGuard`, `RolesGuard`
- interceptors: [./interceptors/README.md](./interceptors/README.md) — `TransformInterceptor`, `ApiResponse<T>`
- interfaces: [./interfaces/README.md](./interfaces/README.md) — `AuthUser`
- services: [./services/README.md](./services/README.md) — `BranchScopeService`, `assertBranchBound`

## Invariants
- Har bir endpoint sukut boʻyicha yopiq: ochish faqat `@Public()` bilan [guards/jwt-auth.guard.ts:JwtAuthGuard.canActivate]
- `@Roles()` yozilmasa tokeni bor har qanday rol kiradi [guards/roles.guard.ts:RolesGuard.canActivate]
- Muvaffaqiyatli javob `{ success: true, statusCode, message, data, timestamp }`, xato esa `{ success: false, statusCode, path, message, timestamp }` shaklida [interceptors/transform.interceptor.ts:ApiResponse] [filters/all-exceptions.filter.ts:AllExceptionsFilter.catch]
- Filial doirasi roldan boshlanadi; begona filial 404 bilan yashiriladi [services/branch-scope.service.ts:assertBranchBound] [services/branch-scope.service.ts:BranchScopeService.resolve]
- Pul maydonlari `@IsNonNegativeDecimal()` bilan tekshiriladi, `@IsDecimal()` bilan emas [decorators/is-non-negative-decimal.decorator.ts:IsNonNegativeDecimal]

## Side Effects
- Xatolar `Logger.error` orqali logga yoziladi [filters/all-exceptions.filter.ts:AllExceptionsFilter.catch]
- `BranchScopeService` OWNER uchun `branch` jadvalidan oʻqiydi (yozmaydi) [services/branch-scope.service.ts:BranchScopeService]

## Verification
- Run: `pnpm test`
