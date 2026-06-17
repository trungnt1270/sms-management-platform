import { BadRequestException } from '@nestjs/common';
import { SmsService } from './sms.service';

describe('SmsService', () => {
  const user = {
    id: 'user-id',
    tenantId: 'tenant-id',
    email: 'operator@example.com',
    permissions: ['sms.send'],
    isSuperAdmin: false,
  };

  it('creates and enqueues a quick-send message', async () => {
    const smsRepo = {
      createMessage: jest.fn().mockResolvedValue({ id: 'message-id', tenantId: 'tenant-id' }),
    };
    const queue = { enqueueSend: jest.fn().mockResolvedValue(undefined) };
    const brandnames = { findOneBy: jest.fn().mockResolvedValue({ id: 'brand-id', status: 'approved' }) };
    const provider = { send: jest.fn() };
    const audit = { record: jest.fn().mockResolvedValue(undefined) };
    const service = new SmsService(smsRepo as any, queue as any, brandnames as any, provider as any, audit as any);

    const result = await service.quickSend(user, {
      brandnameId: 'brand-id',
      receiverNumber: '+84901234567',
      content: 'Hello',
    });

    expect(result.id).toBe('message-id');
    expect(smsRepo.createMessage).toHaveBeenCalledWith(
      expect.objectContaining({ tenantId: 'tenant-id', status: 'pending', createdBy: 'user-id' }),
    );
    expect(queue.enqueueSend).toHaveBeenCalledWith('message-id', 'tenant-id', null);
  });

  it('rejects unapproved brandnames', async () => {
    const service = new SmsService(
      { createMessage: jest.fn() } as any,
      { enqueueSend: jest.fn() } as any,
      { findOneBy: jest.fn().mockResolvedValue({ status: 'pending' }) } as any,
      { send: jest.fn() } as any,
      { record: jest.fn() } as any,
    );

    await expect(
      service.quickSend(user, {
        brandnameId: 'brand-id',
        receiverNumber: '+84901234567',
        content: 'Hello',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
