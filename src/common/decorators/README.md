# decorators

## Overview
Hamma modul ishlatadigan NestJS dekoratorlari. Ularning koʻpi faqat metadata
qoʻyadi (`SetMetadata`); shu metadatani global guard va interceptorlar
(`../guards`, `../interceptors`, `modules/platform/guards`) `Reflector` orqali
oʻqiydi. Bittasi parametr dekoratori, bittasi `class-validator` qoidasi.

## Interface
- `Public()` va `IS_PUBLIC_KEY = 'isPublic'` — endpointni JWT tekshiruvisiz ochadi [public.decorator.ts:Public] [public.decorator.ts:IS_PUBLIC_KEY]
- `Roles(...roles: Role[])` va `ROLES_KEY = 'roles'` — ruxsat etilgan Prisma `Role` lar roʻyxati [roles.decorator.ts:Roles] [roles.decorator.ts:ROLES_KEY]
- `AllowExpired()` va `ALLOW_EXPIRED_KEY = 'allowExpired'` — obunasi tugagan restoran ham chaqira oladigan endpoint [allow-expired.decorator.ts:AllowExpired] [allow-expired.decorator.ts:ALLOW_EXPIRED_KEY]
- `BypassTransform()` va `BYPASS_TRANSFORM_KEY = 'bypassTransform'` — javobni `TransformInterceptor` oʻramasdan qaytaradi [bypass-transform.decorator.ts:BypassTransform] [bypass-transform.decorator.ts:BYPASS_TRANSFORM_KEY]
- `CurrentUser(field?: keyof AuthUser)` — parametr dekoratori: `request.user` ni yoki uning bitta maydonini qaytaradi [current-user.decorator.ts:CurrentUser]
- `IsNonNegativeDecimal(message: string): PropertyDecorator` — pul/miqdor maydoni uchun `Matches(/^\d+(\.\d{1,2})?$/)` [is-non-negative-decimal.decorator.ts:IsNonNegativeDecimal] [is-non-negative-decimal.decorator.ts:NON_NEGATIVE_DECIMAL]

## Invariants
- Metadata kalitlarining matni (`'isPublic'`, `'roles'`, `'allowExpired'`, `'bypassTransform'`) guard/interceptorlar bilan umumiy shartnoma: ular eksport qilingan konstantani import qiladi, shuning uchun kalitni faqat konstanta orqali ishlating [public.decorator.ts:IS_PUBLIC_KEY] [roles.decorator.ts:ROLES_KEY] [allow-expired.decorator.ts:ALLOW_EXPIRED_KEY] [bypass-transform.decorator.ts:BYPASS_TRANSFORM_KEY]
- `IsNonNegativeDecimal` manfiy son, 2 dan ortiq kasr va boʻsh matnni rad etadi, `"0"` ni qabul qiladi; pul maydonlarida `@IsDecimal()` oʻrniga shu ishlatiladi, chunki u `"-5"` ni oʻtkazib yuborardi [is-non-negative-decimal.decorator.ts:NON_NEGATIVE_DECIMAL]
- `IsNonNegativeDecimal` qiymatni oʻzgartirmaydi: u matn boʻlib qoladi, `Decimal` ga aylantirish servisning ishi [is-non-negative-decimal.decorator.ts:IsNonNegativeDecimal]
- `CurrentUser` faqat HTTP kontekstida ishlaydi (`ctx.switchToHttp()`); `@Public()` endpointda `request.user` yoʻq, natija `undefined` boʻladi [current-user.decorator.ts:CurrentUser]

## Side Effects
- None

## Verification
- Run: `pnpm test`
