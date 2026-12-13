import { createContext, useContext, type ReactNode } from 'react';

export interface ScrollApi {
  scrollTo: (target: number | string, immediate?: boolean) => void;
  lock: () => void;
  unlock: () => void;
}

const ScrollContext = createContext<ScrollApi | null>(null);

export function ScrollProvider({
  api,
  children,
}: {
  api: ScrollApi;
  children: ReactNode;
}): JSX.Element {
  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}

export function useScroll(): ScrollApi {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScroll должен вызываться внутри ScrollProvider');
  }
  return context;
}