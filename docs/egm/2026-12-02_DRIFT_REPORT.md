# EGM Drift Report — `src/` (2026-12-02)

**Qamrov:** `egm-bootstrap` yaratgan 31 ta `README.md`. Ular 4 ta mustaqil
tekshiruvchi tomonidan kod bilan solishtirildi. Tekshiruvchilar hujjatni
yozgan kontekstni ko'rmagan.

**Qanday tekshirildi:**

- Har bir hujjatdagi da'vo o'z papkasidagi kodning hozirgi holati bilan
  solishtirildi.
- `category.service.ts` git'da commit qilinmagan, u ham diskdagi holati
  bo'yicha o'qildi.
- Eng muhim topilmalarni asosiy sessiya kodni o'qib qayta tasdiqladi.
- 1-guruh tekshiruvchisi `app.module.ts` uchun noto'g'ri qator raqamlarini
  bergan edi. Ular bu yerda to'g'rilandi.

**Belgilar:**

- **[KOD]** — hujjat to'g'ri, lekin kodda ehtimoliy xato bor.
- **[HUJJAT]** — README noto'g'ri yoki noaniq.
- **[QAMROV]** — kodda bor narsa README'da tilga olinmagan.
- **[NOANIQ]** — tekshiruvchi drift ekaniga ishonmagan.
- **[TUZATILDI]** — shu sessiyada README'da tuzatilgan.

Kodga hech qanday o'zgartirish kiritilmagan.

## Avval ko'rib chiqish kerak (kod xatolari bo'lishi mumkin)

1. **`requestBill` poygasi**
   (`src/modules/guest/guest-order.service.ts:204-217`). Order holati
   tranzaksiyadan oldin bir marta tekshiriladi, qulfdan keyin qayta
   tekshirilmaydi. Agar xodim orderni shu oraliqda yopsa, stol baribir
   `BILL_REQUESTED` bo'lib qoladi.
2. **`request-bill` takror bosilsa hodisalar qayta yuboriladi**
   (`guest-order.service.ts:220-221`). Bazaga yozish takrorlanmaydi, lekin
   ofitsiant va kassirga push hamda WebSocket hodisasi har bosishda qayta
   ketadi.
3. **Kategoriyani o'chirish tranzaksiyasiz**
   (`src/modules/menu/category.service.ts:74-106`). Tekshiruv bilan
   `category.delete` orasida taom qo'shilsa yoki sotilsa, u cascade bilan
   birga o'chib ketadi.
4. **Kategoriya va filial nomlari faqat kodda tekshiriladi**:
   `category.service.ts:125-133` va `branch.service.ts:175-184`. Sxemada
   `@@unique` yo'q, shuning uchun ikkita parallel so'rov ikkalasi ham
   o'tishi mumkin. Zal va stolda bu cheklovni baza ushlab turadi.
5. **Login nofaol hisobni oshkor qiladi** (`auth.service.ts:53, 95`).
   `assertActive` parol tekshiruvidan keyin chaqiriladi. Natijada to'g'ri
   parol bilan "Hisobingiz faol emas", noto'g'ri parol bilan umumiy 401
   qaytadi. Ya'ni javobdan parol to'g'ri ekanini bilish mumkin. Bu ataylab
   qilinganmi, noma'lum.
6. **`firebase.service.ts:56` dagi `replace(/\n/g, '\n')` hech narsa
   qilmaydi.** Ehtimol `/\\n/g` nazarda tutilgan.
7. **`prisma.service.ts:21-23`**: baza ulanish xatosi faqat logga
   yoziladi, ilova to'xtamasdan ko'tariladi.
8. **`.env.example` → `.env` nusxasi.** Unda bo'sh qiymatlar bor
   (`PORT=`, `REDIS_HOST=`, ...). Tekshiruvchining fikricha, ular `''` bo'lib
   o'qiladi va Joi default'ni qo'llamay, xato beradi. **Ishga tushirib
   tekshirilmagan.**
