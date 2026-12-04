export interface ValidationResult {
  valid: boolean;
  normalizedEmail: string;
  error: string | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export interface WaitlistErrorMessages {
  empty: string;
  invalid: string;
  duplicate: string;
}

const DEFAULT_WAITLIST_MESSAGES: WaitlistErrorMessages = {
  empty: 'Enter your email address to request early access.',
  invalid: 'Enter a valid email address (for example, name@company.com).',
  duplicate: 'This email is already on the Phkay early access list.',
};

export function validateWaitlistEmail(
  rawEmail: string,
  existingEmails: readonly string[] = [],
  messages: WaitlistErrorMessages = DEFAULT_WAITLIST_MESSAGES
): ValidationResult {
  const normalized = normalizeEmail(rawEmail);

  if (!normalized) {
    return {
      valid: false,
      normalizedEmail: '',
      error: messages.empty,
    };
  }

  if (!EMAIL_PATTERN.test(normalized)) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: messages.invalid,
    };
  }

  if (existingEmails.some((item) => normalizeEmail(item) === normalized)) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: messages.duplicate,
    };
  }

  return {
    valid: true,
    normalizedEmail: normalized,
    error: null,
  };
}

export interface ContactValidationResult {
  valid: boolean;
  errors: {
    email?: string;
    message?: string;
  };
}

export function validateContactForm(
  rawEmail: string,
  rawMessage: string,
  messages?: {
    email?: WaitlistErrorMessages;
    messageShort?: string;
  }
): ContactValidationResult {
  const errors: { email?: string; message?: string } = {};
  const emailCheck = validateWaitlistEmail(rawEmail, [], messages?.email);
  const message = rawMessage.trim();

  if (!emailCheck.valid) {
    errors.email = emailCheck.error ?? DEFAULT_WAITLIST_MESSAGES.invalid;
  }

  if (message.length < 10) {
    errors.message =
      messages?.messageShort ??
      'Share a short note (at least 10 characters) so we can reply.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
