# Smart Resto — To'liq Amalga Oshirish Rejasi

> Bu hujjat loyihani noldan yakuniy holatgacha olib borish uchun bosqichma-bosqich
> reja. Har bir faza oldingisiga tayanadi — tartibni buzmaslik tavsiya etiladi.

## Qabul qilingan qarorlar

Quyidagilar muhokama qilinib tasdiqlangan — reja shularga tayanadi:

| Masala | Qaror | Ta'siri |
|---|---|---|
| **Ombor hisobi** | **Retseptli** — `ProductIngredient` (texnologik karta) orqali avtomatik chiqim | Faza 9 majburiy tarkibiga kiradi, ~2 kun uzayadi. Har bir taomga retsept kiritish kerak |
| **Mijoz identifikatsiyasi** | **Anonim guest sessiya** — UUID, SMS/ro'yxatdan o'tish yo'q | Faza 5 soddalashadi, SMS gateway kerak emas. Mijozlar bazasi yig'ilmaydi |
| **Boshlanish nuqtasi** | **Faza 0** — poydevor va mavjud buglar | Ketma-ket to'liq yo'l, MVP qisqartirishisiz |

---

## 0. Loyihaning uch qatlami

Talablardan kelib chiqib tizim **uchta mustaqil auditoriyaga** xizmat qiladi:

| Qatlam | Kim | Kirish usuli | Asosiy funksiya |
|---|---|---|---|
| **A. Mijoz (Guest)** | Restoran mehmoni | QR skaner, ro'yxatdan o'tmaydi | Menyu ko'rish, buyurtma, qo'shimcha buyurtma, to'lov |
| **B. Restoran (Tenant)** | OWNER, MANAGER, WAITER, KITCHEN, CASHIER | Email+parol yoki PIN | Order, ombor, xodim, statistika |
| **C. Platforma (SaaS)** | SUPER_ADMIN | Email+parol | Restoranlarni ulash, obuna va to'lov nazorati |

Uch qatlam bitta backend'da, lekin **URL prefiksi bilan ajratiladi**:

```
/api/v1/public/*     -> A qatlam (autentifikatsiyasiz, rate-limit qattiq)
/api/v1/*            -> B qatlam (JwtAuthGuard + RolesGuard + BranchScope)
/api/v1/platform/*   -> C qatlam (faqat SUPER_ADMIN)
```

---

## 1. Rollar matritsasi

Sxemadagi `Role` enum talablarga to'liq mos keladi. Har bir rolning huquqi:

| Resurs | SUPER_ADMIN | OWNER | MANAGER | CASHIER | WAITER | KITCHEN |
|---|---|---|---|---|---|---|
| Tenant / obuna | CRUD | — | — | — | — | — |
| Filial sozlamalari | R | CRUD | R | — | — | — |
| Xodimlar + rol berish | R | CRUD | CRUD | — | — | — |
| Davomat (kech kelganlar) | R | R | R | — | o'ziniki | o'ziniki |
| Menyu / narx | R | CRUD | CRUD | R | R | R |
| Stop-list | R | CRUD | CRUD | — | R | CRUD |
| Zal / stol | R | CRUD | CRUD | R | R | — |
| **Ombor — ko'rish** | R | ha | ha | — | — | **ha** |
| **Ombor — kirim/o'zgartirish** | — | ha | ha | — | — | **yo'q** |
| Order yaratish | — | ha | ha | ha | ha | — |
| Order statusi (cooking/ready) | — | — | — | — | — | ha |
| To'lov qabul qilish | — | ha | ha | ha | ha | — |
| To'liq statistika | R | ha | ha | qisman | o'ziniki | — |

> **Muhim qoida:** `KITCHEN` ombordagi qoldiqni **faqat o'qiydi**. Kirim qilish
> huquqi faqat `OWNER` va `MANAGER` da.

---

## 1.1. Mijoz ma'lumoti qanday saqlanadi

**Qisqa javob: faqat order yoziladi, mijozning o'zi bazaga yozilmaydi.**

