// Entry: orbital neon splash (logo reveal 600ms scale+fade), then the
// proper auth flow — no auto-login. First launch -> Onboarding ->
// Login -> Verify (demo) / Live sign-in -> Home/Vault.
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useAuthStore, useVaultStore, useDocumentsStore } from '../src/store';
import { isFirebaseConfigured } from '../src/services/firebase';
import { restoreLiveSession } from '../src/services/auth';
import { listDocuments } from '../src/services/documents';
import { GlowBackground, LogoMark, Wordmark } from '../src/components/ui';
import { colors, fonts, motion } from '../src/theme';

export default function Index() {
  const user = useAuthStore((s) => s.user);
  const hasSeenOnboarding = useAuthStore((s) => s.hasSeenOnboarding);
  const [splashDone, setSplashDone] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0);
  useEffect(() => {
    scale.value = withTiming(1, { duration: motion.splashRevealMs });
    opacity.value = withTiming(1, { duration: motion.splashRevealMs });
    const t = setTimeout(() => setSplashDone(true), 1000);
    return () => clearTimeout(t);
  }, [scale, opacity]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));

  const setUser = useAuthStore((s) => s.setUser);
  const setMode = useAuthStore((s) => s.setMode);
  const setVault = useVaultStore((s) => s.setVault);
  const setDocs = useDocumentsStore((s) => s.setDocs);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isFirebaseConfigured) { setRestoring(false); return; }
      const restored = await restoreLiveSession();
      if (cancelled) return;
      if (restored) {
        setUser(restored.user);
        setVault(restored.vault);
        setMode('live');
        try { setDocs(await listDocuments(restored.vault.id)); } catch { /* ignore */ }
      }
      setRestoring(false);
    })();
    return () => { cancelled = true; };
  }, [setUser, setMode, setVault, setDocs]);

  if (!splashDone || restoring) {
    return (
      <View style={styles.root}>
        <GlowBackground />
        <Animated.View style={[styles.center, anim]}>
          <LogoMark size={110} />
          <View style={{ height: 24 }} />
          <Wordmark size={40} />
          <Text style={styles.tagline}>Your documents. Intelligently organized.</Text>
        </Animated.View>
        <View style={styles.loader}>
          <View style={styles.loaderLine} />
          <View style={styles.loaderDot} />
          <View style={styles.loaderLine} />
        </View>
      </View>
    );
  }
  if (!hasSeenOnboarding) return <Redirect href="/onboarding" />;
  if (!user) return <Redirect href="/(auth)/login" />;
  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center' },
  tagline: { color: colors.secondary, fontSize: 15, marginTop: 10, fontFamily: fonts.regular },
  loader: { position: 'absolute', bottom: 110, flexDirection: 'row', alignItems: 'center' },
  loaderLine: { width: 90, height: 1, backgroundColor: colors.border },
  loaderDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: colors.violet, borderTopColor: colors.cyan, marginHorizontal: 12 },
});
