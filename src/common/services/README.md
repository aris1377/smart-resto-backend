# services

## Overview
Filial doirasi (multi-tenant izolyatsiya) shu yerda hal qilinadi. Restoran
maʼlumoti bilan ishlaydigan har bir servis soʻrov qaysi filialga tegishli
ekanini shu yerdan oladi. `CommonModule` (`@Global()`) orqali eksport qilinadi
[../common.module.ts:CommonModule].

## Interface
- `BranchScopeService.resolve(user: AuthUser, requestedBranchId?: number): Promise<number>` — roʻyxat va yaratishda ishlatiladigan filial id si [branch-scope.service.ts:BranchScopeService.resolve]
- `BranchScopeService.assertAccess(user: AuthUser, branchId: number): Promise<void>` — mavjud yozuv ustidagi amaldan oldin, filial yozuvning oʻzidan olinadi [branch-scope.service.ts:BranchScopeService.assertAccess]
- `assertBranchBound(user: AuthUser): void` — eksport qilingan oddiy funksiya [branch-scope.service.ts:assertBranchBound]

## Invariants
- Doira **roldan** boshlanadi: OWNER dan boshqa rol `branchId` siz boʻlsa — `ForbiddenException` (403). Aks holda filiali oʻchirilgan (`SetNull`) xodim OWNER kabi boshqa filiallarga kirib qolardi [branch-scope.service.ts:assertBranchBound]
- `tenantId` siz foydalanuvchi (SUPER_ADMIN) ikkala metodda ham 403 oladi [branch-scope.service.ts:BranchScopeService.resolve] [branch-scope.service.ts:BranchScopeService.assertAccess]
- `resolve`: filialga biriktirilgan xodim har doim tokendagi filialni oladi; boshqa `requestedBranchId` soʻrasa — 403 [branch-scope.service.ts:BranchScopeService.resolve]
- `resolve`: OWNER `requestedBranchId` bermasa — `BadRequestException` (400); filial uning tenantiga tegishli boʻlmasa — `NotFoundException` (404, 403 emas: mavjudligi oshkor qilinmaydi) [branch-scope.service.ts:BranchScopeService.resolve]
- `assertAccess`: begona filialdagi yozuv xodim uchun ham, OWNER uchun ham 404 `'Maʼlumot topilmadi.'` beradi [branch-scope.service.ts:BranchScopeService.assertAccess]
- Servislar baribir `where: { branchId }` ni oʻzlari yozadi — bu servis faqat qaysi `branchId` ekanini aytadi, soʻrovlarni filtrlab bermaydi [branch-scope.service.ts:BranchScopeService]

## Side Effects
- OWNER uchun `prisma.branch.findFirst({ where: { id, tenantId } })` bilan bazadan oʻqiydi (faqat `id` tanlanadi); xodim uchun bazaga murojaat yoʻq [branch-scope.service.ts:BranchScopeService.resolve] [branch-scope.service.ts:BranchScopeService.assertAccess]

## Verification
- Run: `pnpm test`
