import { useCallback, useState } from 'react';
import type { PublicUser } from '@aivo/contracts';

import { MobileSessionContext } from '@/components/auth-session-context';
import { MobileCommonLayout } from '@/components/layout/mobile-common-layout';
import { I18nProvider } from '@/lib/i18n';

export function MobileAppRoot() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const setSessionUser = useCallback((next: PublicUser | null) => setUser(next), []);

  return (
    <I18nProvider>
      <MobileSessionContext.Provider value={{ user, setUser: setSessionUser }}>
        <MobileCommonLayout />
      </MobileSessionContext.Provider>
    </I18nProvider>
  );
}
