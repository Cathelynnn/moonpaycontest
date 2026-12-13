import { loadMoonPay } from '@moonpay/moonpay-js';

// Publishable key comes from .env.local: VITE_MOONPAY_API_KEY=pk_test_...
const API_KEY = import.meta.env.VITE_MOONPAY_API_KEY;

export const hasMoonPayKey = Boolean(API_KEY);

/**
 * Opens the MoonPay widget (sandbox by default) as an overlay.
 * @param {'buy'|'sell'} flow
 */
export async function openMoonPay(flow = 'buy') {
  if (!API_KEY) {
    throw new Error('Add VITE_MOONPAY_API_KEY=pk_test_... to .env.local to open the MoonPay widget.');
  }
  const moonPay = await loadMoonPay();
  if (!moonPay) throw new Error('MoonPay SDK failed to load.');

  const widget = moonPay({
    flow,
    environment: import.meta.env.VITE_MOONPAY_ENV === 'production' ? 'production' : 'sandbox',
    variant: 'overlay',
    params: {
      apiKey: API_KEY,
      theme: 'dark',
      colorCode: '#8b7cf6',
      baseCurrencyCode: 'usd',
      baseCurrencyAmount: '100',
      defaultCurrencyCode: 'eth',
    },
  });
  widget?.show();
  return widget;
}