"Anonim guest sessiya" qarori qabul qilinganligi sababli `Customer` jadvali
umuman yo'q. QR orqali kelgan mijozdan bazada faqat shu qoladi:

```
Order
├── guestSessionId: "a3f2-91bc-..."   <- brauzerdagi UUID
├── tableId, branchId
├── totalAmount, status
└── OrderItem[]                        <- nima buyurtma qilgani
```

### `guestSessionId` nima uchun kerak

U **shaxsni aniqlamaydi** — faqat "shu brauzer shu orderning egasi" ekanini
isbotlaydi. Ism, telefon, hech qanday shaxsiy ma'lumot saqlanmaydi. Uch vazifasi:

1. Mijoz o'z orderining statusini ko'ra olsin (tayyorlanmoqda / tayyor)
2. Ovqatlanish davomida **o'sha ochiq orderiga** qo'shimcha qo'sha olsin
3. Qo'shni stolning orderini ko'ra olmasin va uning hisobini to'lay olmasin

### Nima ishlaydi, nima ishlamaydi

**Ishlaydi** (hammasi `Order` va `OrderItem` dan chiqadi):

- Savdo statistikasi, kunlik tushum
- Eng ko'p sotilgan / sotilmayotgan taomlar
- Stol aylanmasi, o'rtacha chek
- Ofitsiantlar reytingi

**Ishlamaydi** (mijoz kimligi saqlanmagani uchun):

- "Bu mijoz oldin ham kelganmi" — aniqlab bo'lmaydi
- Sodiqlik dasturi, cashback, chegirma kartasi
- Mijozga SMS/push aksiya yuborish
- "Eng ko'p keladigan mijozlar" hisoboti

> **Ogohlantirish:** `guestSessionId` `localStorage` da qolgani uchun o'sha
> brauzer keyingi safar bir xil UUID bilan keladi. Bunga **tayanmaslik kerak** —
> boshqa telefon, tozalangan brauzer yoki incognito = yangi UUID. Takroriy
> mijoz hisobini shu asosda qurmang.

### Keyinchalik mijozlar bazasi kerak bo'lsa

Bu qaror eshikni yopmaydi. Keyin qo'shish eski ma'lumotni buzmaydi:

```prisma
model Customer {
  id, phone @unique, name?, visitCount, totalSpent, createdAt
}
// Order ga bitta nullable maydon qo'shiladi:
customerId Int?   // eski orderlar null bo'lib qolaveradi -> migration buzilmaydi
```

**Amaliy maslahat:** telefonni buyurtma paytida emas, **to'lov paytida** so'rang.
Buyurtma paytida so'ralsa mijoz taraddudlanadi va tashlab ketadi; to'lov paytida
u allaqachon ovqatlangan, qo'shimcha qadam to'sqinlik qilmaydi. Click/Payme
oqimida baribir telefon ishtirok etadi.

---

## 2. Ma'lumotlar bazasidagi bo'shliqlar

Hozirgi `schema.prisma` da mavjud: Tenant, Branch, User, Hall, Table, Category,
Product, StopList, Order, OrderItem, Payment, FiscalReceipt.

Talablar uchun **qo'shilishi shart bo'lgan** modellar:

### 2.1. SaaS obuna (C qatlam)

```prisma
model Plan {          // Tarif: Basic / Pro / Enterprise
  id, name, priceMonthly Decimal, maxBranches Int, maxUsers Int, features Json
}
model Subscription {  // Tenant qachongacha foydalana oladi
  id, tenantId, planId, startsAt, expiresAt, status  // active, expired, suspended
}
model TenantInvoice { // Restoran platformaga to'lagan pul
  id, tenantId, amount, periodFrom, periodTo, paidAt, status
}
```

Bularsiz "restoran puli to'laganmi, qachongacha foydalana oladi" talabi bajarilmaydi.

### 2.2. Ombor (Inventory)

