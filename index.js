import { loadMoonPay } from '@moonpay/moonpay-js';

// Load the MoonPay SDK and show the buy widget.
// Replace 'pk_test_...' with your publishable API key from the MoonPay dashboard.
export async function openMoonPay() {
  const moonPay = await loadMoonPay();

  const widget = moonPay({
    flow: 'buy',
    environment: 'sandbox', // use 'production' when going live
    variant: 'overlay',
    params: {
      apiKey: 'pk_test_...',
      theme: 'dark',
      baseCurrencyCode: 'usd',
      baseCurrencyAmount: '100',
      defaultCurrencyCode: 'eth',
    },
  });

  widget.show();
  return widget;
}