9. **`QR_BASE_URL` default qiymati** backend manzili
   (`env.validation.ts:41-43`). `.env.example:15-20` esa frontend manzilini
   talab qiladi.
10. **Eskirgan izohlar.**
    - `category.service.ts:64-69`: "faqat bo'sh bo'lsa" deydi, lekin hozir
      uch bosqichli qoida ishlaydi.
    - `common/dto/branch-scope-query.dto.ts:6`: xodimda `branchId`
      "e'tiborsiz qoldiriladi" deydi, aslida 403 qaytadi.
    - `platform/dto/list-tenants.dto.ts:35`: "oxirgi obuna holati" deydi,
      aslida `some`/`none` bo'yicha filtrlaydi.
11. **`?status=` filtri tarix bo'yicha ishlaydi**
    (`platform.service.ts:535-549`). `SUSPENDED` — tarixda bitta bo'lsa ham
    yetadi. `EXPIRED` — hech qachon obuna olmaganlarni ham qamraydi. Bu
    `?planId=` dagi "joriy obuna bo'yicha" qoidasiga zid.

---

## src/README.md

- **[TUZATILDI]** So'rov zanjirida `ValidationPipe` guardlardan oldin
  chizilgan edi. NestJS'da tartib boshqacha: guardlar → interceptorlar →
  pipe'lar. `main.ts:24-30` va `app.module.ts:76-79` ga qarang.
- **[TUZATILDI]** "9 ta ilova moduli" yozilgan edi, aslida 10 ta
  (`app.module.ts:59-68`).
- **[TUZATILDI]** S3 haqida: bucket faqat `HeadBucket` xato berganda
  yaratiladi. Mavjud bucket'ning siyosatiga tegilmaydi. Yaratish xatosi
  ilovani to'xtatmaydi (`storage.service.ts:53-72`).
- **[TUZATILDI]** FCM "o'chiq rejim" iqtibosi `send` ga ishora qilardi.
  Aslida qaror `onModuleInit` da qabul qilinadi.

## src/common/README.md

No drift detected

## src/common/decorators/README.md

No drift detected

## src/common/dto/README.md

- **[KOD]** README'da xodim begona `branchId` yuborsa 403 deyilgan. Bu
  servisga mos. DTO izohi esa buning teskarisini aytadi:
  "e'tiborsiz qoldiriladi" (`branch-scope-query.dto.ts:6`).
- **[HUJJAT]** "Tokendagi filial" iborasi noto'g'ri. `JwtPayload` da faqat
  `sub` bor, `branchId` har so'rovda bazadan o'qiladi
  (`auth/strategies/jwt.strategy.ts:22-35`).
- **[QAMROV]** Bu DTO boshqa DTO'larning asos klassi sifatida ham
  ishlatiladi, masalan `ListTablesDto extends BranchScopeQueryDto`
  (`branch/dto/list-tables.dto.ts:6`). README'da bu aytilmagan.

## src/common/filters/README.md

- **[HUJJAT]** To'liq xato matni faqat `Error` obyekti uchun logga
  yoziladi. Boshqa turdagi qiymat tashlansa, logga `'Nomaʼlum xato turi'`
  tushadi va `stack` bo'lmaydi (`all-exceptions.filter.ts:43-49`).
- **[QAMROV]** `message` maydoni `string[]` bo'lishi mumkin — validatsiya
  xatolarida shunday (`all-exceptions.filter.ts:30-31`).

## src/common/guards/README.md

No drift detected

## src/common/interceptors/README.md

No drift detected

## src/common/interfaces/README.md

- **[NOANIQ]** "OWNER'da `branchId` yo'q" qoidasini kod kafolatlamaydi.
  `BranchScopeService` `branchId` si bor har qanday foydalanuvchini, OWNER
  bo'lsa ham, filialga bog'langan deb hisoblaydi
  (`branch-scope.service.ts:59, 104`). OWNER'ga amalda `branchId` tushishi
  mumkinmi — tekshirilmagan.

