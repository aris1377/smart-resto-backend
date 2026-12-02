# guest/dto

## Overview
QR mehmon buyurtmasining kirish DTO'lari.

## Interface
- `OrderItemInputDto` — `productId`, `quantity`, `notes?` [order-item-input.dto.ts:OrderItemInputDto]
- `AddOrderItemsDto` — `items: OrderItemInputDto[]` [add-order-items.dto.ts:AddOrderItemsDto]
- `CreateGuestOrderDto` — `AddOrderItemsDto` + `tableToken` (UUID v4) [create-guest-order.dto.ts:CreateGuestOrderDto]
- Barrel eksport [index.ts]

## Invariants
- `OrderItemInputDto` da `price` maydoni ataylab yo'q — narx bazadan olinadi; yuborilsa global `forbidNonWhitelisted` 400 beradi [order-item-input.dto.ts:OrderItemInputDto]
- `quantity` butun son, 1..`MAX_ITEM_QUANTITY` (50) [order-item-input.dto.ts:OrderItemInputDto.quantity, ../guest.constants.ts:MAX_ITEM_QUANTITY]
- `items` 1..`MAX_ITEMS_PER_REQUEST` (30) ta [add-order-items.dto.ts:AddOrderItemsDto.items, ../guest.constants.ts:MAX_ITEMS_PER_REQUEST]
- `notes` ko'pi bilan 200 belgi [order-item-input.dto.ts:OrderItemInputDto.notes]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/guest` (hozircha `.spec.ts` yo'q)
