# EGM Lite Checklist — Login: nofaol hisob va vaqt orqali oshkorlik

**Vazifa:** email va PIN login javobidan uchta narsani bilib bo'lmasligi kerak:

- parol to'g'ri yoki noto'g'ri ekani;
- hisob faol yoki nofaol ekani;
- hisob umuman mavjudmi yoki yo'qmi.

Bu javob **matniga** ham, javob **vaqtiga** ham tegishli. Tanlangan variant:
B + C ([variantlar](./egm_lite_alternatives.md)).

**Qarorlar (foydalanuvchi bilan kelishilgan):**

- Nofaol xodim ham umumiy "noto'g'ri" xabarini ko'radi.
- `refresh` dagi `assertActive` va uning `"Hisobingiz faol emas."` xabari
  o'zgarmaydi.
- Kodni Claude fayllarga yozadi. Commit qilinmaydi: avval `git diff`
  foydalanuvchiga ko'rsatiladi.

## Review Baseline

- Starting commit: `c42c020cb9f7a2b202bc3ea0d7b83aa23f120223`
- Oldindan bor, vazifaga **aloqasiz** o'zgarishlar (review'ga kirmaydi):
  `src/modules/menu/category.service.ts` (M). Bu reja va variantlar fayli
  (`docs/egm/egm_lite_*.md`) — vazifaning o'z artefaktlari.
- Diff: `git diff c42c020 -- src/modules/auth` + yangi untracked spec fayllar.

## Change Targets

