import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionsGuard } from './permissions.guard';

describe('PermissionsGuard', () => {
  const makeContext = (user: unknown) =>
    ({
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    }) as any;

  it('allows users with all required permissions', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['sms.send']) } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    expect(guard.canActivate(makeContext({ permissions: ['sms.send'], isSuperAdmin: false }))).toBe(true);
  });

  it('allows super admins', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['system.monitor']) } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    expect(guard.canActivate(makeContext({ permissions: [], isSuperAdmin: true }))).toBe(true);
  });

  it('rejects users without permission', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['audit.view']) } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    expect(() => guard.canActivate(makeContext({ permissions: ['sms.view'], isSuperAdmin: false }))).toThrow(
      ForbiddenException,
    );
  });
});
