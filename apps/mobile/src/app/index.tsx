import { useI18n } from '@/lib/i18n';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthScreen, restoreMobileSession } from '@/components/auth-screen';
import { useMobileSession } from '@/components/auth-session-context';
import { AivoColors } from '@/constants/aivo-colors';
import { signOut } from '@/lib/auth';

export default function HomeScreen() {
  const { user, setUser } = useMobileSession();
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    restoreMobileSession()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch(() => {
        // Offline or invalid token: allow signing in again.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [setUser]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // Local token is cleared even if revocation fails.
    }
    setUser(null);
  }, [setUser]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={AivoColors.primaryContainer} />
      </View>
    );
  }

  if (!user) {
    return <AuthScreen onSignedIn={setUser} />;
  }

  return (
    <View style={styles.centered}>
      <Text style={styles.title}>{t('mobile.signedInToAivo')}</Text>
      <Text style={styles.email}>{user.email}</Text>
      <Pressable style={styles.signOutButton} onPress={() => void handleSignOut()}>
        <Text style={styles.signOutText}>{t('mobile.signOut')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: AivoColors.background, padding: 24 },
  title: { fontSize: 22, fontWeight: '700', color: AivoColors.onSurface, marginBottom: 8 },
  email: { fontSize: 14, color: AivoColors.onSurfaceVariant, marginBottom: 24 },
  signOutButton: { backgroundColor: AivoColors.primaryContainer, borderRadius: 10, paddingVertical: 14, paddingHorizontal: 32 },
  signOutText: { color: AivoColors.onPrimaryContainer, fontWeight: '700' },
});