## src/common/services/README.md

- **[HUJJAT]** "Tokendagi filial" iborasi noto'g'ri: `branchId` bazadan
  olinadi (`jwt.strategy.ts:22-35`).
- **[QAMROV]** `assertBranchBound` ni `BranchService` ham to'g'ridan-to'g'ri
  chaqiradi (`branch.service.ts:48, 155`). README'da bu ko'rsatilmagan.

## src/config/README.md

- **[KOD]** `QR_BASE_URL` default qiymati backend yo'li
  (`env.validation.ts:41-43`). `.env.example:15-20` esa frontend manzilini
  talab qiladi. README sxemaga mos, lekin loyihaning o'z qoidasiga zid.
- **[NOANIQ]** `.env.example` dagi bo'sh qiymatlar `''` bo'lib o'qilsa,
  default'lar qo'llanmaydi va validatsiya yiqiladi. Ishga tushirib
  tekshirilmagan.

## src/prisma/README.md

No drift detected

## src/modules/README.md

- **[HUJJAT]** README'da `PlatformModule` hech narsa eksport qilmaydi
  deyilgan. Aslida u `SubscriptionService` ni eksport qiladi
  (`platform.module.ts:21`), uni `branch` va `guest` ishlatadi.
  `SubscriptionGuard` esa modul eksporti emas, `APP_GUARD` sifatida ulanadi
  (`app.module.ts:79`).

## src/modules/auth/README.md

- **[QAMROV]** `GET /auth/branches/:branchId/staff`:
  - filial topilmasa 404 qaytaradi (`auth.service.ts:60-67`);
  - ro'yxat `name` bo'yicha tartiblanadi (`:72`).
- **[HUJJAT]** `GET /auth/me` da "ikki parallel o'qish" deyilgan. Aslida
  ikkala so'rov ham shartli: `tenantId`/`branchId` bo'lmasa so'rov
  yuborilmaydi va qiymat `null` bo'ladi (`auth.service.ts:173-192`).
- **[KOD/NOANIQ]** `assertActive` parol tekshiruvidan keyin ishlaydi va
  parol to'g'riligini oshkor qiladi (`auth.service.ts:53, 95`). Batafsil —
  yuqoridagi ro'yxatning 5-bandida.

## src/modules/auth/dto/README.md

No drift detected

## src/modules/auth/interfaces/README.md

No drift detected

## src/modules/auth/strategies/README.md

No drift detected

## src/modules/branch/README.md

- **[HUJJAT]** README'ga ko'ra ro'yxat va yaratish `resolve` dan o'tadi.
  `TableService.create` bunday emas: u zalni o'qiydi va
  `assertAccess(user, hall.branchId)` ni chaqiradi
  (`table.service.ts:65-66`).
- **[NOANIQ]** `requireTenant` 403 xabari HTTP orqali hech qachon
  ko'rinmaydi. `@Roles(OWNER[, MANAGER])` SUPER_ADMIN'ni undan oldin 403
  bilan to'xtatadi (`branch.controller.ts:25-60`, `roles.guard.ts:38-42`).
- **[QAMROV]** `GET /tables` da `?hallId=` va `?status=` filtrlari bor. Natija
  zal nomi, keyin `tableNumber` bo'yicha tartiblanadi
  (`table.service.ts:47-52`).
- **[QAMROV]** `GET /branches`, `/halls` va `/tables` pagination'siz oddiy
  massiv qaytaradi. Bu loyihaning pagination konventsiyasidan farq qiladi.
- **[QAMROV]** Javob shakllari ta'riflanmagan:
  - `_count` maydonlari;
  - stolda `qrCodeToken` va `hall`;
  - `setManually` → `{ id, tableNumber, status }`;
  - zal yoki stol o'chirilganda → `{ id }`.
- **[QAMROV]** `OCCUPIED`/`BILL_REQUESTED` ni qo'lda qo'yishga urinilsa 400
  qaytadi (`table-status.service.ts:159-163`).
