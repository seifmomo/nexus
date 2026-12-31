import { createContext, useContext } from 'react';

export interface SoundContextValue {
  enabled: boolean;
  toggle: () => void;
}

export const SoundContext = createContext<SoundContextValue | null>(null);

export function useSound(): SoundContextValue {
  const value = useContext(SoundContext);
  if (!value) throw new Error('useSound must be used inside <SoundProvider>');
  return value;
}
