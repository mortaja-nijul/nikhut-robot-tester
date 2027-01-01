/**
 * Where the robot goes. Without any setting it tests the two live websites.
 * The server tests need the real servers, so they run only when an address is given.
 */
export const places = {
  bank: process.env.BANK_URL ?? 'https://bank-of-north-bengal.vercel.app',
  jonaki: process.env.JONAKI_URL ?? 'https://jonaki-code.vercel.app',
  bankServer: process.env.BANK_SERVER,
  jonakiServer: process.env.JONAKI_SERVER,
};
/** The login that both demo projects show on their own login page. Nothing here is secret. */
export const demo = { password: 'Demo@12345', pin: '24680' };

/** The limits for the speed test, in milliseconds. */
export const limits = { firstPage: 10_000, changePage: 1_000, server: 300 };
