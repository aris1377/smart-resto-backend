# auth/dto

## Overview
`AuthController` endpointlarining kirish DTO'lari. Global `ValidationPipe`
(`whitelist`, `forbidNonWhitelisted`) shu klasslar bo'yicha so'rov tanasini
tekshiradi.

## Interface
- `LoginDto` — `email`, `password` [login.dto.ts:LoginDto]
- `LoginPinDto` — `userId`, `pinCode` [login-pin.dto.ts:LoginPinDto]
- `RefreshTokenDto` — `refreshToken` (refresh va logout uchun) [refresh-token.dto.ts:RefreshTokenDto]
- Barrel eksport [index.ts]

## Invariants
- Email kirishda `trim().toLowerCase()` qilinadi — bazadagi kichik harfli email bilan solishtiriladi [login.dto.ts:LoginDto.email @Transform]
- Parol 6-72 belgi (`@MaxLength(72)` — bcrypt chegarasi) [login.dto.ts:LoginDto.password]
- PIN 4-8 belgi, `userId` butun son >= 1 (PIN login ikki bosqichli: xodim avval tanlanadi) [login-pin.dto.ts:LoginPinDto]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/auth` (hozircha `.spec.ts` yo'q)
