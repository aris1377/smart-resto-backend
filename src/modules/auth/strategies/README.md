# auth/strategies

## Overview
Passport JWT strategiyasi: `Authorization: Bearer` sarlavhasidagi access
tokenni tekshiradi va `req.user` (`AuthUser`) ni bazadan quradi.

## Interface
- `JwtStrategy` (`'jwt'`) — `validate(payload: JwtPayload): Promise<AuthUser>` [jwt.strategy.ts:JwtStrategy.validate]

## Invariants
- Token faqat Bearer sarlavhadan olinadi, muddati o'tgani rad etiladi (`ignoreExpiration: false`), kalit `JWT_SECRET` [jwt.strategy.ts:JwtStrategy constructor]
- Foydalanuvchi topilmasa yoki `isActive: false` bo'lsa — 401 [jwt.strategy.ts:JwtStrategy.validate]
- `password`/`pinCode` `select` ga kiritilmaydi; `isActive` tekshirilgach `AuthUser` dan olib tashlanadi [jwt.strategy.ts:JwtStrategy.validate]

## Side Effects
- Har bir himoyalangan so'rovda `prisma.user.findUnique` (bitta o'qish) [jwt.strategy.ts:JwtStrategy.validate]

## Verification
- Run: `pnpm test -- src/modules/auth` (hozircha `.spec.ts` yo'q)
