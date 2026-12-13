import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KEYFRAMES, rig } from './scene/rig';
import { Nav } from './components/Nav';
import { ScrollProgress } from './components/ScrollProgress';
import { Loader } from './components/Loader';
import { Toast } from './components/Toast';
import { Assets, CallToAction, Hero, Security, SendSection } from './sections/Sections';
import { openMoonPay } from './lib/moonpay';

gsap.registerPlugin(ScrollTrigger);

// Code-split the WebGL bundle so text paints immediately.
const Experience = lazy(() => import('./scene/Experience'));

export default function App() {
  const root = useRef(null);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState('');

  // Scroll → camera timeline. One tween per section transition, scrubbed by scroll.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut', duration: 1 },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
          onUpdate: (self) => {
            rig.progress = self.progress;
          },
        },
      });
      KEYFRAMES.slice(1).forEach((kf) => tl.to(rig, { ...kf }));

      // Section copy drifts and fades as it leaves the viewport (cinematic parallax).
      gsap.utils.toArray('.section:not(.cta) .section-inner').forEach((el) => {
        gsap.to(el, {
          yPercent: -18,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'center 35%', end: 'bottom top', scrub: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // Intro dolly once the page has loaded.
  useEffect(() => {
    const start = () => {
      setReady(true);
      gsap.to(rig, { intro: 0, duration: 3.2, ease: 'expo.out', delay: 0.3 });
    };
    const t = setTimeout(start, 700);
    return () => clearTimeout(t);
  }, []);

  const onBuy = useCallback(async (flow = 'buy') => {
    try {
      await openMoonPay(flow);
    } catch (err) {
      setToast(err.message);
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <>
      <div className="scene" aria-hidden="true">
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
        <div className="vignette" />
        <div className="grain" />
      </div>

      <Loader done={ready} />
      <ScrollProgress />
      <Nav onBuy={() => onBuy('buy')} />

      <main ref={root} className="content">
        <Hero onBuy={onBuy} />
        <Assets />
        <SendSection />
        <Security />
        <CallToAction onBuy={onBuy} />
      </main>

      <Toast message={toast} onClose={() => setToast('')} />
    </>
  );
}
