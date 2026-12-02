# dto

## Overview
Bir nechta modul umumiy ishlatadigan soʻrov DTO'lari. Hozircha bittasi bor —
filial doirasini soʻrovda koʻrsatish uchun `?branchId=` parametri.

## Interface
- `BranchScopeQueryDto` — ixtiyoriy `branchId?: number` maydoni; `@Type(() => Number)`, `@IsInt()`, `@Min(1)` [branch-scope-query.dto.ts:BranchScopeQueryDto]
- Barrel eksport: `BranchScopeQueryDto` [index.ts:BranchScopeQueryDto]

## Invariants
- `branchId` berilsa, 1 dan kichik boʻlmagan butun son boʻlishi shart; query satri `Number` ga aylantiriladi [branch-scope-query.dto.ts:BranchScopeQueryDto]
- Bu DTO faqat shaklni tekshiradi. Filial tenantga tegishli yoki tegishli emasligini `BranchScopeService.resolve()` hal qiladi; xodim uchun qiymat tokendagi filialdan farq qilsa rad etiladi [../services/branch-scope.service.ts:BranchScopeService.resolve]

## Side Effects
- None

## Verification
- Run: `pnpm test`
