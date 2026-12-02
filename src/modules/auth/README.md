# auth

## Overview
Autentifikatsiya moduli: email+parol (OWNER/MANAGER/SUPER_ADMIN) va ikki
bosqichli PIN login (WAITER/CASHIER/KITCHEN), refresh token rotatsiyasi,
logout va `GET /auth/me`. `HashService` va `JwtModule` boshqa modullarga
eksport qilinadi (platforma OWNER parolini hashlaydi, real-time handshake
tokenni tekshiradi).

## Interface
- `AuthModule` — eksport: `HashService`, `JwtModule` [auth.module.ts:AuthModule]
- `POST /auth/login` — `@Public()`, `@Throttle(LOGIN_THROTTLE)` (5/daq) [auth.controller.ts:AuthController.login]
- `GET /auth/branches/:branchId/staff` — `@Public()`, PIN loginning 1-bosqichi [auth.controller.ts:AuthController.getBranchStaff]
- `POST /auth/login-pin` — `@Public()`, `@Throttle(LOGIN_THROTTLE)` [auth.controller.ts:AuthController.loginWithPin]
- `POST /auth/refresh` — `@Public()` [auth.controller.ts:AuthController.refresh]
- `POST /auth/logout` — `@Public()` [auth.controller.ts:AuthController.logout]
- `GET /auth/me` — `@AllowExpired()` [auth.controller.ts:AuthController.me]
- `AuthService` — `login`, `getBranchStaff`, `loginWithPin`, `refresh`, `logout`, `me` [auth.service.ts:AuthService]
- `HashService` — `hashSecret`, `compareSecret`, `compareWithDummy` (bcrypt), `generateRefreshToken`, `hashRefreshToken` (sha256) [hash.service.ts:HashService]
- Kichik papkalar: [dto](./dto/README.md), [interfaces](./interfaces/README.md), [strategies](./strategies/README.md)

## Invariants
- Login xatolarida "email topilmadi" va "parol xato" bir xil xabar beradi; `password` bo'sh foydalanuvchi email login qila olmaydi [auth.service.ts:AuthService.login]
- PIN login ham xuddi shunday: `pinCode` bo'sh bo'lsa yoki mos kelmasa bir xil 401 [auth.service.ts:AuthService.loginWithPin]
- Login va PIN login javobi parol to'g'riligini, hisob holatini va hisob mavjudligini oshkor qilmaydi — na matn, na vaqt orqali:
  - nofaol hisob parol **solishtirilgandan keyin** rad etiladi va noto'g'ri parol bilan bir xil 401 xabarini oladi [auth.service.ts:AuthService.login, AuthService.loginWithPin]
  - foydalanuvchi topilmasa (yoki kerakli parol/PIN turi bo'lmasa) `compareWithDummy` xuddi shu narxdagi bcrypt'ni bajaradi [auth.service.ts:AuthService.login, hash.service.ts:HashService.compareWithDummy]
  - soxta hash `onModuleInit` da `BCRYPT_ROUNDS` bilan bir marta yasaladi [hash.service.ts:HashService.onModuleInit]
- Nofaol foydalanuvchiga token berilmaydi. Alohida "Hisobingiz faol emas." xabari faqat `refresh` da qoladi: u yerda token egasi allaqachon ma'lum [auth.service.ts:AuthService.assertActive, AuthService.refresh]
- Access token yuklamasi faqat `{ sub }` [auth.service.ts:AuthService.issueTokens]
- Bazada refresh tokenning faqat sha256 hashi saqlanadi; xom token faqat javobda qaytadi [auth.service.ts:AuthService.issueTokens]
- Refresh rotatsiyasi: bekor qilingan, muddati o'tgan yoki notanish token 401; ishlatilgan token darhol `revokedAt` bilan yopiladi [auth.service.ts:AuthService.refresh]
- Logout idempotent — `updateMany`, notanish token xato bermaydi [auth.service.ts:AuthService.logout]
- Ochiq xodimlar ro'yxati faqat `id`, `name`, `role` qaytaradi, faqat faol va PIN'li xodimlar [auth.service.ts:STAFF_SELECT, AuthService.getBranchStaff]
- Login/refresh javobidagi `user` da `password`/`pinCode` yo'q (7 maydon) [auth.service.ts:AuthService.toAuthUser]
- bcrypt raundi 12, refresh token 32 bayt tasodifiy hex [hash.service.ts:BCRYPT_ROUNDS, REFRESH_TOKEN_BYTES]

## Side Effects
- `refreshToken.create` har login/refresh'da; `refreshToken.update`/`updateMany` bilan `revokedAt` yoziladi (qator o'chirilmaydi) [auth.service.ts:AuthService.issueTokens, refresh, logout]
- `GET /auth/me` ikki parallel o'qish: `tenant` va `branch` [auth.service.ts:AuthService.me]
- Env: `JWT_SECRET`, `JWT_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_DAYS` [auth.module.ts:JwtModule.registerAsync, auth.service.ts:AuthService.issueTokens]

## Verification
- Run: `pnpm test -- src/modules/auth` (`auth.service.spec.ts`, `hash.service.spec.ts`)
