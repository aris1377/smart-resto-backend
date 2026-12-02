/// <reference types="jest" />
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { Role, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthService } from './auth.service';
import { HashService } from './hash.service';

// @nestjs/config va @nestjs/jwt 12-versiyasi faqat ESM, joriy jest sozlamasi esa
// node_modules'dagi ESM'ni oʻgirmaydi. Ikkala servis baribir mock — bu yerda
// faqat DI token sifatida klass kerak (jest.mock importlardan yuqoriga koʻtariladi)
jest.mock('@nestjs/config', () => ({ ConfigService: class ConfigService {} }));
jest.mock('@nestjs/jwt', () => ({ JwtService: class JwtService {} }));

const INVALID_EMAIL_LOGIN = 'Email yoki parol notoʻgʻri.';
const INVALID_PIN_LOGIN = 'Xodim yoki PIN-kod notoʻgʻri.';

const PASSWORD_HASH = '$2b$12$password-hash';
const PIN_HASH = '$2b$12$pin-hash';

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    tenantId: 10,
    branchId: 20,
    name: 'Test',
    phone: null,
    email: 'owner@test.uz',
    password: PASSWORD_HASH,
    pinCode: null,
    role: Role.OWNER,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('AuthService', () => {
  let service: AuthService;

  const prisma = {
    user: { findUnique: jest.fn() },
    refreshToken: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };
  const hash = {
    compareSecret: jest.fn(),
    compareWithDummy: jest.fn(),
    generateRefreshToken: jest.fn(),
    hashRefreshToken: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    hash.compareWithDummy.mockResolvedValue(false);
    hash.generateRefreshToken.mockReturnValue('refresh-token');
    hash.hashRefreshToken.mockReturnValue('refresh-token-hash');

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: HashService, useValue: hash },
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn().mockResolvedValue('access-token') },
        },
        {
          provide: ConfigService,
          useValue: { getOrThrow: jest.fn().mockReturnValue(7) },
        },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  /** Xato 401 ekanini va matni aynan kutilgani ekanini tekshiradi */
  async function expectUnauthorized(
    promise: Promise<unknown>,
    message: string,
  ) {
    await expect(promise).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(promise).rejects.toThrow(message);
  }

  /**
   * Soxta bcrypt haqiqatan kutilishini tekshiradi: `compareWithDummy` oldidan
   * `await` olib tashlansa, "topilmadi" javobi bcrypt'ni kutmay qaytib, vaqt
   * orqali oshkorlik qaytadi. Mock darhol resolve boʻlgani uchun oddiy
   * `toHaveBeenCalled` buni sezmaydi — shuning uchun promise qoʻlda boshqariladi.
   */
  async function expectWaitsForDummy(
    run: () => Promise<unknown>,
    message: string,
  ) {
    let releaseDummy: () => void = () => undefined;
    hash.compareWithDummy.mockReturnValue(
      new Promise<false>((resolve) => {
        releaseDummy = () => resolve(false);
      }),
    );

    const pending = run();
    const settledEarly = await Promise.race([
      pending.then(
        () => true,
        () => true,
      ),
      // Barcha mikrotasklar (findUnique va h.k.) shu yerdan oldin tugaydi
      new Promise<false>((resolve) => setImmediate(() => resolve(false))),
    ]);
    expect(settledEarly).toBe(false);

    releaseDummy();
    await expectUnauthorized(pending, message);
  }

  describe('login (email + parol)', () => {
    const dto = { email: 'owner@test.uz', password: 'secret123' };

    it("nofaol hisob + to'g'ri parol — umumiy xabar, bcrypt haqiqiy hash bilan ishlaydi", async () => {
      prisma.user.findUnique.mockResolvedValue(makeUser({ isActive: false }));
      hash.compareSecret.mockResolvedValue(true);

      await expectUnauthorized(service.login(dto), INVALID_EMAIL_LOGIN);

      // Nofaollik solishtiruvdan oldin tekshirilsa, javob vaqti hisob holatini oshkor qilardi
      expect(hash.compareSecret).toHaveBeenCalledWith(
        dto.password,
        PASSWORD_HASH,
      );
      expect(hash.compareWithDummy).not.toHaveBeenCalled();
      expect(prisma.refreshToken.create).not.toHaveBeenCalled();
    });

    it("faol hisob + noto'g'ri parol — xuddi shu xabar", async () => {
      prisma.user.findUnique.mockResolvedValue(makeUser());
      hash.compareSecret.mockResolvedValue(false);

      await expectUnauthorized(service.login(dto), INVALID_EMAIL_LOGIN);

      expect(hash.compareSecret).toHaveBeenCalledWith(
        dto.password,
        PASSWORD_HASH,
      );
      expect(prisma.refreshToken.create).not.toHaveBeenCalled();
    });

    it('email topilmadi — xuddi shu xabar, soxta bcrypt bajariladi', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expectWaitsForDummy(() => service.login(dto), INVALID_EMAIL_LOGIN);

      expect(hash.compareWithDummy).toHaveBeenCalledWith(dto.password);
      expect(hash.compareSecret).not.toHaveBeenCalled();
    });

    it("email bor, lekin paroli yo'q (PIN xodim) — soxta bcrypt bajariladi", async () => {
      prisma.user.findUnique.mockResolvedValue(
        makeUser({ password: null, pinCode: PIN_HASH, role: Role.WAITER }),
      );

      await expectWaitsForDummy(() => service.login(dto), INVALID_EMAIL_LOGIN);

      expect(hash.compareWithDummy).toHaveBeenCalledWith(dto.password);
      expect(hash.compareSecret).not.toHaveBeenCalled();
    });

    it("faol hisob + to'g'ri parol — tokenlar qaytadi", async () => {
      prisma.user.findUnique.mockResolvedValue(makeUser());
      hash.compareSecret.mockResolvedValue(true);

      const result = await service.login(dto);

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
      expect(result.user).not.toHaveProperty('password');
      expect(prisma.refreshToken.create).toHaveBeenCalledTimes(1);
      expect(hash.compareWithDummy).not.toHaveBeenCalled();
    });
  });

  describe('loginWithPin', () => {
    const dto = { userId: 5, pinCode: '1234' };
    const pinUser = (overrides: Partial<User> = {}) =>
      makeUser({
        id: 5,
        email: null,
        password: null,
        pinCode: PIN_HASH,
        role: Role.WAITER,
        ...overrides,
      });

    it("nofaol xodim + to'g'ri PIN — umumiy xabar, bcrypt haqiqiy hash bilan ishlaydi", async () => {
      prisma.user.findUnique.mockResolvedValue(pinUser({ isActive: false }));
      hash.compareSecret.mockResolvedValue(true);

      await expectUnauthorized(service.loginWithPin(dto), INVALID_PIN_LOGIN);

      expect(hash.compareSecret).toHaveBeenCalledWith(dto.pinCode, PIN_HASH);
      expect(hash.compareWithDummy).not.toHaveBeenCalled();
      expect(prisma.refreshToken.create).not.toHaveBeenCalled();
    });

    it('xodim topilmadi — xuddi shu xabar, soxta bcrypt bajariladi', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expectWaitsForDummy(
        () => service.loginWithPin(dto),
        INVALID_PIN_LOGIN,
      );

      expect(hash.compareWithDummy).toHaveBeenCalledWith(dto.pinCode);
      expect(hash.compareSecret).not.toHaveBeenCalled();
    });

    it("noto'g'ri PIN — xuddi shu xabar", async () => {
      prisma.user.findUnique.mockResolvedValue(pinUser());
      hash.compareSecret.mockResolvedValue(false);

      await expectUnauthorized(service.loginWithPin(dto), INVALID_PIN_LOGIN);

      expect(hash.compareSecret).toHaveBeenCalledWith(dto.pinCode, PIN_HASH);
      expect(prisma.refreshToken.create).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    it("nofaol hisob — alohida xabar o'zgarmagan (regressiya)", async () => {
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 1,
        revokedAt: null,
        expiresAt: new Date(Date.now() + 60_000),
        user: makeUser({ isActive: false }),
      });

      await expectUnauthorized(
        service.refresh({ refreshToken: 'refresh-token' }),
        'Hisobingiz faol emas.',
      );

      expect(prisma.refreshToken.update).not.toHaveBeenCalled();
    });
  });
});
