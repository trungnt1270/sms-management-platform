export type SmsProviderResult = {
  providerMessageId: string;
};

export interface SmsProvider {
  send(input: { brandname: string; receiverNumber: string; content: string; messageId: string }): Promise<SmsProviderResult>;
}

export const SMS_PROVIDER = Symbol('SMS_PROVIDER');
