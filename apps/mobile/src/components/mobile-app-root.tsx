import { useCallback, useState } from 'react';
import type { PublicUser } from '@aivo/contracts';

import { MobileSessionContext } from '@/components/auth-session-context';
import { MobileCommonLayout } from '@/components/layout/mobile-common-layout';

export function MobileAppRoot() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const setSessionUser = useCallback((next: PublicUser | null) => setUser(next), []);

  return (
    <MobileSessionContext.Provider value={{ user, setUser: setSessionUser }}>
      <MobileCommonLayout />
    </MobileSessionContext.Provider>
  );
}