- **[QAMROV]** QR PNG `margin: 2` bilan yasaladi. `QR_BASE_URL` oxiridagi `/`
  olib tashlanadi (`qr.service.ts:236-252`).
- **[KOD/NOANIQ]** Filial nomining takrorlanmasligi faqat kodda
  tekshiriladi, bazada `@@unique` yo'q (`branch.service.ts:175-184`).

## src/modules/branch/dto/README.md

- **[QAMROV]** Uzunlik chegaralari:
  - filial: `name` 2-120, `address` ≤300, `phone` ≤20, `taxId` ≤20;
  - zal: `name` 2-100;
  - `hallId` va `branchId` — butun son, ≥1.
- **[HUJJAT]** `UpdateTableDto` va `UpdateHallDto` — `PartialType`, ya'ni
  ulardagi hamma maydon ixtiyoriy (`update-table.dto.ts:6`,
  `update-hall.dto.ts:6-8`).

## src/modules/guest/README.md

- **[KOD]** "Yopilgan orderga hisob so'rasa 409, status qulfdan keyin qayta
  tekshiriladi" deyilgan. Bu faqat `addItems` uchun to'g'ri. `requestBill`
  statusni qulfdan keyin qayta tekshirmaydi (`guest-order.service.ts:204-217`).
- **[KOD]** `request-bill` faqat bazaga yozish bo'yicha idempotent. Push va
  WebSocket hodisasi har chaqiruvda qayta ketadi (`:220-221`).
- **[QAMROV]** `GET /public/qr/:token` javobi ta'riflanmagan: `restaurant`,
  `branch`, `table`, `activeOrderId`, `categories`. `X-Guest-Session`
  berilsa, servis shu brauzerning ochiq orderini topadi
  (`guest-menu.service.ts:28-50`).
- **[QAMROV]** Order javobida `table.billRequested` maydoni bor
  (`guest-order.service.ts:361-364`).
- **[QAMROV]** Stol topilmasa `lockTable` 404 qaytaradi (`:316-318`).
- **[HUJJAT]** Yangi order bilan qo'shimcha taom yozilishi turlicha:
  - yangi order nested `orderItems.create` orqali yoziladi;
  - `createMany` va `increment` faqat `appendLines` da ishlatiladi
    (`:110-126`, `:289-300`).

## src/modules/guest/decorators/README.md

No drift detected

## src/modules/guest/dto/README.md

- **[QAMROV]** `productId` uchun `@IsInt() @Min(1)` cheklovi aytilmagan
  (`order-item-input.dto.ts:12-14`).
- **[NOANIQ]** Bitta `items` ichida bir xil `productId` rad etilmaydi, har
  biri alohida qator bo'lib yoziladi (`guest-order.service.ts:234, 265-270`).

## src/modules/menu/README.md

- **[HUJJAT]** "Ro'yxat va yaratish `resolve` orqali" deyilgan. Ikkita
  istisno bor:
  - `ProductService.create` kategoriyaning filiali bo'yicha `assertAccess`
    ni chaqiradi (`product.service.ts:81-83`);
  - `StopListService.set` ham shunday (`stop-list.service.ts:55-56`).
- **[KOD]** Kategoriya nomining takrorlanmasligi faqat kodda tekshiriladi
  (`category.service.ts:125-133`). Sxemada `@@unique` yo'q, faqat
  `@@index([branchId])` bor.
- **[KOD]** O'chirish qoidasi README'da to'g'ri yozilgan, lekin:
  - `remove` ustidagi JSDoc eskirgan (`category.service.ts:64-69`);
  - tekshiruvlar va `delete` bitta tranzaksiyada emas (`:74-106`).
- **[QAMROV]** `PATCH /products/:id` `isActive: true` bilan taomni menyuga
  qaytara oladi (`product.service.ts:121`).
- **[QAMROV]** `GET /products/:id` nofaol taomni ham qaytaradi
  (`:71-79`).
