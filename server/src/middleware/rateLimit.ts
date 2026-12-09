import rateLimit from 'express-rate-limit';

export function createRateLimiters(isTest: boolean) {
  const skipInTest = () => isTest;

  const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: skipInTest,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please slow down and try again shortly.',
      },
    },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 12,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: skipInTest,
    message: {
      success: false,
      error: {
        code: 'AUTH_RATE_LIMITED',
        message: 'Too many login attempts. Please wait 15 minutes before trying again.',
      },
    },
  });

  const submissionLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: skipInTest,
    message: {
      success: false,
      error: {
        code: 'SUBMISSION_RATE_LIMITED',
        message: 'Submission limit reached. Please wait a few minutes or contact us via phone/WhatsApp.',
      },
    },
  });

  return { generalLimiter, authLimiter, submissionLimiter };
}
