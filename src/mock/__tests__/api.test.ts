import {
  checkAccount, login, sendOtp, verifyOtp, createAccount, isUsernameTaken, suggestUsernames, validateEmail, validatePassword,
  MSG,
} from '../api';

describe('mock api', () => {
  it('knows aanya@example.com exists and new.creator@example.com does not', async () => {
    expect(await checkAccount('aanya@example.com')).toEqual({ exists: true });
    expect(await checkAccount('new.creator@example.com')).toEqual({ exists: false });
  });
  it('treats the demo phone number as an existing account', async () => {
    expect(await checkAccount('+91 98765 43210')).toEqual({ exists: true });
  });
  it('rejects a wrong password with the design copy', async () => {
    await expect(login('aanya@example.com', 'nope')).rejects.toThrow('Incorrect password. Try again or reset it.');
  });
  it('accepts the demo password', async () => {
    await expect(login('aanya@example.com', 'Aanya@1234')).resolves.toBeUndefined();
  });
  it('verifies the OTP 482916 and rejects others', async () => {
    await sendOtp('+91 98765 43210');
    await expect(verifyOtp('+91 98765 43210', '000000')).rejects.toThrow("That code didn't match. Try again.");
    await expect(verifyOtp('+91 98765 43210', '482916')).resolves.toBeUndefined();
  });
  it('rejects weak password weak123 with the design copy', async () => {
    await expect(createAccount('new.creator@example.com', 'weak123')).rejects.toThrow(MSG.weakPassword);
    expect(validatePassword('weak123')).toBe(MSG.weakPassword);
    expect(validatePassword('Strong@123')).toBeNull();
  });
  it('flags aanya as taken and suggests three alternatives', async () => {
    expect(await isUsernameTaken('aanya')).toBe(true);
    expect(await isUsernameTaken('freshname')).toBe(false);
    expect(suggestUsernames('aanya')).toEqual(['aanya.kapoor', 'aanya_k', 'itsaanya']);
  });
  it('validates email format', () => {
    expect(validateEmail('bad')).toBe('Please enter a valid email address.');
    expect(validateEmail('a@b.co')).toBeNull();
  });
});
