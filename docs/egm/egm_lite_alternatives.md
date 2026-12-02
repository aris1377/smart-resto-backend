# Login: nofaol hisob javobi — variantlar

> **BLUF:** B variantini tavsiya qilaman. Hozirgi tartib saqlanadi (avval parol
> solishtiriladi), lekin nofaol hisob uchun "parol noto'g'ri" bilan **bir xil**
> javob qaytadi. Shunda javob matni ham, javob vaqti ham parol to'g'ri yoki
> noto'g'ri ekanini oshkor qilmaydi. Buning narxi: haqiqiy nofaol xodim nega
> kira olmayotganini bilmaydi, sababini administrator aytadi.

---

## Hozirgi holat

[`auth.service.ts:34-56`](../../src/modules/auth/auth.service.ts) va
[`:77-98`](../../src/modules/auth/auth.service.ts) da tekshiruv tartibi
quyidagicha:

1. Foydalanuvchi topilmasa → umumiy 401 javobi, **bcrypt ishlamaydi**.
2. Parol noto'g'ri → umumiy 401.
3. Parol to'g'ri, lekin hisob nofaol → `"Hisobingiz faol emas."`

3-qadam muammo tug'diradi: javobdan "bu nofaol hisobning paroli to'g'ri"
degan ma'lumotni bilib olish mumkin.

## Alternatives Considered

### A. So'zma-so'z: `isActive` ni parol solishtirishdan **oldin** tekshirish

Bu variantning ikki ko'rinishi bor, ikkalasi ham muammoli.

**A1. Alohida xabar qoldiriladi.** Bunda holat hozirgidan **yomonroq**
bo'ladi. Parolni bilmagan odam ham, faqat email'ni yuborib, "bu hisob mavjud
va nofaol" ekanini bilib oladi. Hozir bu ma'lumotni olish uchun hech
bo'lmaganda parolni bilish kerak.

**A2. Umumiy xabar qaytariladi, lekin bcrypt'siz, darhol.** Matn bir xil
bo'ladi, lekin vaqt farqi qoladi:

- nofaol hisobga javob ~1 ms da keladi;
- faol hisobga javob bcrypt-12 tufayli ~200 ms da keladi (bu raqam taxmin,
  o'lchanmagan).

Ya'ni bu variant xabardagi oshkorlikni vaqtdagi oshkorlikka almashtiradi
xolos.

### B. Parol avval solishtiriladi, nofaol hisobga umumiy 401 (tavsiya)

- Tartib o'zgarmaydi: bcrypt har doim bir xil ishni bajaradi.
- `assertActive` login yo'llarida `"Email yoki parol notoʻgʻri."` (PIN
  uchun `"Xodim yoki PIN-kod notoʻgʻri."`) xabarini beradi.
- `refresh` dagi `assertActive` o'zgarmaydi. U yerda token egasi allaqachon
  ma'lum, shuning uchun alohida xabar hech narsani oshkor qilmaydi.
- **Narxi:** haqiqiy nofaol xodim "parol noto'g'ri" xabarini ko'radi.

### C. B + mavjud bo'lmagan foydalanuvchi uchun "soxta" bcrypt

- 1-qadamdagi vaqt farqini ham yopadi: hozir mavjud bo'lmagan email'ga javob
  bcrypt'siz, tez qaytadi. Ya'ni **email ro'yxatini vaqt orqali aniqlash**
  hozirning o'zida mumkin.
- Bu so'ralgan vazifadan kengroq. Lekin u aynan "javob hech narsani oshkor
  qilmasin" degan qoidaning o'zi.
- **Narxi:** har bir muvaffaqiyatsiz urinish ~200 ms protsessor vaqtini oladi.
  Login'da daqiqasiga 5 ta urinish limiti (`@Throttle`) borligi uchun xavf
  kichik.
