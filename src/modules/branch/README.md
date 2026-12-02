# branch

## Overview
Restoran tuzilmasi: filial -> zal -> stol, stol QR kodi va stol statusi.
`TableStatusService` eksport qilinadi — QR buyurtma oqimi (guest) va
kelajakdagi POS stol statusini faqat shu orqali o'zgartiradi. `maxBranches`
chegarasi uchun `PlatformModule` import qilingan.

## Interface
- `BranchModule` — eksport: `TableStatusService` [branch.module.ts:BranchModule]
- `GET /branches`, `GET /branches/:id` — `@Roles(OWNER, MANAGER)` [branch.controller.ts:BranchController.list, getOne]
- `POST /branches`, `PATCH /branches/:id`, `DELETE /branches/:id` — `@Roles(OWNER)` [branch.controller.ts:BranchController.create, update, remove]
- `GET /halls` (har qanday rol); `POST /halls`, `PATCH/DELETE /halls/:id` — `@Roles(OWNER, MANAGER)` [hall.controller.ts:HallController]
- `GET /tables`, `GET /tables/:id` (har qanday rol); `POST /tables`, `PATCH/DELETE /tables/:id` — `@Roles(OWNER, MANAGER)` [table.controller.ts:TableController]
- `GET /tables/:id/qr` — PNG, `@BypassTransform()`, `Cache-Control: no-store`, `@Roles(OWNER, MANAGER)` [table.controller.ts:TableController.getQr]
- `PATCH /tables/:id/status` — `@Roles(OWNER, MANAGER, WAITER)` [table.controller.ts:TableController.setStatus]
- `BranchService` — `list`, `getOne`, `create`, `update`, `remove` [branch.service.ts:BranchService]
- `HallService` — `list`, `create`, `update`, `remove` [hall.service.ts:HallService]
- `TableService` — `list`, `getOne`, `create`, `update`, `remove` [table.service.ts:TableService]
- `TableStatusService.setManually(user, tableId, status)` va `applyOrderEvent(tableId, status, tx?)` [table-status.service.ts:TableStatusService]
- `QrService.buildUrl(token)`, `toPng(token)` [qr.service.ts:QrService]
- Kichik papka: [dto](./dto/README.md)

## Invariants
- `BranchService` doirasi `tenantId`; `BranchScopeService` ishlatilmaydi, lekin `assertBranchBound(user)` chaqiriladi [branch.service.ts:BranchService.list, findInTenantOrFail]
- Tenantsiz foydalanuvchi (SUPER_ADMIN) filiallarni boshqarmaydi — 403 [branch.service.ts:BranchService.requireTenant]
- MANAGER faqat o'z filialini ko'radi; begona filial — 404 (403 emas) [branch.service.ts:BranchService.findInTenantOrFail]
- Yangi filialdan oldin tarif chegarasi tekshiriladi [branch.service.ts:BranchService.create -> SubscriptionService.assertCanAddBranch]
- Nom takrorlanmasin: filial tenant ichida, zal filial ichida, stol raqami zal ichida — 409 [branch.service.ts:assertNameFree, hall.service.ts:assertNameFree, table.service.ts:assertNumberFree]
- Filial va stol buyurtma tarixi bo'lsa o'chirilmaydi — 409 [branch.service.ts:BranchService.remove, table.service.ts:TableService.remove]
- Zal ichida stol bo'lsa o'chirilmaydi — 409 [hall.service.ts:HallService.remove]
- Zal, stol amallarida filial yozuvning o'zidan olinadi (`assertAccess`), ro'yxat/yaratishda `resolve` [hall.service.ts:HallService, table.service.ts:TableService]
- Stol boshqa zalga faqat shu filial ichida ko'chiriladi — aks holda 400 [table.service.ts:TableService.update]
- `qrCodeToken` serverda `randomUUID()` bilan yaratiladi va hech qachon o'zgartirilmaydi [table.service.ts:TableService.create]
- Qo'lda faqat `FREE` va `RESERVED` qo'yiladi; ochiq buyurtmasi (`new`, `cooking`, `served`) bor stolni qo'lda o'zgartirib bo'lmaydi — 400 [table-status.service.ts:MANUAL_STATUSES, OPEN_ORDER_STATUSES, assertNoOpenOrder]
- `applyOrderEvent` chaqiruvchining tranzaksiya mijozini (`tx`) ishlatadi [table-status.service.ts:TableStatusService.applyOrderEvent]
- QR ichida to'liq havola `<QR_BASE_URL>/<token>`, 512px, xatoni tuzatish darajasi `H` [qr.service.ts:QrService]

## Side Effects
- Filial o'chirilganda uning faol xodimlari o'sha `$transaction` ichida `isActive: false` qilinadi; javob `{ id, deactivatedUsers }` [branch.service.ts:BranchService.remove]
- Prisma orqali `branch`, `hall`, `table` yozuvlari yaratiladi/yangilanadi/o'chiriladi [branch.service.ts, hall.service.ts, table.service.ts]
- Env: `QR_BASE_URL` [qr.service.ts:QrService constructor]

## Verification
- Run: `pnpm test -- src/modules/branch` (hozircha `.spec.ts` yo'q)