```prisma
model InventoryItem {   // Xom-ashyo: go'sht, kartoshka, yog'...
  id, branchId, name, unit Unit, quantity Decimal,
  minQuantity Decimal,   // shu chegaradan pastga tushsa ogohlantirish
  costPrice Decimal, updatedAt
}
model StockMovement {   // Har bir kirim/chiqim tarixi — audit uchun
  id, branchId, inventoryItemId, type StockMovementType,
  quantity Decimal, userId, orderId?, note, createdAt
}
enum StockMovementType { IN, OUT, WRITE_OFF, INVENTORY_FIX }

model ProductIngredient {  // Texnologik karta: 1 lavash = 200g go'sht + 100g non
  id, productId, inventoryItemId, amount Decimal
}
```

> **Qaror: `ProductIngredient` ishlatiladi.** Order tayyor bo'lganda xom-ashyo
> retsept bo'yicha avtomatik kamayadi. Menyuga har bir taom qo'shilganda uning
> texnologik kartasi ham kiritilishi shart — aks holda o'sha taom ombordan
> chiqim qilmaydi. Faza 3 da mahsulot yaratish formasi shuni hisobga oladi.

### 2.3. Xodimlar va davomat

```prisma
model Attendance {   // "kech kelganlar" talabi shu yerdan chiqadi
  id, userId, branchId, checkInAt, checkOutAt?,
  isLate Boolean, lateMinutes Int, createdAt
}
model WorkSchedule { // Ish boshlanish vaqti — kechikish shunga nisbatan hisoblanadi
  id, userId, weekday Int, startTime, endTime
}
```

### 2.4. Bildirishnoma (push)

```prisma
model DeviceToken {  // Ofitsiant planshet/telefoni
  id, userId, token, platform, isActive, createdAt
}
model Notification {
  id, branchId, userId?, type, title, body, payload Json, isRead, createdAt
}
```

### 2.5. Audit

```prisma
model AuditLog {  // kim, qachon, nimani o'zgartirdi
  id, branchId, userId, action, entity, entityId, before Json, after Json, createdAt
}
```

### 2.6. Mavjud modellarga tuzatishlar

| Model | O'zgarish | Sabab |
|---|---|---|
| `User` | **`tenantId Int?`** qo'shildi | OWNER filialga emas, **butun biznesga** tegishli. Faqat `branchId` bo'lsa, uni majburan bitta filialga qamash kerak bo'lardi. Rollar taqsimoti: SUPER_ADMIN (ikkalasi `null`), OWNER (`tenantId` bor, `branchId` `null`), qolganlar (ikkalasi ham bor) |
| `User` | `email` -> `@unique` | Hozir unique emas -> login qilib bo'lmaydi |
| `User` | `@@unique([branchId, pinCode])` | PIN filial ichida takrorlanmasligi kerak |
| `User` | `isActive`, `createdAt`, `updatedAt`, `hiredAt` | Ishdan bo'shatish, davomat |
| `Tenant` | `isActive`, `subscription` relation | Obuna tugasa bloklash |
| `Order` | `guestSessionId String?` | QR mijoz anonim — orderni unga bog'lash |
| `Order` | `openedAt`, `closedAt` | "Order ochilgan/yopilgan stollar" talabi |
| `Order` | `status` -> **enum** `OrderStatus` | Hozir `String` — typo xatoga olib keladi |
| `OrderItem` | `status` -> **enum** `OrderItemStatus` | Shu sabab |
| `Payment` | `provider`, `status` -> **enum** | Shu sabab |
| `Table` | `status` -> **enum** `TableStatus` | Shu sabab |
| `Table` | `@@unique([hallId, tableNumber])` | Bir zalda ikki "5-stol" bo'lmasin |
| `Product` | `@@index([categoryId])` | Menyu so'rovi tez bo'lsin |
| `Order` | `@@index([branchId, status, createdAt])` | Dashboard so'rovi tez bo'lsin |

---

## 3. Qo'shiladigan texnologiyalar

