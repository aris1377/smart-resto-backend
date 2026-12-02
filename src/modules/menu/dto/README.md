# menu/dto

## Overview
Kategoriya, mahsulot va stop-list endpointlarining kirish DTO'lari.
`BranchScopeQueryDto` `common/dto` dan qayta eksport qilinadi.

## Interface
- `CreateCategoryDto` — `name`, `sortOrder?`, `branchId?` [create-category.dto.ts:CreateCategoryDto]
- `UpdateCategoryDto` — `branchId` siz qisman [update-category.dto.ts:UpdateCategoryDto]
- `CreateProductDto` — `categoryId`, `name`, `description?`, `price`, `unit?: Unit`, `unitValue?` [create-product.dto.ts:CreateProductDto]
- `UpdateProductDto` — qisman + `isActive?` [update-product.dto.ts:UpdateProductDto]
- `ListProductsDto` — `branchId?`, `categoryId?`, `search?`, `includeInactive?`, `page` (1), `limit` (20, max 100) [list-products.dto.ts:ListProductsDto]
- `SetStopListDto` — `isAvailable: boolean` [set-stop-list.dto.ts:SetStopListDto]
- Barrel eksport (+ `BranchScopeQueryDto`) [index.ts]

## Invariants
- `price` va `unitValue` — `@IsNonNegativeDecimal` bilan tekshiriladigan matn (manfiy son o'tmaydi) [create-product.dto.ts:CreateProductDto.price, unitValue]
- Kategoriyani boshqa filialga ko'chirib bo'lmaydi (`UpdateCategoryDto` da `branchId` yo'q) [update-category.dto.ts:UpdateCategoryDto]
- `includeInactive` faqat `'true'`/`true` da rost [list-products.dto.ts:ListProductsDto.includeInactive]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/menu` (hozircha `.spec.ts` yo'q)
