# auth/interfaces

## Overview
Faqat auth (va real-time handshake) ishlatadigan tiplar: token juftligi,
JWT yuklamasi va `GET /auth/me` javobi.

## Interface
- `AuthTokens` — `{ accessToken, refreshToken, user: AuthUser }` [auth-tokens.interface.ts:AuthTokens]
- `JwtPayload` — `{ sub: number }` [jwt-payload.interface.ts:JwtPayload]
- `MeResponse` — `AuthUser` + `tenant` (yoki `null`) + `branch` (yoki `null`) [me-response.interface.ts:MeResponse]
- Barrel `export type` [index.ts]

## Invariants
- `JwtPayload` da faqat `sub` bor: rol va filial tokenga yozilmaydi, har so'rovda bazadan o'qiladi [jwt-payload.interface.ts:JwtPayload]
- `MeResponse.tenant` SUPER_ADMIN uchun `null`, `MeResponse.branch` OWNER va SUPER_ADMIN uchun `null` [me-response.interface.ts:MeResponse]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/auth` (hozircha `.spec.ts` yo'q)
