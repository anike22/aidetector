import { describe, expect, it } from 'vitest';
import { validateContact, buildMessage, contactRecipient, contactSender } from '../../supabase/functions/contact-message/validation';
const valid = { name: 'Example user', email: 'user@example.com', category: 'support', subject: 'Question', message: 'A genuine support enquiry.', requestId: 'd9428888-122b-4c81-89b8-234eaf641abc', website: '' };
describe('contact form validation', () => {
  it('accepts a valid message and fixes delivery identities', () => {
    const result = validateContact({ ...valid, to: 'other@example.com' });
    expect(result).not.toBeNull();
    expect(result).not.toHaveProperty('to');
    expect(contactRecipient).toBe('info@aidetector.cx');
    expect(contactSender).toContain('noreply@aidetector.cx');
    expect(buildMessage(result!)).toContain(valid.message);
  });
  it('rejects spam traps and invalid fields', () => {
    for (const value of [{ ...valid, website: 'spam' }, { ...valid, email: 'bad' }, { ...valid, email: 'a@b.com\r\nBcc: evil@example.com' }, { ...valid, name: 'A\nB' }, { ...valid, message: 'x' }, { ...valid, message: 'x'.repeat(4001) }, { ...valid, category: 'arbitrary' }, { ...valid, requestId: 'bad' }, null]) expect(validateContact(value)).toBeNull();
  });
});
