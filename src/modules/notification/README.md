# notification

## Overview
FCM push bildirishnomalari BullMQ navbati (`push`) orqali. Boshqa modullar
faqat `PushService` ni ko'radi: u ishni navbatga yozadi, `PushProcessor`
worker'i qurilmalarni tanlab `FirebaseService` orqali yuboradi va o'lik
tokenlarni o'chiradi. Qurilmalar `POST/DELETE /devices` bilan ro'yxatga
olinadi.

## Interface
- `NotificationModule` — `BullModule.registerQueue({ name: PUSH_QUEUE })`, eksport: `PushService` [notification.module.ts:NotificationModule]
- `POST /devices`, `DELETE /devices` (200) — `@Roles` yo'q, token bo'lgan har qanday xodim [device.controller.ts:DeviceController]
- `PushService` — `orderCreated`, `orderItemAdded`, `orderBillRequested` (`branchId`, `OrderPushPayload`) [push.service.ts:PushService]
- `PushProcessor` — `@Processor(PUSH_QUEUE)`, `process(job)` [push.processor.ts:PushProcessor]
- `DeviceService` — `register`, `unregister`, `findBranchTokens(branchId, roles)`, `deactivate(tokens)` [device.service.ts:DeviceService]
- `FirebaseService` — `isEnabled`, `send(tokens, message): Promise<string[]>`; tip `PushMessage` [firebase.service.ts:FirebaseService, PushMessage]
- Konstantalar: `PUSH_QUEUE`, `PUSH_JOB`, `PUSH_JOB_OPTIONS`, `FCM_BATCH_LIMIT`, `DEVICE_TOKEN_MAX_LENGTH`, `DEAD_TOKEN_ERROR_CODES`, `INVALID_ARGUMENT_CODE`, `INVALID_TOKEN_MESSAGE` [notification.constants.ts]
- Kichik papkalar: [dto](./dto/README.md), [interfaces](./interfaces/README.md)

## Invariants
- Qabul qiluvchilar: `orderCreated`/`orderItemAdded` — KITCHEN + WAITER; `orderBillRequested` — WAITER + CASHIER [push.service.ts:PushService]
- Navbatga yozish `await` qilinmaydi, xato faqat logga yoziladi — buyurtma Redis'siz ham qabul qilinadi [push.service.ts:PushService.enqueue]
- Qurilmalar faqat shu filialdagi, kerakli roldagi, faol xodim va faol qurilmadan tanlanadi [device.service.ts:DeviceService.findBranchTokens]
- Token qurilmaga tegishli: `register` `token` bo'yicha upsert qilib `userId` ni almashtiradi va `isActive: true` qiladi [device.service.ts:DeviceService.register]
- `unregister` idempotent (`updateMany`, faqat o'z `userId` si bo'yicha) [device.service.ts:DeviceService.unregister]
- Faqat `DEAD_TOKEN_ERROR_CODES`, yoki `invalid-argument` + "not a valid FCM registration token" matni qurilmani o'chiradi [firebase.service.ts:FirebaseService.isDeadToken]
- FCM'ga ko'pi bilan 500 tokenlik bo'laklarda yuboriladi [firebase.service.ts:FirebaseService.send, notification.constants.ts:FCM_BATCH_LIMIT]
- Firebase sozlanmagan bo'lsa ilova ko'tariladi, worker ishni jim o'tkazib yuboradi [firebase.service.ts:FirebaseService.onModuleInit, push.processor.ts:PushProcessor.process]
- Ish sozlamasi: 3 urinish, eksponensial kutish 2000 ms, `removeOnComplete: 100`, `removeOnFail: 500` [notification.constants.ts:PUSH_JOB_OPTIONS]

## Side Effects
- Redis (BullMQ): `push` navbatiga `order-event` ishlari yoziladi [push.service.ts:PushService.enqueue]
- Tarmoq: Firebase Cloud Messaging `sendEachForMulticast` [firebase.service.ts:FirebaseService.send]
- Prisma: `deviceToken.upsert`, `updateMany` (`isActive: false`) [device.service.ts:DeviceService]
- Env: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` [firebase.service.ts:FirebaseService.onModuleInit]

## Verification
- Run: `pnpm test -- src/modules/notification` (hozircha `.spec.ts` yo'q)
