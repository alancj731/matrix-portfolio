import { createContext, useContext, useEffect, useState } from 'react';

export type Pill = 'red' | 'blue';

interface PillState {
  /** null until the browser has told us which one applies. */
  pill: Pill | null;
  takePill: (pill: Pill) => void;
}

const PillContext = createContext<PillState>({
  pill: null,
  takePill: () => {},
});

export const usePill = () => useContext(PillContext);

/**
 * Runs before first paint (see pages/_document.tsx). A saved choice wins, then
 * the device's reduced-motion setting, then the Red Pill.
 */
export const pillScript = `(function () {
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem('pill'); } catch (e) {}
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var chosen = saved === 'red' || saved === 'blue';
  root.dataset.pill = chosen ? saved : calm ? 'blue' : 'red';
})();`;

export function PillProvider({ children }: { children: React.ReactNode }) {
  const [pill, setPill] = useState<Pill | null>(null);

  useEffect(() => {
    setPill(document.documentElement.dataset.pill === 'blue' ? 'blue' : 'red');
  }, []);

  const takePill = (next: Pill) => {
    document.documentElement.dataset.pill = next;
    try {
      localStorage.setItem('pill', next);
    } catch {
      // Private browsing: the choice lasts for this visit only.
    }
    setPill(next);
  };

  return (
    <PillContext.Provider value={{ pill, takePill }}>
      {children}
    </PillContext.Provider>
  );
}
