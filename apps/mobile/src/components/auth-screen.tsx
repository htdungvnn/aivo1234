import { useI18n } from '@/lib/i18n';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { PublicUser } from '@aivo/contracts';
import { AivoColors } from '@/constants/aivo-colors';
import { fetchCurrentUser, sendSignInOtp, signInWithSocial, verifySignInOtp } from '@/lib/auth';

type Step = 'email' | 'otp';
type Status = { kind: 'idle' | 'loading' | 'error'; message?: string };

export function AuthScreen({ onSignedIn }: { onSignedIn: (user: PublicUser) => void }) {
  const { t } = useI18n();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSendOtp = useCallback(async () => {
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setStatus({ kind: 'error', message: t('login.invalidEmail') });
      return;
    }
    setStatus({ kind: 'loading' });
    try {
      await sendSignInOtp(normalized);
      setEmail(normalized);
      setOtp('');
      setStep('otp');
      setResendCooldown(60);
      setStatus({ kind: 'idle' });
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : t('mobile.unableToSendCode') });
    }
  }, [email]);

  const handleVerify = useCallback(async () => {
    if (!/^\d{6}$/.test(otp)) {
      setStatus({ kind: 'error', message: t('login.enterSixDigitCode') });
      return;
    }
    setStatus({ kind: 'loading' });
    try {
      const user = await verifySignInOtp(email, otp);
      setStatus({ kind: 'idle' });
      onSignedIn(user);
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : t('login.invalidOtp') });
    }
  }, [email, otp, onSignedIn]);

  const handleSocial = useCallback(async (provider: 'google' | 'facebook') => {
    setStatus({ kind: 'loading' });
    try {
      await signInWithSocial(provider);
      const user = await fetchCurrentUser();
      if (!user) {
        setStatus({ kind: 'error', message: t('mobile.signInUnavailable') });
        return;
      }
      setStatus({ kind: 'idle' });
      onSignedIn(user);
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : t('mobile.signInUnavailable') });
    } finally {
      setStatus((current) => (current.kind === 'loading' ? { kind: 'idle' } : current));
    }
  }, [onSignedIn, t]);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Image
          source={require('../../assets/images/aivo-logo.svg')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="AIVO"
        />

        {step === 'email' ? (
          <>
            <Text style={styles.title}>{t('login.welcomeBack')}</Text>
            <Text style={styles.subtitle}>{t('login.subtitle')}</Text>

            <Pressable
              style={styles.socialButton}
              disabled={status.kind === 'loading'}
              onPress={() => void handleSocial('google')}
            >
              <Text style={styles.socialText}>G  {t('login.continueGoogle')}</Text>
            </Pressable>
            <Pressable
              style={styles.socialButton}
              disabled={status.kind === 'loading'}
              onPress={() => void handleSocial('facebook')}
            >
              <Text style={styles.socialText}>f  {t('login.continueFacebook')}</Text>
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>{t('common.or')}</Text>
              <View style={styles.dividerLine} />
            </View>

            <Text style={styles.label}>{t('login.emailAddress')}</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              placeholderTextColor="#a98a7d"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              accessibilityLabel={t('login.emailAddress')}
            />
            <Pressable
              style={[styles.primaryButton, status.kind === 'loading' && styles.disabledButton]}
              disabled={status.kind === 'loading'}
              onPress={() => void handleSendOtp()}
            >
              {status.kind === 'loading' ? (
                <ActivityIndicator color="#572000" />
              ) : (
                <Text style={styles.primaryButtonText}>{t('login.sendOtp')}</Text>
              )}
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.title}>{t('login.checkYourEmail')}</Text>
            <Text style={styles.subtitle}>{t('login.otpEnteredFor', { email: '' })}<Text style={styles.subtitleEmail}>{email}</Text>.</Text>

            <Text style={styles.label}>{t('login.verificationCode')}</Text>
            <TextInput
              style={[styles.input, styles.otpInput]}
              value={otp}
              onChangeText={(value) => setOtp(value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              placeholderTextColor="#a98a7d"
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              maxLength={6}
              accessibilityLabel={t('login.verificationCode')}
            />
            <Pressable
              style={[styles.primaryButton, (status.kind === 'loading' || otp.length !== 6) && styles.disabledButton]}
              disabled={status.kind === 'loading' || otp.length !== 6}
              onPress={() => void handleVerify()}
            >
              {status.kind === 'loading' ? (
                <ActivityIndicator color="#572000" />
              ) : (
                <Text style={styles.primaryButtonText}>{t('login.verifyAndSignIn')}</Text>
              )}
            </Pressable>

            <View style={styles.secondaryActions}>
              <Pressable onPress={() => { setStep('email'); setStatus({ kind: 'idle' }); }}>
                <Text style={styles.secondaryText}>{t('login.useAnotherEmail')}</Text>
              </Pressable>
              <Pressable
                disabled={resendCooldown > 0 || status.kind === 'loading'}
                onPress={() => void handleSendOtp()}
              >
                <Text style={[styles.secondaryText, styles.resendText, resendCooldown > 0 && styles.disabledButton]}>
                  {resendCooldown > 0 ? t('login.resendIn', { seconds: resendCooldown }) : t('login.resendOtp')}
                </Text>
              </Pressable>
            </View>
          </>
        )}

        {status.kind === 'error' && (
          <Text role="alert" style={styles.errorText}>
            {status.message}
          </Text>
        )}

        <Text style={styles.legal}>
          {t('mobile.legal')}
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export async function restoreMobileSession(): Promise<PublicUser | null> {
  return fetchCurrentUser();
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AivoColors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { height: 40, width: 160, alignSelf: 'center', marginBottom: 32 },
  title: {
    fontFamily: 'Manrope',
    fontSize: 28,
    fontWeight: '700',
    color: AivoColors.onSurface,
    marginBottom: 8,
  },
  subtitleEmail: { fontWeight: '600', color: AivoColors.primary },
  subtitle: { fontSize: 15, lineHeight: 22, color: AivoColors.onSurfaceVariant, marginBottom: 28 },
  socialButton: {
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    backgroundColor: AivoColors.surfaceLow,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  socialText: { fontSize: 15, fontWeight: '600', color: AivoColors.onSurface },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: AivoColors.outlineVariant },
  dividerText: { marginHorizontal: 12, color: AivoColors.onSurfaceVariant, fontSize: 12, fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '600', color: AivoColors.onSurface, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: AivoColors.outlineVariant,
    backgroundColor: AivoColors.surfaceLow,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: AivoColors.onSurface,
    marginBottom: 16,
  },
  otpInput: { textAlign: 'center', letterSpacing: 8, fontSize: 24 },
  primaryButton: {
    backgroundColor: AivoColors.primaryContainer,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryButtonText: { color: AivoColors.onPrimaryContainer, fontSize: 15, fontWeight: '700' },
  disabledButton: { opacity: 0.5 },
  secondaryActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  secondaryText: { color: AivoColors.onSurfaceVariant, fontSize: 14 },
  resendText: { color: AivoColors.primary, fontWeight: '600' },
  errorText: {
    marginTop: 16,
    color: '#ffb4ab',
    backgroundColor: '#93000a44',
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
  },
  legal: { marginTop: 32, textAlign: 'center', color: AivoColors.onSurfaceVariant, fontSize: 12, lineHeight: 18 },
});
