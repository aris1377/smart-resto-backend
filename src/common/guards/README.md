# guards

## Overview
Ikki global HTTP guard: autentifikatsiya (`JwtAuthGuard`) va rol tekshiruvi
(`RolesGuard`). Ikkalasi `app.module.ts` da `APP_GUARD` sifatida
`ThrottlerGuard` -> `JwtAuthGuard` -> `RolesGuard` -> `SubscriptionGuard`
tartibida ulangan [../../app.module.ts:APP_GUARD]. Natijada har bir endpoint
sukut boʻyicha yopiq.

## Interface
- `JwtAuthGuard` — Passport `AuthGuard('jwt')` ning kengaytmasi; `canActivate`, `handleRequest` [jwt-auth.guard.ts:JwtAuthGuard]
- `RolesGuard` — `CanActivate`; `canActivate(context): boolean` [roles.guard.ts:RolesGuard]

## Invariants
- `@Public()` (`IS_PUBLIC_KEY`) handler yoki klassda boʻlsa, JWT tekshirilmaydi va `req.user` toʻldirilmaydi [jwt-auth.guard.ts:JwtAuthGuard.canActivate]
- Token yaroqsiz yoki foydalanuvchi yoʻq boʻlsa: strategiya bergan `Error` qayta tashlanadi, aks holda `UnauthorizedException('Invalid token.')` (401) [jwt-auth.guard.ts:JwtAuthGuard.handleRequest]
- `@Roles()` yoʻq yoki boʻsh boʻlsa — tokeni bor har qanday foydalanuvchi oʻtadi [roles.guard.ts:RolesGuard.canActivate]
- `@Roles()` bor, lekin `req.user.role` yoʻq boʻlsa yoki rol roʻyxatda boʻlmasa — `ForbiddenException` (403) [roles.guard.ts:RolesGuard.canActivate]
- Ikkala guard metadatani `getAllAndOverride` bilan oʻqiydi: handler darajasidagi qiymat klass darajasidagini bosib ketadi [jwt-auth.guard.ts:JwtAuthGuard.canActivate] [roles.guard.ts:RolesGuard.canActivate]
- `RolesGuard` `req.user` ga muhtoj, shuning uchun `JwtAuthGuard` dan keyin turishi shart [../../app.module.ts:APP_GUARD]

## Side Effects
- `JwtAuthGuard` Passport `jwt` strategiyasini ishga tushiradi; u foydalanuvchini bazadan oʻqib `req.user` ga yozadi (strategiya `modules/auth/strategies/jwt.strategy.ts` da) [jwt-auth.guard.ts:JwtAuthGuard]
- `RolesGuard`: None

## Verification
- Run: `pnpm test`
