import { ImagePickerSuccessResult, launchCameraAsync, launchImageLibraryAsync, MediaTypeOptions, requestCameraPermissionsAsync, requestMediaLibraryPermissionsAsync } from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { analyzeFoodRequestSchema } from '@aivo/contracts';

import { MobileHeader } from '@/components/layout/mobile-header';
import { AivoColors } from '@/constants/aivo-colors';
import { apiRequest } from '@/lib/api';
import { setMealPreview } from '@/lib/meal-preview';

const MAX_BYTES = 4 * 1024 * 1024;

interface AnalysisResponse {
  analysis: { id: string };
}

export default function MealScanScreen() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const analyze = useCallback(async (result: ImagePickerSuccessResult) => {
    const uri = result.assets?.[0]?.uri;
    const mimeType = result.assets?.[0]?.mimeType;
    if (!uri || !mimeType) {
      setMessage('Unable to read the selected photo.');
      return;
    }

    const response = await fetch(uri);
    const blob = await response.blob();
    if (blob.size > MAX_BYTES) {
      setMessage('Photo exceeds the 4 MB limit. Choose a smaller image.');
      return;
    }

    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]!);
    const imageBase64 = `data:${mimeType};base64,${btoa(binary)}`;
    const parsed = analyzeFoodRequestSchema.safeParse({ imageBase64 });
    if (!parsed.success) {
      setMessage('Unsupported image format. Use JPEG, PNG, or WebP.');
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const data = await apiRequest<AnalysisResponse>('/api/v1/meals/analyze', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setMealPreview(data.analysis.id, parsed.data.imageBase64);
      router.push({ pathname: '/meal/analysis', params: { analysisId: data.analysis.id } });
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to analyze this photo.');
    } finally {
      setBusy(false);
    }
  }, [router]);

  const handleCamera = useCallback(async () => {
    const permission = await requestCameraPermissionsAsync();
    if (!permission.granted) {
      setMessage('Camera permission denied. You can choose a photo from your library instead.');
      return;
    }
    try {
      const result = await launchCameraAsync({ mediaTypes: MediaTypeOptions.Images, base64: false, quality: 0.8 });
      if (result.canceled) return;
      await analyze(result);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to open the camera.');
    }
  }, [analyze]);

  const handleLibrary = useCallback(async () => {
    const permission = await requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setMessage('Photo library permission denied. Enable access to select a meal photo.');
      return;
    }
    try {
      const result = await launchImageLibraryAsync({ mediaTypes: MediaTypeOptions.Images, base64: false, quality: 0.8 });
      if (result.canceled) return;
      await analyze(result);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to open the photo library.');
    }
  }, [analyze]);

  return (
    <View style={styles.screen}>
      <MobileHeader title="Scan Food" />
      <View style={styles.body}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>{'\ue3b0'}</Text>
        </View>
        <Text style={styles.title}>Take a photo of your meal</Text>
        <Text style={styles.description}>
          AI will estimate the foods and nutrition. You always review and adjust the estimate before it is logged.
        </Text>
        {busy ? <ActivityIndicator color={AivoColors.primaryContainer} /> : null}
        {message ? <Text style={styles.error}>{message}</Text> : null}
        <View style={styles.actions}>
          <Pressable disabled={busy} style={[styles.button, busy && styles.disabled]} onPress={() => void handleCamera()}>
            <Text style={styles.buttonText}>Use Camera</Text>
          </Pressable>
          <Pressable disabled={busy} style={[styles.secondaryButton, busy && styles.disabled]} onPress={() => void handleLibrary()}>
            <Text style={styles.secondaryText}>Choose from Library</Text>
          </Pressable>
        </View>
        <Text style={styles.privacy}>Photos are analyzed in memory and are not stored by AIVO.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AivoColors.background },
  body: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16 },
  iconBox: {
    width: 80, height: 80, borderRadius: 20, backgroundColor: AivoColors.surfaceContainer,
    borderWidth: 1, borderColor: AivoColors.outlineVariant, alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontFamily: 'Material Symbols Outlined', fontSize: 36, color: AivoColors.primaryContainer },
  title: { fontSize: 20, fontWeight: '700', color: AivoColors.onSurface, textAlign: 'center' },
  description: { fontSize: 14, lineHeight: 20, color: AivoColors.onSurfaceVariant, textAlign: 'center' },
  actions: { width: '100%', gap: 10, marginTop: 8 },
  button: { backgroundColor: AivoColors.primaryContainer, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  buttonText: { fontSize: 14, fontWeight: '700', color: AivoColors.onPrimaryContainer },
  secondaryButton: {
    backgroundColor: AivoColors.surfaceContainer, borderRadius: 10, borderWidth: 1,
    borderColor: AivoColors.outlineVariant, paddingVertical: 14, alignItems: 'center',
  },
  secondaryText: { fontSize: 14, fontWeight: '600', color: AivoColors.onSurface },
  error: { fontSize: 13, color: '#ffb4ab', textAlign: 'center' },
  privacy: { fontSize: 11, color: AivoColors.onSurfaceVariant, textAlign: 'center', marginTop: 4 },
  disabled: { opacity: 0.6 },
});
