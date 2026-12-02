/// <reference types="jest" />
import * as bcrypt from 'bcrypt';
import { HashService } from './hash.service';

// Haqiqiy bcrypt ishlaydi, faqat `compare` ga qanday hash berilganini koʻrish uchun oʻraladi.
// jest.spyOn emas: import shakliga qarab xususiyatni qayta belgilab boʻlmasligi mumkin
jest.mock('bcrypt', () => {
  const actual = jest.requireActual<typeof import('bcrypt')>('bcrypt');
  return {
    ...actual,
    // Callback overload'i emas, aynan Promise varianti oʻraladi
    compare: jest.fn((plain: string, hash: string) =>
      actual.compare(plain, hash),
    ),
  };
});

const compareMock = bcrypt.compare as unknown as jest.Mock<
  Promise<boolean>,
  [string, string]
>;

describe('HashService.compareWithDummy', () => {
  it('haqiqiy parol bilan bir xil narxdagi bcrypt bajaradi va har doim false qaytaradi', async () => {
    const service = new HashService();
    await service.onModuleInit();

    await expect(service.compareWithDummy('istalgan-parol')).resolves.toBe(
      false,
    );

    expect(compareMock).toHaveBeenCalledTimes(1);
    const [plain, usedHash] = compareMock.mock.calls[0];
    expect(plain).toBe('istalgan-parol');
    // $2b$12$ — narx BCRYPT_ROUNDS (12) ga teng, ya'ni vaqt haqiqiy solishtiruv bilan bir xil
    expect(usedHash).toMatch(/^\$2b\$12\$/);
  });
});
