# prisma

## Overview
NestJS va Prisma ORM o'rtasidagi yupqa qatlam. `PrismaService` `PrismaClient` ni
kengaytiradi va ilovaning hayot sikliga bog'lanadi: modul ishga tushganda
PostgreSQL bazasiga ulanadi, to'xtaganda ulanishni uzadi. `PrismaModule`
`@Global()` bo'lgani uchun boshqa biznes-modullar uni import qilmasdan,
konstruktorda `PrismaService` ni in'ektsiya qilib ishlatadi.

Ma'lumotlar sxemasi bu papkada emas — u repozitoriya ildizidagi
`prisma/schema.prisma` faylida turadi (migrationlar `prisma/migrations/` da).

## Interface
- `PrismaModule` — `@Global()` modul, `PrismaService` ni provayder sifatida ro'yxatdan o'tkazadi va eksport qiladi [prisma.module.ts:PrismaModule]
- `PrismaService` — `@Injectable()`, `PrismaClient` dan meros oladi; barcha Prisma model delegatlari (`this.prisma.<model>`), `$transaction`, `$queryRaw` va h.k. shu orqali ochiq [prisma.service.ts:PrismaService]
- `PrismaService.onModuleInit()` — `OnModuleInit` hook'i, `$connect()` ni chaqiradi [prisma.service.ts:onModuleInit]
- `PrismaService.onModuleDestroy()` — `OnModuleDestroy` hook'i, `$disconnect()` ni chaqiradi [prisma.service.ts:onModuleDestroy]
- Ildiz modulda ulanadi: `app.module.ts` `imports` ro'yxatida `PrismaModule` [../app.module.ts:PrismaModule]

## Invariants
- `PrismaModule` global (`@Global()`) va `PrismaService` ni eksport qiladi — boshqa modullar uni `imports` ga qo'shishi shart emas, faqat `PrismaService` ni in'ektsiya qiladi [prisma.module.ts:@Global] [prisma.module.ts:exports]
- Ilova bo'ylab bitta `PrismaService` (bitta `PrismaClient` ulanish puli) ishlatiladi — u faqat shu modulda `providers` ga yozilgan; boshqa joyda `new PrismaClient()` yaratmang [prisma.module.ts:providers]
- `onModuleInit` dagi ulanish xatosi logga yoziladi va **qayta tashlanadi** — baza ulanmasa ilova ko'tarilmaydi: xato `app.listen()` orqali `bootstrap().catch` ga yetadi, u `process.exit(1)` qiladi va PM2 ilovani qayta ishga tushiradi [prisma.service.ts:onModuleInit] [../main.ts:bootstrap]

## Side Effects
- Ilova ishga tushganda PostgreSQL bilan tarmoq ulanishi ochiladi (`this.$connect()`); ulanish manzili `PrismaClient` tomonidan `prisma/schema.prisma` dagi datasource (`DATABASE_URL`) dan olinadi [prisma.service.ts:onModuleInit]
- Ilova to'xtaganda ulanish yopiladi (`this.$disconnect()`) [prisma.service.ts:onModuleDestroy]
- `Logger('PrismaService')` orqali ulanish/uzilish holati logga yoziladi [prisma.service.ts:logger]

## Verification
- Run: `pnpm test`
