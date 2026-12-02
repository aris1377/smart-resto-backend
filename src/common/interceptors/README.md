# interceptors

## Overview
Global javob interceptori. Muvaffaqiyatli har bir HTTP javobni bir xil
konvertga oʻraydi. `app.module.ts` da `APP_INTERCEPTOR` sifatida ulanadi
[../../app.module.ts:APP_INTERCEPTOR].

## Interface
- `TransformInterceptor<T>` — `NestInterceptor`; `intercept(context, next)` [transform.interceptor.ts:TransformInterceptor]
- `ApiResponse<T>` — `{ success, statusCode, message, data, timestamp }` [transform.interceptor.ts:ApiResponse]

## Invariants
- `@BypassTransform()` (`BYPASS_TRANSFORM_KEY`) boʻlsa, javob oʻzgarishsiz qaytadi (masalan fayl/`StreamableFile`) [transform.interceptor.ts:TransformInterceptor.intercept]
- Controller `message` yoki `data` kaliti bor obyekt qaytarsa, u `{ message, data }` deb tushuniladi: `message` sukut boʻyicha `'Success'`, `data` boʻlmasa butun obyekt `data` ga tushadi [transform.interceptor.ts:isWrapped] [transform.interceptor.ts:TransformInterceptor.intercept]
- Natija: shu kalitlardan birini tasodifan oʻz ichiga olgan oddiy domen obyekti ham shunday talqin qilinadi — qaytariladigan maʼlumotni nomlashda hisobga oling [transform.interceptor.ts:isWrapped]
- `statusCode` handler ishlashidan **oldin** `response.statusCode` dan olinadi [transform.interceptor.ts:TransformInterceptor.intercept]

## Side Effects
- None

## Verification
- Run: `pnpm test`
