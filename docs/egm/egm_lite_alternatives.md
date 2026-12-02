# Test muhiti: jest ESM paketlarni qanday o'qisin — variantlar

> **BLUF:** B variantini tavsiya qilaman: `node_modules` dagi ESM paketlarni
> babel o'giradi, loyihaning TypeScript sozlamalariga tegilmaydi. Shunda
> production kodi testda ham aynan production'dagidek kompilyatsiya qilinadi.
> Narxi — 3 ta yangi devDependency.
>
> Agar yangi paket qo'shishni istamasangiz, C variant ham to'g'ri. Unda
> `esModuleInterop` butun loyihada yoqiladi va production build ham o'zgaradi
> (tahlil pastda, xavf past).
>
> A variant **rad etiladi**.

---

## Tekshirilgan faktlar (2026-12-02, tajriba scratchpad'da)

- **Qaysi paketlar ESM:** `@nestjs/config` 12, `@nestjs/jwt` 12 va
  `@nestjs/passport` 12 — `"type": "module"`. Jest 30 ularni
  `require` qila olmaydi: `SyntaxError: Unexpected token 'export'`.
- **ts-jest bilan o'girish ishlaydi, lekin shart bilan.** Buning uchun
  `transformIgnorePatterns` + `allowJs` kerak. Haqiqiy `ConfigService` va
  `JwtService` (sign/verify) faqat **`esModuleInterop: true` bilan**
  ishladi.
  - `false` bo'lsa xato beradi:
    `TypeError: Cannot read properties of undefined (reading 'TokenExpiredError')`.
  - Sababi: `@nestjs/jwt` ichida `import jsonwebtoken from 'jsonwebtoken'`
    yozilgan, `jsonwebtoken` esa CJS paket.
- **Loyihaning `tsconfig.json` ida** `esModuleInterop` yo'q (ya'ni
  `false`). Production'da bu muammo chiqmaydi: Node 22 ESM'ni o'zi
  yuklaydi va CJS default importni to'g'ri hal qiladi.
- **Babel'ning holati.** `@babel/core` 7.29.7 va `babel-jest` 30.4.1
  jest'ning tranzitiv bog'liqligi sifatida bor, lekin pnpm ularni loyiha
  ildiziga chiqarmagan. `@babel/plugin-transform-modules-commonjs` umuman
  yo'q.

## Alternatives Considered

### A. Faqat testlar uchun `tsconfig.spec.json` da `esModuleInterop: true` — rad etiladi

- Tajribada ishladi.
- Lekin loyihaning **o'z** TS kodi testda bir xil, production'da boshqacha
  kompilyatsiya qilinadi. Masalan, default import CJS modulga ishora qilsa,
  testda u ishlaydi, production'da esa `undefined` bo'ladi.
- Ya'ni testlar o'tadi, prod esa yiqiladi. Test infratuzilmasi aynan shu
  holatning oldini olishi kerak.

### B. `node_modules` ESM uchun `babel-jest`, `src` uchun ts-jest o'zgarishsiz (tavsiya)

- Jest sozlamasida ikkita transform bo'ladi:
  - `^.+\.ts$` → ts-jest (hozirgidek, `tsconfig.json` bilan);
  - `^.+\.js$` → babel-jest, faqat
    `@babel/plugin-transform-modules-commonjs` plagini bilan.
- `transformIgnorePatterns` faqat `@nestjs/(config|jwt|passport)` ni
  o'tkazadi.
- Babel CJS default importni `_interopRequireDefault` bilan hal qiladi,
  ya'ni `jsonwebtoken` muammosi chiqmaydi. Loyiha TS sozlamalariga
  tegilmaydi.
- **Narxi:**
  - `pnpm add -D babel-jest @babel/core @babel/plugin-transform-modules-commonjs`
    — tarmoqdan yuklanadi va `pnpm-lock.yaml` o'zgaradi;
  - ikkinchi transform zanjiri paydo bo'ladi.
- **[⚠️ UNVERIFIED]:** paketlarni o'rnatmasdan sinab bo'lmadi. Exec
  bosqichida birinchi qadam — shu tajriba. U o'tmasa, to'xtab C ga o'tishni
  so'rayman.

### C. `esModuleInterop: true` butun loyihada + `allowJs` faqat ts-jest uchun

- Test va prod bir xil kompilyatsiya qilinadi, yangi paket kerak emas.
  Tajribada transform shu sozlama bilan ishladi.
- **Narxi: production emit o'zgaradi.** Ta'sirlanadigan importlar tekshirildi:
  - `import * as` — `joi`, `bcrypt`, `qrcode` (`src` va `prisma/seed.ts`).
    Hammasi obyekt sifatida ishlatiladi (`Joi.object`, `bcrypt.hash`,
    `QRCode.toBuffer`), chaqiriladigan funksiya sifatida emas. Ya'ni
    `__importStar` ularni buzmaydi.
  - default import — `ioredis`, `helmet`. Ikkalasi hozir `.default` orqali
    prod'da ishlayapti, `__importDefault` esa `__esModule` bo'lsa modulni
    o'zgartirmaydi.
- **Tekshiruv:** `pnpm build` + ilovani ishga tushirish. Ishga tushirish
  Redis va Postgres'ni talab qiladi **[⏳ ACK]**.
