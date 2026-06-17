import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PasswordService {
  constructor(private readonly config: ConfigService) {}

  hash(password: string) {
    return bcrypt.hash(password, Number(this.config.get('BCRYPT_ROUNDS', 12)));
  }

  verify(password: string, hash: string) {
    return bcrypt.compare(password, hash);
  }
}
