import { Injectable, OnModuleInit } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';

const BCRYPT_ROUNDS = 12;
const REFRESH_TOKEN_BYTES = 32;
const DUMMY_SECRET_BYTES = 16;

@Injectable()
export class HashService implements OnModuleInit {
  /**
   * Foydalanuvchi topilmaganda solishtiriladigan hash. Narxi haqiqiy hash
   * bilan bir xil (`BCRYPT_ROUNDS`), shuning uchun javob vaqti "bunday
   * foydalanuvchi yoʻq" ekanini oshkor qilmaydi. Literal emas, ishga
   * tushishda yasaladi — raundlar soni oʻzgarsa ortda qolib ketmasin.
   */
  private dummyHash: string;

  // Ishga tushishda await qilinadi: xato boʻlsa ilova shu yerda aniq
  // yiqiladi, birinchi login esa hash yasalishini kutib qolmaydi
  async onModuleInit(): Promise<void> {
    this.dummyHash = await bcrypt.hash(
      randomBytes(DUMMY_SECRET_BYTES).toString('hex'),
      BCRYPT_ROUNDS,
    );
  }

  /** Parol va PIN uchun — sekin, tuzli */
  hashSecret(plain: string): Promise<string> {
    return bcrypt.hash(plain, BCRYPT_ROUNDS);
  }

  compareSecret(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  /** Foydalanuvchi topilmaganda: `compareSecret` bilan bir xil vaqt oladi, natija har doim `false` */
  async compareWithDummy(plain: string): Promise<false> {
    await bcrypt.compare(plain, this.dummyHash);
    return false;
  }

  /** Refresh token uchun — 256 bitli tasodifiy satr */
  generateRefreshToken(): string {
    return randomBytes(REFRESH_TOKEN_BYTES).toString('hex');
  }

  /** Refresh token uchun — tez, tuzsiz, qidirsa bo'ladigan */
  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
