# branch/dto

## Overview
Filial, zal va stol endpointlarining kirish DTO'lari.

## Interface
- `CreateBranchDto` / `UpdateBranchDto` (`PartialType`) — `name`, `address?`, `phone?`, `taxId?` [create-branch.dto.ts:CreateBranchDto, update-branch.dto.ts:UpdateBranchDto]
- `CreateHallDto` — `name`, `branchId?` [create-hall.dto.ts:CreateHallDto]
- `UpdateHallDto` — `CreateHallDto` dan `branchId` olib tashlangan [update-hall.dto.ts:UpdateHallDto]
- `CreateTableDto` / `UpdateTableDto` — `hallId`, `tableNumber` [create-table.dto.ts:CreateTableDto, update-table.dto.ts:UpdateTableDto]
- `ListTablesDto` — `BranchScopeQueryDto` + `hallId?`, `status?: TableStatus` [list-tables.dto.ts:ListTablesDto]
- `UpdateTableStatusDto` — `status: TableStatus` [update-table-status.dto.ts:UpdateTableStatusDto]
- Barrel eksport [index.ts]

## Invariants
- Filial DTO'sida `tenantId` yo'q — u tokendan olinadi [update-branch.dto.ts:UpdateBranchDto]
- Zalni boshqa filialga ko'chirib bo'lmaydi (`UpdateHallDto` da `branchId` yo'q) [update-hall.dto.ts:UpdateHallDto]
- `CreateTableDto` da `branchId` yo'q: stolning filiali zal orqali aniqlanadi [create-table.dto.ts:CreateTableDto]
- `tableNumber` — 1-20 belgili matn ("A-3", "VIP-1") [create-table.dto.ts:CreateTableDto.tableNumber]
- `UpdateTableStatusDto` enumning to'rtala qiymatini qabul qiladi; qo'lda ruxsat etilganlari service'da cheklanadi (`MANUAL_STATUSES`) [update-table-status.dto.ts:UpdateTableStatusDto, ../table-status.service.ts:MANUAL_STATUSES]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/branch` (hozircha `.spec.ts` yo'q)
