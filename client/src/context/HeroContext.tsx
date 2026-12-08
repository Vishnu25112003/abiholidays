import { createContext, useContext, useLayoutEffect } from 'react';

/** Lets a page's dark hero tell the header it can sit on top of it (transparent, white text). */
export const HeroContext = createContext<(delta: 1 | -1) => void>(() => {});

/** Call in any full-width dark hero that starts at the top of the page. */
export function useDarkHero() {
  const report = useContext(HeroContext);
  useLayoutEffect(() => {
    report(1);
    return () => report(-1);
  }, [report]);
}