| Ehtiyoj | Paket | Qaysi fazada |
|---|---|---|
| Env validatsiya | `@nestjs/config` + `joi` | Faza 0 |
| API hujjat | `@nestjs/swagger` | Faza 0 |
| Xavfsizlik | `helmet`, `@nestjs/throttler` | Faza 0 |
| TypeScript tiplari | `@types/bcrypt`, `@types/passport-jwt` | Faza 0 |
| Real-time | `@nestjs/websockets`, `socket.io` | Faza 6 |
| Redis (cache + socket adapter) | `ioredis`, `@socket.io/redis-adapter` | Faza 6 |
| Push xabar | `firebase-admin` (FCM) | Faza 6 |
| Fon vazifalar | `bullmq`, `@nestjs/bullmq` | Faza 6 |
| QR rasm | `qrcode` | Faza 4 |
| Fayl yuklash | `multer` + S3/MinIO | Faza 3 |
| Cron | `@nestjs/schedule` | Faza 2 |
| Log | `nestjs-pino` | Faza 12 |

---

## FAZA 0 — Poydevor va texnik qarz (1-2 kun)

Hozirgi kodda tuzatilishi shart bo'lgan narsalar.

1. **`ConfigModule` ulash** — `isGlobal: true` + Joi bilan env sxemasini
   validatsiya qilish. Ilova noto'g'ri env bilan **umuman ishga tushmasin**.
2. **`JWT_SECRET` fallback'ini olib tashlash** (`jwt.strategy.ts:17`) —
   `'super_secret_key_12345'` prodda tokenlarni soxtalashtirish imkonini beradi.
3. **`@types/bcrypt`, `@types/passport-jwt`** o'rnatish.
4. **Global prefix + versiyalash**: `app.setGlobalPrefix('api')` +
   `app.enableVersioning({ type: VersioningType.URI })`.
5. **BigInt serializatsiya** — `Order`/`Payment` id'lari `BigInt`, `JSON.stringify`
   ularda **crash** qiladi (`TypeError: Do not know how to serialize a BigInt`).
   `main.ts` da global `BigInt.prototype.toJSON` patch yoki id tipini `Int` ga
   o'zgartirish. *Bu hozirgi kodda mavjud bug.*
6. ~~Decimal serializatsiya~~ — **tekshirildi, muammo yo'q.** `Prisma.Decimal` da
   `toJSON()` metodi bor, `JSON.stringify` uni to'g'ri `"12345.67"` matniga
   o'giradi. Matn (son emas) — bu **to'g'ri xatti-harakat**: `number` ga o'girilsa
   suzuvchi nuqta aniqligi yo'qoladi. Frontend uni `string` deb qabul qilishi kerak.
7. **`@BypassTransform()` dekoratori** — Click/Payme callback'lari standart
   `{success, data}` qobig'ini **qabul qilmaydi**. Faza 8 dan oldin shart.
8. **`@Public()` dekoratori** — QR mijoz endpointlari uchun.
9. **`@Roles()` ni `Role` enum'iga o'tkazish** — hozir `string[]`, typo tutilmaydi.
10. **`helmet` + `ThrottlerModule`**, `enableCors` ni konkret origin'lar bilan cheklash.
11. **Swagger** `/api/docs` da.
12. **Birinchi migration**: `pnpm prisma migrate dev --name init`
    (`db:migrate` scriptidagi qotirilgan `init_db` nomini olib tashlash).

**Natija:** ilova xavfsiz ishga tushadi, `/api/docs` ochiladi.

---

## FAZA 1 — Auth va ko'p ijaralilik (2-3 kun)

1. Sxema tuzatishlari: `User.email @unique`, `@@unique([branchId, pinCode])`,
   `isActive`, timestamps.
