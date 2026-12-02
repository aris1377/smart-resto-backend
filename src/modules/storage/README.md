# storage

## Overview
`@Global()` S3-mos obyekt xotira (lokalda MinIO). Faqat "faylni qo'y /
o'chir" ni biladi; fayl qaysi yozuvga tegishli ekanini chaqiruvchi modul hal
qiladi (hozir `menu/ProductService`).

## Interface
- `StorageModule` — `@Global()`, eksport: `StorageService` [storage.module.ts:StorageModule]
- `StorageService` — `onModuleInit`, `isAllowedType(mime)`, `uploadImage(file, prefix): Promise<string>`, `deleteByUrl(url)` [storage.service.ts:StorageService]
- `MAX_IMAGE_BYTES` (5 MB), `ALLOWED_IMAGE_MIME` (`image/jpeg`, `image/png`, `image/webp`) [storage.service.ts:MAX_IMAGE_BYTES, ALLOWED_IMAGE_MIME]

## Invariants
- Obyekt kaliti serverda yasaladi: `<prefix>/<randomUUID>.<ext>`; mijozning fayl nomi ishlatilmaydi [storage.service.ts:StorageService.uploadImage]
- Qaytgan URL: `<S3_PUBLIC_URL>/<bucket>/<key>` [storage.service.ts:StorageService.uploadImage]
- `deleteByUrl` faqat o'z bucket prefiksiga mos URL'ni o'chiradi; begona yoki bo'sh URL — hech narsa qilmaydi; xato faqat logga [storage.service.ts:StorageService.deleteByUrl, extractKey]
- `forcePathStyle: true` (MinIO uchun) [storage.service.ts:StorageService constructor]

## Side Effects
- Ishga tushishda: bucket yo'q bo'lsa yaratiladi va ochiq o'qish (`s3:GetObject`) siyosati qo'yiladi; muvaffaqiyatsizlik ilovani to'xtatmaydi [storage.service.ts:StorageService.onModuleInit, makeBucketPublic]
- Tarmoq: S3 `PutObject`, `DeleteObject`, `HeadBucket`, `CreateBucket`, `PutBucketPolicy` [storage.service.ts:StorageService]
- Env: `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET`, `S3_PUBLIC_URL` [storage.service.ts:StorageService constructor]

## Verification
- Run: `pnpm test -- src/modules/storage` (hozircha `.spec.ts` yo'q)
