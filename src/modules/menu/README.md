# menu

## Overview
Filial menyusi: kategoriya, mahsulot (rasm bilan), stop-list va yig'ilgan
menyu (`GET /menu`). `MenuService` eksport qilinadi — QR oqimi menyuni
`buildForBranch` orqali oladi. `BranchScopeService` va `StorageService`
global bo'lgani uchun import qilinmaydi.

## Interface
- `MenuModule` — eksport: `MenuService` [menu.module.ts:MenuModule]
- `GET /categories` (har qanday rol); `POST /categories`, `PATCH/DELETE /categories/:id` — `@Roles(OWNER, MANAGER)` [category.controller.ts:CategoryController]
- `GET /products` (pagination), `GET /products/:id` (har qanday rol); `POST /products`, `PATCH/DELETE /products/:id` — `@Roles(OWNER, MANAGER)` [product.controller.ts:ProductController]
- `POST /products/:id/image` (multipart `file`), `DELETE /products/:id/image` — `@Roles(OWNER, MANAGER)` [product.controller.ts:ProductController.setImage, removeImage]
- `GET /stop-list` (har qanday rol); `PUT /stop-list/:productId` — `@Roles(OWNER, MANAGER, KITCHEN)` [stop-list.controller.ts:StopListController]
- `GET /menu` [menu.controller.ts:MenuController.getMenu]
- `CategoryService` — `list`, `create`, `update`, `remove` [category.service.ts:CategoryService]
- `ProductService` — `list`, `getOne`, `create`, `update`, `deactivate`, `setImage`, `removeImage` [product.service.ts:ProductService]
- `StopListService` — `list`, `set` [stop-list.service.ts:StopListService]
- `MenuService` — `getMenu(user, query)`, `buildForBranch(branchId)` [menu.service.ts:MenuService]
- Kichik papka: [dto](./dto/README.md)

## Invariants
- Ro'yxat va yaratishda filial `branchScope.resolve`, mavjud yozuv ustida `branchScope.assertAccess` (filial yozuvdan) [category.service.ts, product.service.ts, stop-list.service.ts, menu.service.ts]
- Mahsulotning filiali kategoriyasi orqali aniqlanadi (`category: { branchId }`) [product.service.ts:ProductService.list]
- Mahsulot boshqa filial kategoriyasiga ko'chirilmaydi — 400 [product.service.ts:ProductService.update]
- `DELETE /products/:id` hard delete emas, `isActive: false` [product.service.ts:ProductService.deactivate]
- Kategoriya nomi filial ichida takrorlanmaydi — 409 [category.service.ts:CategoryService.assertNameFree]
- Kategoriya o'chirish: faol mahsuloti bo'lsa 409; sotilgan (orderItem'i bor) mahsuloti bo'lsa 409; aks holda kategoriya va undagi yashirin sotilmagan taomlar o'chadi, javob `{ id, removedProducts }` [category.service.ts:CategoryService.remove]
- Rasm: fayl bo'lmasa 400, JPEG/PNG/WebP dan boshqasi 415, 5 MB dan katta 413; multer darajasida ham `fileSize` chegarasi [product.service.ts:ProductService.setImage, product.controller.ts:FileInterceptor limits]
- Stop-list filialga xos, `branchId_productId` bo'yicha upsert (takroriy bosish bitta yozuv) [stop-list.service.ts:StopListService.set]
- Yig'ilgan menyu faqat faol mahsulotlarni oladi; stop-listdagi taom o'chmaydi, `isAvailable: false` bilan qaytadi; 2 ta parallel so'rov (N+1 yo'q) [menu.service.ts:MenuService.buildForBranch]
- `GET /products` `{ items, meta: { page, limit, total, totalPages } }` qaytaradi [product.service.ts:ProductService.list]

## Side Effects
- Prisma: `category`, `product`, `stopList` yozuvlari [category.service.ts, product.service.ts, stop-list.service.ts]
- S3/MinIO: rasm `products/<id>/` prefiksi bilan yuklanadi; yangi URL bazaga yozilgach eski rasm o'chiriladi [product.service.ts:ProductService.setImage, removeImage]

## Verification
- Run: `pnpm test -- src/modules/menu` (hozircha `.spec.ts` yo'q)
