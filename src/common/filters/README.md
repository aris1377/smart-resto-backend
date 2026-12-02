# filters

## Overview
Global xatolik filtri. Har qanday tashlangan xatoni bir xil JSON shaklga
keltiradi va logga yozadi. `app.module.ts` da `APP_FILTER` sifatida ulanadi
[../../app.module.ts:APP_FILTER].

## Interface
- `AllExceptionsFilter` — `@Catch()` (hamma xato turi), `catch(exception, host)` [all-exceptions.filter.ts:AllExceptionsFilter]

## Invariants
- Javob shakli: `{ success: false, statusCode, path, message, timestamp }`, `path` — `request.url`, `timestamp` — ISO matn [all-exceptions.filter.ts:AllExceptionsFilter.catch]
- `HttpException` boʻlsa status va `message` undan olinadi (`getResponse()` matn boʻlsa oʻzi, obyekt boʻlsa `message` maydoni yoki butun obyekt) [all-exceptions.filter.ts:AllExceptionsFilter.catch]
- `HttpException` boʻlmagan xato har doim `500` va `'Internal server error'` beradi — ichki xato matni mijozga chiqmaydi [all-exceptions.filter.ts:AllExceptionsFilter.catch]
- Filtr `@Catch()` bilan hamma xatoni ushlaydi, shuning uchun controller/servislarda qoʻlda try/catch bilan javob yasalmaydi, oddiy `HttpException` tashlanadi [all-exceptions.filter.ts:AllExceptionsFilter]

## Side Effects
- Har bir xato `Logger.error` bilan logga yoziladi: status, URL va xato matni (kutilmagan xatoniki ham toʻliq) hamda stack [all-exceptions.filter.ts:AllExceptionsFilter.catch]
- Express `response.status(...).json(...)` orqali HTTP javob yuboradi [all-exceptions.filter.ts:AllExceptionsFilter.catch]

## Verification
- Run: `pnpm test`
