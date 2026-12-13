# Lunar — cinematic 3D landing page

A scroll-driven 3D landing page built with React, Three.js, React Three Fiber, Drei and GSAP,
with checkout through the MoonPay Web SDK (sandbox).

## Run

```bash
npm install
cp .env.example .env.local   # add your publishable key: VITE_MOONPAY_API_KEY=pk_test_...
npm run dev                  # http://localhost:5173
npm run build && npm run preview
```

Without a key the page still runs; the buy buttons show a hint instead of opening the widget.

## Structure

```
src/
  main.jsx                 entry: fonts, styles, <App/>
  App.jsx                  GSAP ScrollTrigger timeline -> camera rig, intro dolly, MoonPay handler
  scene/
    Experience.jsx         <Canvas>: shadows, tone mapping, adaptive DPR, stars, sparkles
    rig.js                 shared camera state + one keyframe per section (edit shots here)
    CameraRig.jsx          eases camera to the rig, pointer parallax, screen-space framing
    Lights.jsx             key / rim / fill lights + procedural studio environment
    Moon.jsx               procedural moon (canvas textures) + fresnel atmosphere
    Coins.jsx              interactive coins: hover glow, click to flip
    OrbitRing.jsx          particle ring
    textures.js            procedural moon and coin textures (no downloaded assets)
  sections/Sections.jsx    page copy: Hero, Assets, Send, Security, CTA
  components/              Nav, Reveal (framer-motion), ScrollProgress, Loader, Toast
  lib/moonpay.js           loadMoonPay() wrapper
```

Notes: `react`, `react-dom` and `three` are pinned with `~` because
`@react-three/fiber` supports React `<19.4` and `postprocessing` supports three `<0.188`.
