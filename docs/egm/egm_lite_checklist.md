# EGM Lite Checklist — Test muhiti: ESM paketlar va jest tiplari

**Vazifa:** jest `node_modules` dagi ESM paketlarni (`@nestjs/config`,
`@nestjs/jwt`, `@nestjs/passport` — v12, `"type": "module"`) o'qiy olsin
va spec fayllar `describe`/`expect` tiplarini o'zi topsin. Shunda keyingi
har bir spec `jest.mock` stub'lari va `/// <reference types="jest" />`
siz yoziladi.

Tanlangan variant: **B** ([variantlar](./egm_lite_alternatives.md)).

**Qarorlar (foydalanuvchi bilan kelishilgan):**

- `node_modules` dagi `.js` ni **faqat babel** o'giradi; loyihaning `.ts`
  kodi ts-jest + `tsconfig.json` bilan, production'dagidek qoladi.
- O'tkaziladigan ro'yxat: `@nestjs/(config|jwt|passport)`.
  `@nestjs/passport` hozirgi spec'larda ishlatilmaydi, lekin
  `jwt.strategy.ts` uchun spec yozilganda shu muammoga uriladi.
- `jest` tiplari `tsconfig.json` ga qo'shiladi, `tsconfig.build.json` esa
  ularni production build'dan **chiqarib tashlaydi**.
- `CLAUDE.md` dagi test haqidagi **uchala** joy yangilanadi.
- Kodni Claude fayllarga yozadi. Commit qilinmaydi: avval `git diff`
  foydalanuvchiga ko'rsatiladi.

## Review Baseline

- Starting commit: `0d2788e83b5a5e0e8aea7f53bc7bfe8c43d39c0b`
- Oldindan bor, vazifaga **aloqasiz** o'zgarish (review'ga kirmaydi):
  `src/modules/menu/category.service.ts` (M).
- Vazifaning o'z artefaktlari: `docs/egm/egm_lite_alternatives.md`,
  `docs/egm/egm_lite_checklist.md`. Login vazifasining eski checklist'i
  `0d2788e` da saqlangan, bu fayl uning ustiga yozildi.
- Diff: `git diff 0d2788e -- package.json pnpm-lock.yaml tsconfig.json tsconfig.build.json src/modules/auth CLAUDE.md`

## Change Targets

- [x] **1. Tajriba — devDependency'lar ([`package.json`](../../package.json), `pnpm-lock.yaml`)**
  - `pnpm add -D babel-jest@^30 @babel/core@^7 @babel/plugin-transform-modules-commonjs@^7`
  - `babel-jest` major versiyasi jest bilan bir xil bo'lishi shart (30).
    `node_modules/.pnpm` da `babel-jest@30.4.1` va `@babel/core@7.29.7`
    tranzitiv bor, lekin ildizga chiqarilmagan; plagin umuman yo'q.
  - Tarmoqdan yuklanadi, `pnpm-lock.yaml` o'zgaradi.
  - **To'xtash nuqtasi:** 2-bandni qo'llab 7-banddagi smoke-test o'tmasa,
    davom etilmaydi — foydalanuvchidan C variantga o'tishni so'rayman.

- [x] **2. [`package.json`](../../package.json) — `jest` bo'limi**
  - `transform` ikkiga bo'linadi:
    - `"^.+\\.ts$": "ts-jest"` — hozirgidek;
    - `"^.+\\.js$": ["babel-jest", { "plugins": ["@babel/plugin-transform-modules-commonjs"] }]`.
  - Babel sozlamasi **inline**, alohida `babel.config.js` yo'q: u faqat
    jest'ga tegishli, loyiha ildizida ortiqcha fayl paydo bo'lmaydi.
  - `transformIgnorePatterns`:
    `["/node_modules/(?!\\.pnpm|@nestjs/(config|jwt|passport)/)"]`.
    - Nega `\\.pnpm` ham: pnpm'da haqiqiy yo'l
      `node_modules/.pnpm/<paket@ver>/node_modules/@nestjs/jwt/...`.
      Birinchi `node_modules/` dan keyin `.pnpm` turadi — u o'tkaziladi,
      qaror ikkinchi `node_modules/` da, paket nomi bo'yicha qabul qilinadi.
    - Boshqa paketlar (`rxjs`, `jsonwebtoken`, ...) ikkinchi `node_modules/`
      da mos keladi va o'girilmaydi — tezlik saqlanadi.
  - Bu yo'l `collectCoverageFrom` ga ta'sir qilmaydi (`rootDir: "src"`).

