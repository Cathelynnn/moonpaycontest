import { loadFont } from '@remotion/google-fonts/Inter';

// MoonPay's own typeface ("Moon") is proprietary; Inter is the closest
// freely licensed grotesk and is used as a stand-in.
export const { fontFamily: INTER, waitUntilDone: interReady } = loadFont('normal', {
  weights: ['200', '300', '400', '500', '600', '700'],
  subsets: ['latin'],
});
