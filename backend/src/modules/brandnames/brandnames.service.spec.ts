import { BadRequestException } from '@nestjs/common';
import { BrandnamesService } from './brandnames.service';

describe('BrandnamesService', () => {
  const user = { id: 'user-id', tenantId: 'tenant-id', email: 'a@b.com', permissions: [], isSuperAdmin: false };

  it('creates brandnames in pending status and writes history', async () => {
    const brandnames = {
      create: jest.fn((input) => input),
      save: jest.fn((input) => Promise.resolve({ id: 'brand-id', ...input })),
    };
    const history = { create: jest.fn((input) => input), save: jest.fn() };
    const service = new BrandnamesService(brandnames as any, history as any, { record: jest.fn() } as any);

    const result = await service.create(user, { name: 'ACME' });

    expect(result.status).toBe('pending');
    expect(history.save).toHaveBeenCalled();
  });

  it('blocks renaming approved brandnames', async () => {
    const brandnames = { findOneBy: jest.fn().mockResolvedValue({ id: 'brand-id', tenantId: 'tenant-id', status: 'approved' }) };
    const service = new BrandnamesService(brandnames as any, { save: jest.fn() } as any, { record: jest.fn() } as any);

    await expect(service.update(user, 'brand-id', { name: 'NEW' })).rejects.toThrow(BadRequestException);
  });
});
