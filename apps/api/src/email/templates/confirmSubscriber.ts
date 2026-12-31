export interface TextEmail {
  subject: string;
  text: string;
}

export function confirmSubscriberEmail(confirmationUrl: string): TextEmail {
  return {
    subject: 'Confirm your Overclocked updates',
    text: [
      'Thanks for signing up for occasional Overclocked updates and ticket pre-sale emails.',
      '',
      'Confirm your email address:',
      confirmationUrl,
      '',
      'If you did not request these updates, you can ignore this email.',
    ].join('\n'),
  };
}
