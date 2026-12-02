# guest/decorators

## Overview
Mehmonning anonim sessiya id'sini (`X-Guest-Session` sarlavhasi) o'qiydigan
parametr dekoratori.

## Interface
- `@GuestSession(options?: { required?: boolean })` — UUID v4 ni kichik harfda qaytaradi [guest-session.decorator.ts:GuestSession]

## Invariants
- Sukut bo'yicha `required: true`; `required: false` bo'lsa va sarlavha yo'q bo'lsa — `undefined` [guest-session.decorator.ts:GuestSession]
- Yuborilgan qiymat UUID v4 bo'lmasa — 400 [guest-session.decorator.ts:GuestSession]
- Sarlavha nomi `GUEST_SESSION_HEADER` (`x-guest-session`) [../guest.constants.ts:GUEST_SESSION_HEADER]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/guest` (hozircha `.spec.ts` yo'q)
