import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SmsProvider } from './sms-provider.interface';

@Injectable()
export class HttpSmsProvider implements SmsProvider {
  constructor(private readonly config: ConfigService) {}

  async send(input: { brandname: string; receiverNumber: string; content: string; messageId: string }) {
    const endpoint = this.config.get<string>('SMS_PROVIDER_URL');
    if (!endpoint) {
      throw new ServiceUnavailableException('SMS provider endpoint is not configured');
    }
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: this.config.get<string>('SMS_PROVIDER_TOKEN') ? `Bearer ${this.config.get<string>('SMS_PROVIDER_TOKEN')}` : '',
      },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      throw new ServiceUnavailableException(`SMS provider rejected request with status ${response.status}`);
    }
    const data = (await response.json()) as { providerMessageId?: string; id?: string };
    return { providerMessageId: data.providerMessageId ?? data.id ?? input.messageId };
  }
}