- **[QAMROV]** `GET /products` filtrlari va tartibi aytilmagan: `categoryId`,
  katta-kichik harfni farqlamaydigan `search`, `includeInactive`; tartib —
  `categoryId`, keyin `name` (`:40-54`).
- **[QAMROV]** `GET /categories` va `GET /stop-list` pagination'siz.
  - `_count.products` nofaol taomlarni ham sanaydi;
  - stop-list faqat `isAvailable: false` qatorlarni qaytaradi.
- **[QAMROV]** `PUT /stop-list/:productId`:
  - javob `{ message, data }` shaklida;
  - taom topilmasa 404 (`stop-list.service.ts:51-72`).
- **[QAMROV]** `buildForBranch` javobida `branchId` ham bor, taomlar nom
  bo'yicha tartiblanadi (`menu.service.ts:39, 60-61`).
- **[NOANIQ]** MIME tekshiruvi mijoz yuborgan `file.mimetype` ga tayanadi,
  fayl mazmuni tekshirilmaydi (`product.service.ts:151`).

## src/modules/menu/dto/README.md

- **[QAMROV]** Chegaralar:
  - kategoriya: `name` 2-100, `sortOrder` ≥0;
  - taom: `name` 2-150, `description` ≤1000;
  - `search` ≤100;
  - `page` va `limit` ≥1.
- **[QAMROV]** `UpdateProductDto` orqali `categoryId` ni ham o'zgartirsa
  bo'ladi. Boshqa filialga o'tkazishni servis taqiqlaydi
  (`update-product.dto.ts:5`, `product.service.ts:104-110`).

## src/modules/notification/README.md

- **[HUJJAT]** Ikkala endpoint uchun "(200)" yozilgan. Aslida `POST /devices`
  **201** qaytaradi, `@HttpCode(OK)` faqat `DELETE` da bor
  (`device.controller.ts:25-32`).
- **[QAMROV]** Har bir push ishida `deviceToken.findMany` bajariladi
  (`device.service.ts:50`).
- **[QAMROV]** Javob shakllari:
  - `register` → `{ message, data: { id, platform, isActive, createdAt } }`;
  - `unregister` → `{ message }`.
- **[KOD]** `firebase.service.ts:56` dagi `replace` hech narsa qilmaydi.
  Batafsil — yuqoridagi ro'yxatning 6-bandida.

## src/modules/notification/dto/README.md

- **[QAMROV]** `UnregisterDeviceDto.token` da ham bir xil cheklovlar bor
  (`unregister-device.dto.ts:5-8`).
- **[QAMROV]** `platform` maydoni `@IsEnum(DevicePlatform)` bilan
  tekshiriladi (`register-device.dto.ts:12`).

## src/modules/notification/interfaces/README.md

No drift detected

## src/modules/platform/README.md

- **[HUJJAT]** `isNegotiated` `getCurrentForTenant` ga bog'langan. Aslida u
  faqat `describeSubscription` da bor (`platform.service.ts:568`).
  "Amaldagi narx" qoidasi ikki joyda alohida yozilgan
  (`subscription.service.ts:215`, `platform.service.ts:567`).
- **[QAMROV]** `GET /subscription/me`:
  - `tenantId` bo'lmasa 403;
  - obunasi yo'q bo'lsa `isActive: false` va bir nechta `null` maydon;
  - javobda `usage`, `limits` va `plan.features` bor
    (`subscription.controller.ts:26-28`, `subscription.service.ts:158-219`).
- **[KOD/NOANIQ]** `?status=` filtri tarix bo'yicha ishlaydi
  (`platform.service.ts:535-549`). Batafsil — yuqoridagi ro'yxatning
  11-bandida.
- **[QAMROV]** `GET stats`:
  - `expiringSoon` (3 kun) va `revenue.total` maydonlari bor;
  - "faol" hisobidan bloklanganlar chiqarib tashlanadi;
  - `expired` hech qachon obuna olmaganlarni ham qamraydi
    (`platform.service.ts:256-294`).
