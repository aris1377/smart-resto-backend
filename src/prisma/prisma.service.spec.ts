import { Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  let service: PrismaService;
  let errorLog: jest.SpyInstance;

  beforeEach(() => {
    service = new PrismaService();
    jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    errorLog = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('onModuleInit', () => {
    it('baza ulanmasa asl xatoni qayta tashlaydi va logga yozadi', async () => {
      const connectionError = new Error("Can't reach database server");
      jest.spyOn(service, '$connect').mockRejectedValue(connectionError);

      await expect(service.onModuleInit()).rejects.toBe(connectionError);
      expect(errorLog).toHaveBeenCalledWith(
        "❌ PostgreSQL ga ulanib bo'lmadi",
        connectionError,
      );
    });

    it('baza ulansa xato tashlamaydi', async () => {
      jest.spyOn(service, '$connect').mockResolvedValue(undefined);

      await expect(service.onModuleInit()).resolves.toBeUndefined();
      expect(errorLog).not.toHaveBeenCalled();
    });
  });
});
