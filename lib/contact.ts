/** Longest value accepted for each field of a message to Jian. */
export const CONTACT_LIMITS = {
  subject: 200,
  body: 5000,
  name: 100,
  email: 254,
};

export type ContactError = 'invalid' | 'limit' | 'unavailable';