- [x] **[`src/modules/auth/hash.service.ts`](../../src/modules/auth/hash.service.ts)**
  — `compareWithDummy(plain): Promise<false>` metodi qo'shiladi.
  - U foydalanuvchi topilmaganda **xuddi shu narxdagi** bcrypt solishtiruvini
    bajaradi.
  - Soxta hash bir marta yasaladi: `BCRYPT_ROUNDS` bilan, tasodifiy matndan,
    `OnModuleInit` da `await` qilinib. Xato bo'lsa ilova ishga tushishda
    aniq yiqiladi (ushlanmagan reject bo'lmaydi), birinchi login esa hash
    yasalishini kutmaydi. Narxi: ishga tushish bir marta ~bcrypt-12 vaqtiga
    cho'ziladi. *(spec review [4])*
  - Soxta hash qattiq yozilgan literal emas, chunki `BCRYPT_ROUNDS` o'zgarsa
    literal undan orqada qolib ketardi.
  - Har doim `false` qaytaradi.
  - Sabab: bcrypt tafsiloti `HashService` dan tashqariga chiqmasligi kerak.

- [x] **[`src/modules/auth/auth.service.ts:34-56`](../../src/modules/auth/auth.service.ts) — `login`**
  - `user` yo'q bo'lsa yoki `user.password` bo'sh bo'lsa →
    `compareWithDummy(dto.password)` chaqiriladi, keyin umumiy 401.
  - Parol solishtiriladi. Natija `isMatch && user.isActive` bo'lmasa →
    `"Email yoki parol notoʻgʻri."`.
  - Ya'ni nofaol hisob ham bcrypt'dan to'liq o'tadi va xuddi shu xabarni
    oladi.

- [x] **[`src/modules/auth/auth.service.ts:77-98`](../../src/modules/auth/auth.service.ts) — `loginWithPin`**
  - `login` bilan bir xil sxema.
  - `user` yo'q bo'lsa yoki `pinCode` bo'sh bo'lsa →
    `compareWithDummy(dto.pinCode)`.
  - Nofaol hisob → `"Xodim yoki PIN-kod notoʻgʻri."`.

- [x] **[`src/modules/auth/auth.service.ts:158-162`](../../src/modules/auth/auth.service.ts) — `assertActive`**
  - Faqat `refresh` ishlatadi; xabari va o'zi o'zgarishsiz qoladi.
  - Metod ustiga izoh qo'shiladi: "login yo'llari buni ishlatmaydi — u yerda
    alohida xabar parol to'g'riligini oshkor qilardi". Bu kelajakda kimdir
    uni login'ga qaytarib qo'ymasligi uchun.

- [x] **[`src/modules/auth/auth.service.spec.ts`](../../src/modules/auth/auth.service.spec.ts) (yangi)**
  - `PrismaService`, `HashService`, `JwtService` va `ConfigService` mock
    qilinadi (`@nestjs/testing`).
  - Holatlar:
    1. `login`: nofaol hisob + **to'g'ri** parol → 401, xabar
       `"Email yoki parol notoʻgʻri."`, `refreshToken.create` chaqirilmaydi,
       `compareSecret` haqiqiy hash bilan **chaqirilgan**,
       `compareWithDummy` **chaqirilmagan** *(spec review [2])*.
    2. `login`: faol hisob + noto'g'ri parol → 401, xuddi shu xabar,
       `compareSecret` chaqirilgan.
    3. `login`: email topilmadi → 401, xuddi shu xabar,
       `compareWithDummy` **chaqirilgan**.
    4. `login`: email bor, `password` bo'sh (PIN xodim) → 401,
       `compareWithDummy` chaqirilgan.
    5. `login`: faol + to'g'ri → tokenlar qaytadi (asosiy oqim buzilmagani).
    6. `loginWithPin`: nofaol + to'g'ri PIN → 401
       `"Xodim yoki PIN-kod notoʻgʻri."`, `compareSecret` haqiqiy hash bilan
       chaqirilgan, `compareWithDummy` chaqirilmagan.
    7. `loginWithPin`: `userId` topilmadi → 401, `compareWithDummy`
       chaqirilgan.
    8. `loginWithPin`: noto'g'ri PIN → 401, xuddi shu xabar,
       `compareSecret` chaqirilgan.
    9. **Regressiya:** `refresh` nofaol hisobga hamon
       `"Hisobingiz faol emas."` beradi.
  - Run: `pnpm test -- src/modules/auth`

- [x] **[`src/modules/auth/hash.service.spec.ts`](../../src/modules/auth/hash.service.spec.ts) (yangi, kichik)**
  - `compareWithDummy` haqiqiy bcrypt bilan `false` qaytaradi.
  - U ishlatgan hash `$2b$12$` bilan boshlanadi, ya'ni narxi `BCRYPT_ROUNDS`
    ga teng. Usul: `jest.mock('bcrypt', ...)` haqiqiy modulni
    (`jest.requireActual`) o'rab, `compare` ni `jest.fn` qiladi; testda
    `compare` ning 2-argumenti tekshiriladi. `jest.spyOn` ishlatilmaydi:
    import shakliga qarab xususiyat qayta belgilanmasligi mumkin
    *(spec review [3])*.
  - Sabab: 3, 4 va 7-testlarda `HashService` mock qilingan, ya'ni soxta
    solishtiruvning haqiqiy narxini ular tekshirmaydi.

- [x] **[`src/modules/auth/README.md`](../../src/modules/auth/README.md)**
  - `:19` — `HashService` ro'yxatiga `compareWithDummy` *(spec review [6])*.
  - `:25` — invariant: login yo'llarida nofaol hisob umumiy 401 oladi
    (alohida xabar faqat `refresh` da qoladi).
  - Topilmagan foydalanuvchi uchun `compareWithDummy` qoidasi qo'shiladi.
  - `:40` — "hozircha `.spec.ts` yo'q" jumlasi olib tashlanadi
    *(spec review [6])*.

## Exec Notes

- Natija: `pnpm test -- src/modules/auth` — 2 suite, **10/10 o'tdi**;
  eslint, prettier va `tsc -p tsconfig.build.json --noEmit` toza.
- Mutatsion tekshiruv: `login` da `isActive` ni bcrypt'dan oldinga ko'chirish
  (spec review [2] dagi xato) 1-testni **yiqitdi**; kod asl holiga qaytarildi.
- Reja doirasida qilingan mexanik moslashuvlar (faqat spec fayllarda):
  - `/// <reference types="jest" />` — `tsconfig.json` dagi `types` ro'yxatida
    `jest` yo'q, shusiz `describe`/`expect` topilmaydi.
  - `auth.service.spec.ts` da `jest.mock('@nestjs/config')` va
    `jest.mock('@nestjs/jwt')` stub'lari — ikkala paket (v12) faqat ESM,
    joriy jest sozlamasi `node_modules` dagi ESM'ni o'girmaydi.
  - `hash.service.spec.ts` dagi `compare` aniq imzoli wrapper bilan o'raldi
    (`no-misused-promises`: callback overload).
- **Reja doirasidan tashqari, hal qilinmagan (foydalanuvchi qarori):**
  `tsconfig.json` `types` ga `jest` qo'shish va jest sozlamasiga ESM
  transform qo'shish — keyingi har bir spec shu ikki muammoga uriladi.

## Diff Review Fixes

- [x] **[`src/modules/auth/auth.service.spec.ts`](../../src/modules/auth/auth.service.spec.ts)**
  — `compareWithDummy` haqiqatan **kutilishini** tekshirish *(diff review [1], P3)*.
  - Muammo: `await` olib tashlansa, "topilmadi" javobi bcrypt'ni kutmay
    qaytadi, ya'ni vaqt orqali oshkorlik qaytadi. 3/4/7-testlar esa o'tib
    ketaveradi: mock darhol resolve bo'ladi. `no-floating-promises` esa
    faqat `warn` (`eslint.config.mjs:30`).
  - Yechim: `expectWaitsForDummy` yordamchisi.
    1. `compareWithDummy` qo'lda resolve qilinadigan promise qaytaradi.
    2. `Promise.race` + bitta `setImmediate` bilan login hali settle
       bo'lmaganini tekshiradi.
    3. Promise resolve qilinadi va 401 kutiladi.
  - Testlar vaqtga (ms) bog'liq emas.
  - Tekshiruv: `await` ni ataylab olib tashlab (mutatsiya), 3/4/7-testlar
    yiqilishini ko'rish.

- Natija: 10/10 o'tdi. Mutatsiya — ikkala `await compareWithDummy` ni `void`
  ga almashtirish — 3/4/7-testlarni **yiqitdi**, kod asl holiga qaytarildi.

**Diff Review Status:** fix applied, user approved commit.

## Deferred Empirical Tests

- **[⏳ ACK]** Javob vaqti bir xilligini unit-test o'lchamaydi (u beqaror
  bo'lardi). Unit-testlar faqat bcrypt **chaqirilganini** tekshiradi.
  O'lchov qo'lda qilinadi:
  1. Ilovani ishga tushirish.
  2. **Limit:** login'dagi `@Throttle(LOGIN_THROTTLE)` (5/daq,
     `auth.controller.ts:21`) route darajasida turadi; `.env` dagi
     `THROTTLE_LIMIT` uni **o'zgartirmaydi** *(spec review [1])*. Shuning
     uchun har holat uchun 5 tadan so'rov, partiyalar orasida 60 soniya
     kutish. Koddagi limitni vaqtincha o'zgartirish ishlatilmaydi — u
     diff'ga tushib qolishi mumkin.
  3. Holatlar *(spec review [5])*:
     - `POST /auth/login`: mavjud bo'lmagan email; PIN xodimning emaili
       (`password` bo'sh); nofaol hisob; faol hisob + noto'g'ri parol;
       solishtirish uchun asos — to'g'ri ma'lumot.
     - `POST /auth/login-pin`: topilmagan `userId`; nofaol xodim;
       noto'g'ri PIN; asos — to'g'ri PIN.
  4. Kutilgan natija: har endpoint ichida rad etish holatlarining p50 lari
     bir xil tartibda (~bcrypt-12 vaqti).

## Unverified Blind-Spot Risks

- **[⚠️ UNVERIFIED]** Ko'p sonli soxta so'rovlar protsessorni bcrypt bilan
  band qilishi mumkin. Hozir bu `@Throttle` (5/daq, IP bo'yicha) bilan
  cheklangan, lekin ko'p IP'dan keladigan hujumga qarshi chora shu
  o'zgarishda yo'q.

## Pre-Review Exclusions

- `GET /auth/branches/:branchId/staff` ochiq endpoint. U xodimlar
  ismlarini allaqachon ko'rsatadi, PIN oqimidagi enumeratsiya himoyasi
  shuning uchun cheklangan. Bu loyiha dizayni (planshet tanlash ekrani),
  shu vazifaga kirmaydi.
- Login `Tenant.isActive` (bloklangan restoran) ni tekshirmaydi. Bu
  alohida masala.
- `CLAUDE.md` dagi "birorta `.spec.ts` yo'q" jumlasi eskiradi. Uni
  yangilash foydalanuvchining hujjat commit'iga qoldiriladi.

---

### 🔍 Assumption Lifecycle Legend:

- `[⚠️ UNVERIFIED]`: Siloed external contract. Requires indisputable evidence to verify.
- `[⏳ ACK]`: Acknowledged assumption. Factual evidence unavailable; risk accepted and opaque-box empirical test strictly scheduled.