- **[QAMROV]** Ro'yxatdagi `subscription.daysLeft`; `GET tenants/:id` da
  `branches { id, name, address }` (`platform.service.ts:137, 569`).
- **[QAMROV]** `GET stats/monthly` javob shakli:
  `{ months, items: [...] }` (`platform.service.ts:322-352`).
- **[QAMROV]** 404 holatlari: `grant`, `getTenant`, `updateTenant`,
  `setTenantStatus`, `PlanService.update`.
- **[NOANIQ]** `assertCanAddBranch` holati va muddatidan qat'i nazar eng
  oxirgi obunani oladi (`subscription.service.ts:131-135`).
- **[QAMROV]** Tartiblar:
  - tariflar `priceMonthly asc`, sotuvdan olinganlari ham ro'yxatda;
  - restoranlar va hisob-fakturalar `createdAt desc`.

## src/modules/platform/dto/README.md

- **[QAMROV]** Chegaralar:
  - `CreatePlanDto`: `name` 2-50, `maxBranches` 1-1000, `maxUsers` 1-10000;
  - `CreateTenantDto`: `name` 2-120, `city` ≤80, `logoUrl` ≤500;
  - `CreateTenantOwnerDto`: `name` 2-100, `phone` ≤20;
  - `search` ≤100;
  - id filtrlari ≥1.
- **[QAMROV]** `CreateTenantOwnerDto` maydonlari sanalmagan:
  `name`, `email`, `password`, `phone?`.
- **[HUJJAT]** `isActive`: "true"/"false" dan boshqa qiymat
  `@IsBoolean` da 400 bilan rad etiladi (`list-tenants.dto.ts:53-58`).
- **[KOD]** `list-tenants.dto.ts:35` dagi izoh haqiqiy filtrga mos kelmaydi.

## src/modules/platform/guards/README.md

No drift detected

## src/modules/realtime/README.md

- **[HUJJAT]** "Faqat 401/403 xabari mijozga chiqadi" deyilgan. Aslida
  `resolve` 404/400 ham tashlaydi, socket ularni umumiy "Ulanish rad
  etildi." xabariga aylantiradi. Ya'ni bu "HTTP bilan bir xil" emas
  (`realtime.gateway.ts:56-60`).
- **[QAMROV]** Ulanish tafsilotlari:
  - `guestSession` kichik harfga o'tkaziladi (`realtime.gateway.ts:86`);
  - noto'g'ri `auth.branchId` e'tiborsiz qoldiriladi (`:167-171`);
  - `guestSession` va `token` birga kelsa, mehmon ustun turadi va token
    tekshirilmaydi (`:79-87`).
- **[QAMROV]** `user:{id}` xonasiga hozircha hech qanday hodisa
  yuborilmaydi — Faza 7 uchun mo'ljallangan.
- **[QAMROV]** `order.created` va `order.item.added` qaysi xonalarga
  borishi aytilmagan: kitchen, waiters, dashboard, guest
  (`realtime.service.ts:38-57`).

## src/modules/storage/README.md

- **[HUJJAT]** "Bucket yo'q bo'lsa yaratiladi" deyilgan. Aslida
  `HeadBucket` ning **har qanday** xatosida — tarmoq yoki credential xatosida
  ham — yaratishga urinadi. Mavjud bucket'ning siyosati qayta qo'yilmaydi
  (`storage.service.ts:53-72`).
- **[QAMROV]** `uploadImage` MIME turi va hajmni o'zi tekshirmaydi, bu
  chaqiruvchining vazifasi. Ruxsat etilmagan MIME berilsa, fayl kengaytmasi
  `.undefined` bo'lib qoladi (`storage.service.ts:88-89`).
- **[QAMROV]** `ALLOWED_IMAGE_MIME` eksport qilingan, lekin hech qayerda
  ishlatilmaydi. `S3_PUBLIC_URL` oxiridagi `/` olib tashlanadi.