- [x] **3. [`tsconfig.json:10`](../../tsconfig.json) — `types`**
  - `["node", "express", "multer", "jest"]`.
  - ESLint `projectService` orqali shu faylni o'qiydi, ya'ni lint ham
    spec'larda `describe`/`expect` ni taniydi.

- [x] **4. [`tsconfig.build.json`](../../tsconfig.build.json) — jest'ni chiqarish**
  - `"compilerOptions": { "types": ["node", "express", "multer"] }`.
  - `types` meros bilan **qo'shilmaydi, almashtiriladi** — shuning uchun
    ro'yxat to'liq takrorlanadi. Kamchilik: `tsconfig.json` ga yangi tip
    qo'shilsa, bu yerga ham qo'shish kerak.
  - Nega: build `**/*spec.ts` ni allaqachon chiqaradi, lekin global
    `describe`/`jest` tiplari qolsa, production kodida tasodifan yozilgan
    `jest.fn()` kompilyatsiyadan o'tib, faqat ishga tushganda yiqilardi.
    Endi `nest build` uni darhol rad etadi.

- [x] **5. [`src/modules/auth/auth.service.spec.ts:1,11-15`](../../src/modules/auth/auth.service.spec.ts)**
  - `/// <reference types="jest" />` olib tashlanadi.
  - `jest.mock('@nestjs/config', ...)`, `jest.mock('@nestjs/jwt', ...)` va
    ularning 3 qatorli izohi olib tashlanadi. Testlar baribir
    `useValue` mock'larini ishlatadi — endi DI token haqiqiy klass bo'ladi.
  - Bu B ishlashining asosiy isboti: stub'larsiz suite ESM importlarida
    yiqilmasligi kerak.

- [x] **6. [`src/modules/auth/hash.service.spec.ts:1`](../../src/modules/auth/hash.service.spec.ts)**
  - `/// <reference types="jest" />` olib tashlanadi. `jest.mock('bcrypt', ...)`
    qoladi — u vaqtinchalik yechim emas, testning o'z usuli.

- [x] **7. Smoke-test (vaqtinchalik, commit qilinmaydi)**
  - `src/__esm-smoke.spec.ts`:
    - haqiqiy `JwtService` bilan `sign` → `verifyAsync` — `jsonwebtoken`
      default importi (variantlardagi `TokenExpiredError` xatosi) shu yerda
      tekshiriladi;
    - haqiqiy `ConfigService.get`;
    - `PassportStrategy` importi `undefined` emas.
  - Ishlatiladi va **o'chiriladi**; `git status` da qolmagani tekshiriladi.

- [x] **8. [`CLAUDE.md`](../../CLAUDE.md) — uchala joy**
  - `:23` — `pnpm test  # jest (hozircha birorta .spec.ts yo'q)` →
    izoh `# jest` ga qisqaradi.
  - `:47-51` — jest paragrafiga qo'shiladi: ikki transform (`.ts` →
    ts-jest, `node_modules` ESM → babel-jest), `transformIgnorePatterns`
    ro'yxati va **yangi ESM paket qo'shilsa shu ro'yxatga kiritish** qoidasi;
    jest tiplari `tsconfig.json` da, build'dan chiqarilgan.
  - `:644` — "Birorta `.spec.ts` yozilmagan" → faqat `auth` modulida
    spec bor; `test/jest-e2e.json` hali yo'q (Faza 12).

## Verification

