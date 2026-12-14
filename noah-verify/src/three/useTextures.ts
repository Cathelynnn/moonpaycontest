import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { grotesk } from "../theme";
import { makeTextures, Textures } from "./textures";

let cached: Textures | null = null;

// Waits for the web font before drawing the clothing prints, so text never renders in a fallback font.
export const useTextures = (): Textures | null => {
  const [tex, setTex] = useState<Textures | null>(cached);
  const [handle] = useState(() => (cached ? null : delayRender("clothing textures")));
  useEffect(() => {
    if (cached) return;
    Promise.all([
      document.fonts.load(`700 96px ${grotesk}`),
      document.fonts.load(`italic 700 62px ${grotesk}`),
    ])
      .catch(() => undefined)
      .then(() => {
        cached = makeTextures(grotesk);
        setTex(cached);
      });
  }, []);
  // release the render only after React has committed the textured meshes
  useEffect(() => {
    if (tex && handle !== null) continueRender(handle);
  }, [tex, handle]);
  return tex;
};