2. **`AuthModule`** (hozir umuman yo'q — `jwt.strategy.ts` hech qayerda ulanmagan):
   - `POST /auth/login` — email + parol (OWNER, MANAGER, SUPER_ADMIN)
   - `GET /auth/branches/:branchId/staff` — planshet uchun xodimlar ro'yxati
   - `POST /auth/login-pin` — **`{ userId, pinCode }`** (WAITER, CASHIER, KITCHEN)
   - `POST /auth/refresh` — `RefreshToken` modeli orqali
   - `POST /auth/logout`
   - `GET /auth/me`

   > **Qaror: PIN login ikki bosqichli.** `{ branchId, pinCode }` ishlamaydi,
   > chunki bcrypt tasodifiy tuz ishlatadi — hash bo'yicha qidirib bo'lmaydi.
   > Filialdagi har bir xodim bilan solishtirish 20 xodimga ~1.2s oladi.
   > Shuning uchun avval xodim tanlanadi, keyin bitta solishtirish qilinadi.

   > **Qaror: refresh token `RefreshToken` jadvalida.** Bazada tokenning o'zi
   > emas, **SHA-256 hashi** saqlanadi. Parol uchun bcrypt, token uchun SHA-256 —
   > sabab: token yuqori entropiyali tasodifiy satr, uni brute-force qilib
   > bo'lmaydi, shuning uchun tuz kerak emas va to'g'ridan-to'g'ri qidirish mumkin.
3. **JWT payload — faqat `{ sub }`.** Boshida `{ sub, role, tenantId, branchId }`
   deb rejalashtirilgandi, lekin bu **noto'g'ri**: `validate()` baribir har bir
   so'rovda bazadan foydalanuvchini o'qiydi (`isActive` uchun shart), shuning
   uchun ma'lumot ikki joyda bo'lib, **eskirish xavfi** paydo bo'ladi — menejer
   ofitsiantlikka tushirilsa yoki boshqa filialga o'tkazilsa, tokendagi qiymat
   eski bo'lib qolaveradi. **Baza — yagona haqiqat manbai.**
   Multi-tenancy kaliti tokenda emas, **`AuthUser`** da: `{ id, tenantId,
   branchId, role, ... }`.
4. **Filial izolyatsiyasi — oshkora usul.** Service metodlari `AuthUser` qabul
   qiladi va `where: { branchId: user.branchId }` ni **o'zi yozadi**. Sehr yo'q,
   kodda ko'rinib turadi. Prisma `$extends` + AsyncLocalStorage varianti rad
   etildi: murakkab va xato tuzatishni qiyinlashtiradi.
   **Xavf:** bitta joyda unutilsa — bir restoran boshqasining ma'lumotini ko'radi.
   Shuning uchun Faza 12 da har bir modulga izolyatsiya testi yoziladi.
5. `bcrypt` bilan parol va PIN hashlash (PIN ham hashlanadi).
6. `JwtAuthGuard` + `RolesGuard` ni `APP_GUARD` sifatida global qilish,
   `@Public()` bilan ochish.

**Natija:** rol bo'yicha kirish ishlaydi, filiallar bir-biridan izolyatsiya.

---

## FAZA 2 — Platforma: restoranlar va obuna (2-3 kun)

1. Sxema: `Plan`, `Subscription`, `TenantInvoice`.
2. `POST /platform/tenants` — yangi restoran + birinchi OWNER hisobini yaratish
   (bitta tranzaksiyada).
3. `POST /platform/tenants/:id/subscription` — obuna berish/uzaytirish.
4. **`SubscriptionGuard`** — obunasi tugagan tenant'ning barcha B-qatlam
   so'rovlariga `402 Payment Required`. SUPER_ADMIN chetlab o'tadi.
5. **Cron** (`@nestjs/schedule`) — har kuni muddati tugaganlarni `expired` qilish,
   3 kun qolganda ogohlantirish.
6. Platforma statistikasi: nechta restoran, aktiv/muddati tugagan, daromad.

**Natija:** loyihani mijozlarga sotish mumkin bo'ladi.

---

## FAZA 3 — Menyu (2 kun)

1. `Category` CRUD + `sortOrder` bilan tartiblash.
2. `Product` CRUD + rasm yuklash (S3/MinIO, `imageUrl`).
3. `StopList` — taom tugaganda o'chirish (KITCHEN ham qila oladi).
4. `GET /menu` — filial menyusi, **Redis'da cache** (TTL 5 daq),
   mahsulot o'zgarganda cache tozalanadi.

**Natija:** menyu boshqariladi.

---

## FAZA 4 — Zal va stollar (1-2 kun)

1. `Hall` CRUD, `Table` CRUD.
2. **QR token generatsiya** — `qrCodeToken` uchun `crypto.randomUUID()`,
   `GET /tables/:id/qr` PNG qaytaradi (chop etish uchun).
3. `TableStatus` enum: `FREE`, `OCCUPIED`, `RESERVED`, `BILL_REQUESTED`.
4. Stol statusi order hodisalari bilan **avtomatik** o'zgaradi.

**Natija:** stollarga QR chop etsa bo'ladi.

---

## FAZA 5 — Mijoz QR oqimi (3-4 kun)

Loyihaning yuragi. Barchasi `@Public()`, lekin **qattiq rate-limit** bilan.

1. `GET /public/qr/:token` -> filial nomi, logo, stol raqami, to'liq menyu
   (stop-listdagilar `isAvailable: false` bilan).
2. **Guest sessiya** — mijoz ro'yxatdan o'tmaydi. `guestSessionId` (UUID)
   cookie/localStorage'da saqlanadi va `Order` ga yoziladi.
3. `POST /public/orders` -> yangi order (`source: 'qr_customer'`, `status: NEW`).
   - Server narxni **o'zi bazadan oladi** — mijozdan kelgan narxga ishonilmaydi.
   - Stop-listdagi taom bo'lsa `409`.
   - Stol allaqachon band bo'lsa -> **mavjud ochiq orderga qo'shiladi**, yangisi ochilmaydi.
4. `POST /public/orders/:id/items` -> **ovqatlanish davomida qo'shimcha buyurtma**.
   Faqat `status` `NEW`, `COOKING` yoki `SERVED` bo'lganda ruxsat.
5. `GET /public/orders/:id` -> status kuzatish (tayyorlanmoqda / tayyor).
6. `POST /public/orders/:id/request-bill` -> "To'lov" tugmasi.

**Natija:** mijoz QR orqali buyurtma bera oladi.

---

## FAZA 6 — Real-time va push (3 kun)

"Zakaz superAdmin dashboardiga va ofitsiant planshetiga push bo'lib borishi kerak"
talabi shu yerda bajariladi.

1. **Socket.IO Gateway** + Redis adapter (bir nechta instansiya uchun).
2. WebSocket handshake'da JWT tekshiruvi.
3. **Xonalar (rooms):**
   - `branch:{id}:dashboard` — admin/menejer
   - `branch:{id}:kitchen` — oshxona ekrani (KDS)
   - `branch:{id}:waiters` — barcha ofitsiantlar
   - `user:{id}` — konkret ofitsiant
   - `guest:{sessionId}` — mijoz o'z order statusini ko'radi
4. **Hodisalar:** `order.created`, `order.item.added`, `order.status.changed`,
   `order.bill.requested`, `payment.completed`, `stock.low`.
5. **FCM push** — `DeviceToken` modeli, `POST /devices` bilan ro'yxatdan o'tkazish.
   Ofitsiant ilovasi yopiq bo'lsa ham xabar boradi.
6. **BullMQ** — push yuborish fon navbatida (HTTP javobini sekinlashtirmaslik uchun).

**Natija:** buyurtma bir soniyada oshxona va ofitsiantga yetadi.

---

## FAZA 7 — Order boshqaruvi (3-4 kun)

1. **Status mashinasi** — noto'g'ri o'tishlar bloklanadi:

   ```
   NEW -> COOKING -> SERVED -> PAID
      \-> CANCELED (faqat MANAGER+, sabab bilan)
   ```

2. **Ofitsiant ekrani** (`GET /waiter/tables`) — talabdagidek uch holat:
   bo'sh stollar / order ochiq stollar / orderi yopilgan stollar.
3. **Oshxona ekrani (KDS)** — `GET /kitchen/orders`, har bir `OrderItem` ni
   `PENDING -> COOKING -> READY` qilish. Hammasi `READY` bo'lsa order `SERVED`.
4. Ofitsiant o'zi order yaratishi (`source: 'pos_waiter'`).
5. Order yopilganda `Table.status -> FREE`, `closedAt` yoziladi.
6. `totalAmount` **har doim serverda** qayta hisoblanadi.

**Natija:** to'liq order aylanmasi ishlaydi.

---

## FAZA 8 — To'lovlar (4-5 kun)

1. **Click** integratsiyasi — `prepare` / `complete` callback'lari.
2. **Payme** integratsiyasi — JSON-RPC (`CheckPerformTransaction`,
   `CreateTransaction`, `PerformTransaction`, `CancelTransaction`).
3. Callback'lar `@BypassTransform()` bilan — ular **o'z formatini** talab qiladi.
4. **Idempotentlik** — bitta to'lov ikki marta hisoblanmasligi uchun
   `externalTransId` bo'yicha unique constraint.
5. Naqd / karta (`CASH`, `CARD`) — kassir qo'lda tasdiqlaydi.
6. **Chaqimcha (tip)** — `Payment.tipAmount` allaqachon sxemada bor.
7. **Fiskal chek** — `FiscalReceipt`, soliq operatori API'si (fon navbatida,
   xatolikda qayta urinish).
