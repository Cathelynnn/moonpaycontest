import { continueRender, delayRender, staticFile } from 'remotion';

// MoonPay's own typeface ("Moon") is proprietary; Inter (SIL OFL) is the
// closest freely licensed grotesk and is used as a stand-in. Bundled locally
// so rendering never depends on the network.
export const INTER = 'InterVar';

let ready: Promise<void> | null = null;
export const interReady = () => {
  if (ready) return ready;
  const handle = delayRender('Loading Inter');
  const face = new FontFace(INTER, `url(${staticFile('fonts/inter-var.woff2')}) format('woff2')`, {
    weight: '100 900',
    style: 'normal',
  });
  ready = face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch((e) => {
      continueRender(handle);
      throw e;
    });
  return ready;
};

if (typeof window !== 'undefined') interReady();
