import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { UsersRepository } from '../users/users.repository';
import { AuditService } from '../audit/audit.service';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { PasswordService } from './password.service';
import { LoginDto } from './dto/login.dto';
import { RefreshToken } from './refresh-token.entity';
import { PasswordResetToken } from './password-reset-token.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly passwords: PasswordService,
    private readonly audit: AuditService,
    @InjectRepository(RefreshToken) private readonly refreshTokens: Repository<RefreshToken>,
    @InjectRepository(PasswordResetToken) private readonly passwordResetTokens: Repository<PasswordResetToken>,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user || !(await this.passwords.verify(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const permissions = Array.from(new Set(user.roles.flatMap((role) => role.permissions.map((p) => p.code))));
    const isSuperAdmin = user.roles.some((role) => role.code === 'super_admin');
    await this.users.updateLastLogin(user.id);
    await this.audit.record({
      user: { id: user.id, tenantId: user.tenantId, email: user.email, permissions, isSuperAdmin },
      action: 'auth.login',
      entityType: 'user',
      entityId: user.id,
    });
    return this.issueTokens(user.id, user.tenantId, user.email, permissions, isSuperAdmin);
  }

  async refresh(refreshToken: string) {
    const payload = this.jwt.verify<{ sub: string; tokenId: string }>(refreshToken, {
      secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
    });
    const stored = await this.refreshTokens.findOneBy({ id: payload.tokenId, userId: payload.sub });
    if (
      !stored ||
      stored.revokedAt ||
      stored.expiresAt <= new Date() ||
      !(await this.passwords.verify(refreshToken, stored.tokenHash))
    ) {
      throw new UnauthorizedException('Refresh token is invalid');
    }
    stored.revokedAt = new Date();
    await this.refreshTokens.save(stored);

    const user = await this.users.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const permissions = Array.from(new Set(user.roles.flatMap((role) => role.permissions.map((p) => p.code))));
    const isSuperAdmin = user.roles.some((role) => role.code === 'super_admin');
    return this.issueTokens(user.id, user.tenantId, user.email, permissions, isSuperAdmin);
  }

  async logout(user: AuthenticatedUser, refreshToken?: string) {
    if (refreshToken) {
      const payload = this.jwt.verify<{ sub: string; tokenId: string }>(refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
      if (payload.sub === user.id) {
        await this.refreshTokens.update({ id: payload.tokenId, userId: user.id }, { revokedAt: new Date() });
      }
    } else {
      await this.refreshTokens.update({ userId: user.id, revokedAt: IsNull() }, { revokedAt: new Date() });
    }
    await this.audit.record({ user, action: 'auth.logout', entityType: 'user', entityId: user.id });
    return { success: true };
  }

  async changePassword(user: AuthenticatedUser, currentPassword: string, newPassword: string) {
    const existing = await this.users.findById(user.id);
    if (!existing || !(await this.passwords.verify(currentPassword, existing.passwordHash))) {
      throw new UnauthorizedException('Current password is invalid');
    }
    await this.users.updatePassword(user.id, await this.passwords.hash(newPassword));
    await this.refreshTokens.update({ userId: user.id, revokedAt: IsNull() }, { revokedAt: new Date() });
    await this.audit.record({ user, action: 'auth.change_password', entityType: 'user', entityId: user.id });
    return { success: true };
  }

  async forgotPassword(email: string) {
    const user = await this.users.findByEmail(email);
    if (!user) {
      return { accepted: true };
    }
    const token = randomUUID();
    await this.passwordResetTokens.save({
      userId: user.id,
      tokenHash: await this.passwords.hash(token),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    await this.audit.record({
      user: { id: user.id, tenantId: user.tenantId, email: user.email, permissions: [], isSuperAdmin: false },
      action: 'auth.forgot_password',
      entityType: 'user',
      entityId: user.id,
    });
    return { accepted: true, resetToken: process.env.NODE_ENV === 'production' ? undefined : token };
  }

  async resetPassword(token: string, newPassword: string) {
    const candidates = await this.passwordResetTokens.find({
      where: { usedAt: IsNull() },
      order: { createdAt: 'DESC' },
      take: 20,
    });
    const matched = (
      await Promise.all(candidates.map(async (row) => ((await this.passwords.verify(token, row.tokenHash)) ? row : null)))
    ).find(Boolean);
    if (!matched || matched.expiresAt <= new Date()) {
      throw new BadRequestException('Reset token is invalid or expired');
    }
    await this.users.updatePassword(matched.userId, await this.passwords.hash(newPassword));
    matched.usedAt = new Date();
    await this.passwordResetTokens.save(matched);
    await this.refreshTokens.update({ userId: matched.userId, revokedAt: IsNull() }, { revokedAt: new Date() });
    await this.audit.record({ action: 'auth.reset_password', entityType: 'user', entityId: matched.userId });
    return { success: true };
  }

  private async issueTokens(
    userId: string,
    tenantId: string | null,
    email: string,
    permissions: string[],
    isSuperAdmin: boolean,
  ) {
    const tokenId = randomUUID();
    const accessToken = await this.jwt.signAsync(
      { sub: userId, id: userId, tenantId, email, permissions, isSuperAdmin },
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.config.getOrThrow<string>('JWT_ACCESS_TTL'),
      },
    );
    const refreshToken = await this.jwt.signAsync(
      { sub: userId, tokenId },
      {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.getOrThrow<string>('JWT_REFRESH_TTL'),
      },
    );
    await this.refreshTokens.save({
      id: tokenId,
      userId,
      tokenHash: await this.passwords.hash(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return { accessToken, refreshToken };
  }
}