8. To'lov tugagach: order `PAID`, stol `FREE`, socket orqali xabar.

> Diqqat: Click/Payme merchant kabinetlari va test muhiti oldindan tayyorlanishi kerak.

**Natija:** mijoz telefonidan to'lay oladi.

---

## FAZA 9 — Ombor (4-5 kun)

1. `InventoryItem` CRUD — faqat OWNER/MANAGER.
2. `StockMovement` — har bir harakat yoziladi, **qoldiq hech qachon
   to'g'ridan-to'g'ri o'zgartirilmaydi**, faqat harakat orqali (audit uchun).
3. `GET /inventory` — qoldiqlar. **KITCHEN faqat shu endpointni ko'radi**
   (read-only, narxlarsiz).
4. **Kam qolgan tovarlar** — `quantity <= minQuantity` bo'lganda:
   - dashboardda qizil belgi
   - `stock.low` socket hodisasi
   - kunlik xulosa
5. **Avtomatik chiqim** *(agar `ProductIngredient` tanlansa)* — order `SERVED`
   bo'lganda retsept bo'yicha xom-ashyo avtomatik kamayadi, hammasi bitta
   `$transaction` ichida.
6. Inventarizatsiya — haqiqiy qoldiqni kiritish, farq `INVENTORY_FIX` bo'lib yoziladi.

