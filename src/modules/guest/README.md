# guest

## Overview
A qatlam — QR orqali kelgan anonim mehmon (`/api/v1/public/*`). Mehmon
menyuni ko'radi, buyurtma beradi, taom qo'shadi va hisob so'raydi. Barcha
endpointlar `@Public()`; egalik `X-Guest-Session` (brauzer UUID'si) bilan
isbotlanadi. Menyu `MenuModule`, stol statusi `BranchModule`, obuna
`PlatformModule`, hodisalar `RealtimeModule` va `NotificationModule` orqali.

## Interface
- `GuestModule` — import: `MenuModule`, `BranchModule`, `PlatformModule`, `RealtimeModule`, `NotificationModule` [guest.module.ts:GuestModule]
- `GET /public/qr/:token` — token `ParseUUIDPipe` v4, `X-Guest-Session` ixtiyoriy, `GUEST_READ_THROTTLE` [guest-menu.controller.ts:GuestMenuController.getMenu]
- `POST /public/orders` — `GUEST_WRITE_THROTTLE` [guest-order.controller.ts:GuestOrderController.create]
- `GET /public/orders/:id` — `GUEST_READ_THROTTLE` [guest-order.controller.ts:GuestOrderController.getOne]
- `POST /public/orders/:id/items` — `GUEST_WRITE_THROTTLE` [guest-order.controller.ts:GuestOrderController.addItems]
- `POST /public/orders/:id/request-bill` — 200, `GUEST_WRITE_THROTTLE` [guest-order.controller.ts:GuestOrderController.requestBill]
- `GuestMenuService.getByToken(token, guestSessionId?)` [guest-menu.service.ts:GuestMenuService]
- `GuestOrderService` — `create`, `addItems`, `getOne`, `requestBill` [guest-order.service.ts:GuestOrderService]
- `GuestTableService` — `findByToken(token)`, `assertAcceptsOrders(tenantId)`; tip `TableContext` [guest-table.service.ts:GuestTableService, TableContext]
- Konstantalar: `GUEST_SESSION_HEADER`, `ORDER_STATUS`, `OPEN_ORDER_STATUSES`, `ORDER_SOURCE_QR`, `ORDER_ITEM_STATUS_PENDING`, `MAX_ITEMS_PER_REQUEST`, `MAX_ITEM_QUANTITY`, `GUEST_READ_THROTTLE` (60/daq), `GUEST_WRITE_THROTTLE` (20/daq) [guest.constants.ts]
- Kichik papkalar: [decorators](./decorators/README.md), [dto](./dto/README.md)

## Invariants
- Narx har doim bazadan olinadi; taom shu filial menyusida va faol bo'lishi shart (aks holda 400), stop-listdagi taom — 409 va nomi aytiladi [guest-order.service.ts:GuestOrderService.priceItems]
- Bir stolda bitta ochiq buyurtma: tranzaksiya ichida stol qatori `SELECT ... FOR UPDATE` bilan qulflanadi, keyin ochiq buyurtma tekshiriladi [guest-order.service.ts:GuestOrderService.lockTable, create]
- Ochiq buyurtma shu mehmonniki bo'lsa taomlar unga qo'shiladi (`created: false`), boshqa mehmonniki bo'lsa — 409 [guest-order.service.ts:GuestOrderService.create]
- Buyurtmani faqat uni ochgan `guestSessionId` ko'radi; begona buyurtma — 404 [guest-order.service.ts:GuestOrderService.getOne, findOwnedOrFail]
- Yopilgan buyurtmaga taom qo'shilmaydi va hisob so'ralmaydi — 409; qulf olingandan keyin status qayta tekshiriladi [guest-order.service.ts:GuestOrderService.assertOpen, addItems]
- Stol `BILL_REQUESTED` holatida bo'lsa qo'shimcha taom — 409 [guest-order.service.ts:GuestOrderService.appendLines]
- `request-bill` idempotent va obunani tekshirmaydi [guest-order.service.ts:GuestOrderService.requestBill]
- Menyu va buyurtma yaratish/qo'shishda obuna tekshiriladi; `assertActive` ning har qanday `HttpException` i mehmonga umumiy 503 bo'lib chiqadi [guest-table.service.ts:GuestTableService.assertAcceptsOrders]
- Noto'g'ri QR token — 404 [guest-table.service.ts:GuestTableService.findByToken]
- Javobda ichki maydonlar (`guestSessionId`, `branchId`) yo'q [guest-order.service.ts:GuestOrderService.toResponse]
- Summa `Prisma.Decimal` bilan hisoblanadi [guest-order.service.ts:GuestOrderService.sum]

## Side Effects
- `order.create` (`source: 'qr_customer'`, `status: 'new'`), `orderItem.createMany`, `order.update` (`totalAmount` increment) — `$transaction` ichida [guest-order.service.ts:GuestOrderService.create, appendLines]
- Stol statusi tranzaksiya ichida `TableStatusService.applyOrderEvent(..., tx)` orqali: yangi buyurtma -> `OCCUPIED`, hisob -> `BILL_REQUESTED` [guest-order.service.ts:GuestOrderService.create, requestBill]
- Tranzaksiyadan keyin `RealtimeService` (`orderCreated` / `orderItemAdded` / `orderBillRequested`) va `PushService` (xuddi shu uchta) chaqiriladi, `await` qilinmaydi [guest-order.service.ts:GuestOrderService.create, addItems, requestBill]

## Verification
- Run: `pnpm test -- src/modules/guest` (hozircha `.spec.ts` yo'q)