- `pnpm test -- src/modules/auth` — 2 suite, **10/10**.
- 7-banddagi smoke-test o'tadi, keyin o'chiriladi.
- **Mutatsiya:** babel transformini (`"^.+\\.js$"` qatorini) vaqtincha
  olib tashlash → `auth.service.spec.ts` `Unexpected token 'export'` bilan
  yiqilishi kerak. Keyin asl holiga qaytariladi.
- **Mutatsiya:** `tsconfig.build.json` dagi override bor holda biror
  `src/*.ts` (spec emas) ga `jest.fn()` yozib `tsc -p tsconfig.build.json --noEmit`
  → xato berishi kerak. Keyin qaytariladi.
- `pnpm build` toza, `dist/main.js` joyida (`dist/src/` ga surilmagan).
- `pnpm lint` (o'zgargan fayllar) va `prettier --check` toza.

## Exec Notes

- Versiya avval tekshirildi: loyihada `jest` **30.4.2** -> o'rnatildi
  `babel-jest` **30.4.1** (bir xil major), `@babel/core` 7.29.7,
  `@babel/plugin-transform-modules-commonjs` 7.29.16.
- Smoke-test (`src/__esm-smoke.spec.ts`) **3/3**: haqiqiy `JwtService`
  sign -> verifyAsync (boshqa sir bilan rad etadi), `ConfigService.get`,
  `PassportStrategy` importi. Keyin o'chirildi.
- `pnpm test` — 2 suite, **10/10** (stub'lar va `/// <reference>` siz).
- Mutatsiya 1: babel transformisiz (scratchpad'dagi alohida config,
  `package.json` ga tegilmadi) `auth.service.spec.ts` ->
  `SyntaxError: Unexpected token 'export'` — **yiqildi**.
- Mutatsiya 2: vaqtinchalik `src/__mut.ts` da `jest.fn()` ->
  `tsc -p tsconfig.build.json` `TS2304: Cannot find name 'jest'` beradi,
  `tsconfig.json` bilan esa o'tib ketadi — override ishlayapti. Fayl
  o'chirildi.
- `pnpm build` toza, `dist/main.js` joyida, `dist/src/` yo'q.
- Lint: `pnpm lint` **ishlatilmadi** — u `--fix` bilan commit qilinmagan
  `category.service.ts` ni o'zgartirardi. O'rniga o'sha glob + `prisma/seed.ts`
  `--fix` siz, oldin va keyin: natija **bir xil**, oldindan bor 5 ta
  prettier xatosi (seed.ts 4, category.service.ts 1), yangisi yo'q.
- Prettier: `tsconfig.json` dagi ogohlantirish oldindan bor (`HEAD` da
  fayl oxirida yangi qator yo'q), tegilmadi. Qolgan o'zgargan fayllar toza.

## Unverified Blind-Spot Risks

- **[⚠️ UNVERIFIED]** B paketlar o'rnatilmasdan sinab ko'rilmagan
  (variantlar faylidagi xuddi shu belgi). 1-banddagi to'xtash nuqtasi shu
  uchun.
- **[⚠️ UNVERIFIED]** `@nestjs/*` paketlari v12 ichida boshqa ESM-only
  paketni import qilsa (tranzitiv), u ham ro'yxatga kirishi kerak bo'ladi.
  Smoke-test buni uchala paket uchun ko'rsatadi; boshqa paketlar uchun —
  ular spec'da birinchi marta import qilinganda.

## Pre-Review Exclusions

- `test:e2e` va `test/jest-e2e.json` — Faza 12.
- `tsconfig.json` strict rejimi — bu vazifaga kirmaydi.
- `test:debug` skripti (`ts-node/register`) babel transformidan
  foydalanmaydi — o'zgartirilmaydi, sinalmaydi.

---

### 🔍 Assumption Lifecycle Legend:

- `[⚠️ UNVERIFIED]`: Siloed external contract. Requires indisputable evidence to verify.
- `[⏳ ACK]`: Acknowledged assumption. Factual evidence unavailable; risk accepted and opaque-box empirical test strictly scheduled.
