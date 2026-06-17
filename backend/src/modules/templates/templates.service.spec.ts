import { BadRequestException } from '@nestjs/common';
import { TemplatesService } from './templates.service';

describe('TemplatesService', () => {
  const user = { id: 'user-id', tenantId: 'tenant-id', email: 'a@b.com', permissions: [], isSuperAdmin: false };

  it('extracts variables when creating templates', async () => {
    const templates = {
      create: jest.fn((input) => input),
      save: jest.fn((input) => Promise.resolve({ id: 'template-id', ...input })),
    };
    const service = new TemplatesService(templates as any, { record: jest.fn() } as any);

    const result = await service.create(user, {
      name: 'Order complete',
      content: 'Hello {{customer_name}}, order {{order_id}} is complete',
    });

    expect(result.variables).toEqual(['customer_name', 'order_id']);
    expect(result.status).toBe('pending');
  });

  it('rejects preview when variables are missing', async () => {
    const templates = {
      findOneBy: jest.fn().mockResolvedValue({
        id: 'template-id',
        tenantId: 'tenant-id',
        content: 'Hello {{customer_name}}',
        variables: ['customer_name'],
      }),
    };
    const service = new TemplatesService(templates as any, { record: jest.fn() } as any);

    await expect(service.preview(user, 'template-id', { variables: {} })).rejects.toThrow(BadRequestException);
  });
});