**Natija:** "qancha tovar qolgani va nima tugayotgani" talabi bajariladi.

---

## FAZA 10 — Xodimlar va davomat (2-3 kun)

1. `POST /employees` — admin/menejer yangi xodim qo'shadi va **rol beradi**.
2. Ishdan bo'shatish — `isActive: false` (o'chirilmaydi, order tarixi saqlanadi).
3. `WorkSchedule` — har bir xodimning ish boshlash vaqti.
4. **Check-in / check-out** — xodim PIN yoki shaxsiy QR orqali kelganini belgilaydi.
5. **Kechikish avtomatik hisoblanadi** — `checkInAt > startTime` bo'lsa
   `isLate: true`, `lateMinutes`.
6. `GET /reports/attendance` — kech kelganlar, davomat foizi, ishlagan soat.

**Natija:** "hodimlar ro'yxati, kech kelganlar" talabi bajariladi.

---

## FAZA 11 — Statistika va dashboard (3 kun)

Admin uchun "hammasi ko'rinib turishi kerak" talabi.

1. `GET /dashboard/overview` — bugungi savdo, ochiq orderlar, band stollar,
   o'rtacha chek, mijozlar soni.
2. `GET /reports/sales` — sana oralig'i, filial, to'lov turi bo'yicha.
3. `GET /reports/products` — eng ko'p sotilgan / sotilmayotgan taomlar.
4. `GET /reports/waiters` — ofitsiantlar reytingi, tushum, chaqimcha.
5. `GET /reports/tables` — stol aylanmasi, band bo'lish foizi.
6. **Optimizatsiya:** og'ir agregatlar Redis'da cache (TTL 1-5 daq); kunlik
   yakunlar cron bilan `DailyReport` jadvaliga yoziladi — hisobot yillar
   o'tgach ham tez ochiladi.

