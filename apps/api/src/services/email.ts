import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type Database from 'better-sqlite3';
import type { SignedTokenOptions } from '../http/signedTokens.js';
import { createSignedTokenService } from '../http/signedTokens.js';
import type { EmailJob, EmailSender } from '../email/queue.js';
import { confirmSubscriberEmail } from '../email/templates/confirmSubscriber.js';

export class FileEmailSender implements EmailSender {
  private readonly tokens: ReturnType<typeof createSignedTokenService>;

  constructor(
    private readonly database: Database.Database,
    tokenOptions: SignedTokenOptions,
    private readonly appOrigin: string,
    private readonly outboxDirectory = '.data/outbox',
  ) {
    this.tokens = createSignedTokenService(tokenOptions);
  }

  async send(email: EmailJob): Promise<void> {
    if (email.template !== 'subscriber-confirm') {
      throw new Error(`Unsupported email template: ${email.template}`);
    }
    const subscriber = this.database
      .prepare<[string], { id: string; email: string; status: string }>(
        'SELECT id, email, status FROM subscribers WHERE id = ?',
      )
      .get(email.entityId);
    if (
      !subscriber ||
      subscriber.status !== 'pending' ||
      subscriber.email.toLowerCase() !== email.recipient.toLowerCase()
    ) {
      throw new Error('Email job does not match a pending subscriber');
    }
    const token = this.tokens.sign(
      { subscriberId: subscriber.id },
      'subscriber-confirm',
      60 * 60 * 24 * 7,
    );
    const confirmationUrl = new URL('/confirm', this.appOrigin);
    confirmationUrl.hash = token;
    const rendered = confirmSubscriberEmail(confirmationUrl.toString());

    await mkdir(this.outboxDirectory, { recursive: true });
    const path = join(this.outboxDirectory, `${email.id}.json`);
    const record = JSON.stringify({
      to: email.recipient,
      subject: rendered.subject,
      text: rendered.text,
    });
    await writeFile(path, record, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
  }
}

export class FakeEmailSender implements EmailSender {
  readonly sent: EmailJob[] = [];

  async send(email: EmailJob): Promise<void> {
    this.sent.push({ ...email });
  }
}
