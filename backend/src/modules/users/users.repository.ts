import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersRepository {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

  findByEmail(email: string) {
    return this.repo.findOne({
      where: { email: email.toLowerCase(), status: 'active' },
      relations: { roles: { permissions: true } },
    });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id }, relations: { roles: { permissions: true } } });
  }

  async updatePassword(id: string, passwordHash: string) {
    await this.repo.update(id, { passwordHash });
  }

  async updateLastLogin(id: string) {
    await this.repo.update(id, { lastLoginAt: new Date() });
  }
}