**Natija:** to'liq boshqaruv paneli.

---

## FAZA 12 — Sifat va ishga tushirish (3-4 kun)

1. **Testlar** — biznes-mantiqqa unit test (narx hisobi, status mashinasi,
   ombor chiqimi), asosiy oqimlarga e2e test. Hozir `test/` papkasi ham yo'q.
2. **Docker** — `Dockerfile` (multi-stage) + `docker-compose`
   (app, postgres, redis).
3. **CI/CD** — lint -> build -> test -> migrate -> deploy.
4. **Log** — `nestjs-pino`, so'rov ID bilan; **parol/token loglanmaydi**.
5. **Sentry** — xatolik monitoringi.
6. **Backup** — PostgreSQL kunlik avtomatik zaxira.
7. **Yuklama testi** — kechqurun eng gavjum payt uchun.

---

## 4. Taxminiy muddat

| Faza | Mavzu | Kun |
|---|---|---|
| 0 | Poydevor | 1-2 |
| 1 | Auth + multi-tenancy | 2-3 |
| 2 | Obuna | 2-3 |
| 3 | Menyu | 2 |
| 4 | Zal/stol | 1-2 |
| 5 | **Mijoz QR oqimi** | 3-4 |
| 6 | **Real-time + push** | 3 |
| 7 | Order boshqaruvi | 3-4 |
| 8 | To'lovlar | 4-5 |
| 9 | Ombor | 4-5 |
| 10 | Xodim/davomat | 2-3 |
| 11 | Statistika | 3 |
| 12 | Test/deploy | 3-4 |
| | **Jami** | **~33-42 ish kuni (7-9 hafta)** |

### Eng qisqa ishlaydigan versiya (MVP)

Agar tezroq ko'rsatish kerak bo'lsa: **Faza 0 -> 1 -> 3 -> 4 -> 5 -> 6 -> 7**
(~15-20 kun). Bu QR-buyurtma + oshxona + ofitsiant oqimini beradi.
To'lov naqd bilan, ombor va statistika keyin qo'shiladi.

---

## 5. Muhim texnik qoidalar

1. **Narxga hech qachon clientdan ishonilmaydi** — har doim bazadan olinadi.
2. **Pul faqat `Decimal`** — `number` ga o'tkazilmaydi (yaxlitlash xatosi).
   JSON'da u **matn** bo'lib chiqadi va `Decimal.toJSON()` oxiridagi nollarni
   tashlaydi: `45.00` → `"45"`, `99.90` → `"99.9"`. Aniqlik yo'qolmaydi, lekin
   ekranga chiqarishda formatlash **frontend zimmasida** — API shartnomasida shuni
   yozib qo'yish kerak.
3. **Order + OrderItem + StockMovement — bitta `$transaction`** ichida.
4. **Har bir so'rov `branchId` bo'yicha filtrlanadi** — istisnosiz.
5. **Bir stolda bir vaqtda faqat bitta ochiq order.**
6. **To'lov callback'lari idempotent** — takroriy so'rov pulni ikki marta yozmaydi.
7. **Ombor qoldig'i faqat `StockMovement` orqali o'zgaradi.**
8. Barcha ro'yxat endpointlarida **pagination** majburiy.
