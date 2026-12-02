# interfaces

## Overview
Bir nechta modul umumiy ishlatadigan tiplar. Bu yerda `req.user` ning yagona
taʼrifi turadi. Faqat bitta modulga tegishli tiplar shu modulning oʻz
`interfaces/` papkasida qoladi.

## Interface
- `AuthUser` — `{ id, tenantId: number | null, branchId: number | null, name, phone: string | null, email: string | null, role: Role }` [auth-user.interface.ts:AuthUser]
- Barrel eksport: `export type { AuthUser }` [index.ts:AuthUser]

## Invariants
- `AuthUser` da `password` va `pinCode` maydonlari yoʻq — maxfiy maʼlumot `req.user` orqali tarqalmasin [auth-user.interface.ts:AuthUser]
- `tenantId` va `branchId` nullable: SUPER_ADMIN da `tenantId` yoʻq, OWNER da `branchId` yoʻq; filial doirasi bu maydonlar bilan `BranchScopeService` da hal qilinadi [auth-user.interface.ts:AuthUser] [../services/branch-scope.service.ts:BranchScopeService]

## Side Effects
- None

## Verification
- Run: `pnpm test`
