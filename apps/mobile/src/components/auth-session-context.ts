import { createContext, useContext } from 'react';
import type { PublicUser } from '@aivo/contracts';

export type MobileSessionContextValue = {
  user: PublicUser | null;
  setUser: (user: PublicUser | null) => void;
};

export const MobileSessionContext = createContext<MobileSessionContextValue | null>(null);

export function useMobileSession(): MobileSessionContextValue {
  const context = useContext(MobileSessionContext);
  if (!context) {
    throw new Error('useMobileSession must be used within MobileSessionProvider');
  }
  return context;
}
