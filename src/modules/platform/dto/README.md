# platform/dto

## Overview
Platforma (SUPER_ADMIN) endpointlarining kirish DTO'lari: restoran, tarif,
obuna, ro'yxat filtrlari va statistika.

## Interface
- `CreateTenantDto` (+ ichki `CreateTenantOwnerDto`) — `name`, `city?`, `logoUrl?`, `owner` [create-tenant.dto.ts:CreateTenantDto, CreateTenantOwnerDto]
- `UpdateTenantDto` — `name?`, `city?`, `logoUrl?` [update-tenant.dto.ts:UpdateTenantDto]
- `UpdateTenantStatusDto` — `isActive` [update-tenant-status.dto.ts:UpdateTenantStatusDto]
- `CreatePlanDto` — `name`, `priceMonthly`, `maxBranches`, `maxUsers`, `features?` [create-plan.dto.ts:CreatePlanDto]
- `UpdatePlanDto` — qisman + `isActive?` [update-plan.dto.ts:UpdatePlanDto]
- `CreateSubscriptionDto` — `planId`, `months` (1-36), `priceMonthly?` [create-subscription.dto.ts:CreateSubscriptionDto]
- `ListTenantsDto` — `page`, `limit`, `search?`, `status?: SubscriptionStatus`, `planId?`, `isActive?` [list-tenants.dto.ts:ListTenantsDto]
- `ListInvoicesDto` — `page`, `limit`, `tenantId?`, `status?: InvoiceStatus` [list-invoices.dto.ts:ListInvoicesDto]
- `MonthlyStatsDto` — `months` (sukut 12, 1-24) [monthly-stats.dto.ts:MonthlyStatsDto]
- Barrel eksport [index.ts]

## Invariants
- Pul maydonlari (`priceMonthly`) `@IsNonNegativeDecimal` bilan tekshiriladigan matn [create-plan.dto.ts:CreatePlanDto.priceMonthly, create-subscription.dto.ts:CreateSubscriptionDto.priceMonthly]
- OWNER paroli 8-72 belgi, email `trim().toLowerCase()` [create-tenant.dto.ts:CreateTenantOwnerDto]
- `owner` majburiy (`@IsNotEmptyObject`) [create-tenant.dto.ts:CreateTenantDto.owner]
- `CreateTenantDto` da filial yo'q — filialni OWNER `POST /branches` orqali ochadi [create-tenant.dto.ts:CreateTenantDto]
- `UpdateTenantDto` obuna va bloklashni o'zgartirmaydi [update-tenant.dto.ts:UpdateTenantDto]
- Pagination: `page` sukut 1, `limit` sukut 20, max 100 [list-tenants.dto.ts:ListTenantsDto, list-invoices.dto.ts:ListInvoicesDto]
- `isActive` query'da faqat `'true'`/`'false'` booleanga aylanadi [list-tenants.dto.ts:ListTenantsDto.isActive]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/platform` (hozircha `.spec.ts` yo'q)
