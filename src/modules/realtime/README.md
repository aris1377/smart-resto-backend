# realtime

## Overview
Socket.IO transport qatlami. `RealtimeGateway` ulanishda handshake'ni
tekshirib, ulanishni filial va rolga mos xonalarga qo'shadi;
`RealtimeService` boshqa modullar uchun hodisa yuborish nuqtasi.
`RedisIoAdapter` xonalarni instansiyalar orasida Redis orqali ulashadi
(`main.ts` da ulanadi). HTTP endpoint yo'q.

## Interface
- `RealtimeModule` — import: `AuthModule` (`JwtService`), eksport: `RealtimeService` [realtime.module.ts:RealtimeModule]
- `RealtimeGateway` — `@WebSocketGateway()`, `handleConnection`, `handleDisconnect`, `server` [realtime.gateway.ts:RealtimeGateway]
- `RealtimeService` — `orderCreated`, `orderItemAdded`, `orderBillRequested` (`branchId`, `OrderEventPayload`, `guestSessionId?`) [realtime.service.ts:RealtimeService]
- `OrderEventPayload` — `{ id, status, table: { number } }` [realtime.service.ts:OrderEventPayload]
- `RedisIoAdapter` — `connect()`, `createIOServer()` [redis-io.adapter.ts:RedisIoAdapter]
- `ROOM` — `dashboard`, `kitchen`, `waiters` (`branch:{id}:*`), `user:{id}`, `guest:{sessionId}` [realtime.constants.ts:ROOM]
- `REALTIME_EVENT` — `order.created`, `order.item.added`, `order.bill.requested`, `connection.error` [realtime.constants.ts:REALTIME_EVENT]
- `HANDSHAKE` — `auth.token`, `auth.branchId`, `auth.guestSession` [realtime.constants.ts:HANDSHAKE]

## Invariants
- Mehmon `guestSession` (UUID v4) bilan tokensiz ulanadi va faqat `guest:{sessionId}` xonasiga kiradi; noto'g'ri UUID rad etiladi [realtime.gateway.ts:RealtimeGateway.resolveRooms]
- Xodim tokeni `jwtService.verifyAsync` bilan tekshiriladi, foydalanuvchi bazadan o'qiladi; nofaol yoki yo'q — rad [realtime.gateway.ts:RealtimeGateway.authenticate]
- Filial `BranchScopeService.resolve(user, branchId)` orqali — HTTP'dagi qoida bilan bir xil [realtime.gateway.ts:RealtimeGateway.resolveRooms]
- Rol -> xona: KITCHEN -> `kitchen`; WAITER -> `waiters` + `user:{id}`; OWNER/MANAGER/CASHIER -> `dashboard`; boshqa rol — 403 [realtime.gateway.ts:RealtimeGateway.roomsForRole]
- Rad etilganda `connection.error` yuboriladi va ulanish uziladi; faqat 401/403 xabari mijozga chiqadi [realtime.gateway.ts:RealtimeGateway.handleConnection]
- `order.bill.requested` oshxonaga bormaydi (`waiters`, `dashboard`, mehmon) [realtime.service.ts:RealtimeService.orderBillRequested]
- `branchId` faqat xona tanlash uchun, yuklamaga qo'shilmaydi; yuborish `await` qilinmaydi [realtime.service.ts:RealtimeService.emit]
- Socket.IO CORS `CORS_ORIGINS` dan olinadi (bo'lmasa `true`), `credentials: true` [redis-io.adapter.ts:RedisIoAdapter.connect, createIOServer]

## Side Effects
- Redis: ikki ulanish (pub/sub), ishga tushishda `ping`; Redis ishlamasa `connect()` yiqiladi [redis-io.adapter.ts:RedisIoAdapter.connect]
- Prisma: handshake'da `user.findUnique` [realtime.gateway.ts:RealtimeGateway.authenticate]
- Env: `REDIS_HOST`, `REDIS_PORT`, `CORS_ORIGINS`, `JWT_SECRET` (`AuthModule` orqali) [redis-io.adapter.ts:RedisIoAdapter.connect]

## Verification
- Run: `pnpm test -- src/modules/realtime` (hozircha `.spec.ts` yo'q)
