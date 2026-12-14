// Login — neon. Paths:
//  • Firebase configured (live): email + password sign-in / sign-up (real
//    Firebase Auth), plus an anonymous Expo-Go fallback button.
//  • Not configured (demo): phone → Verify screen, any 6-digit code works.
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore, useDocumentsStore, useVaultStore } from '../../src/store';
import { isFirebaseConfigured } from '../../src/services/firebase';
import { signInLive, signInWithEmail, signUpWithEmail, firebaseErrorText } from '../../src/services/auth';
import { listDocuments } from '../../src/services/documents';
import { GlowBackground, GradientButton, LogoMark, Wordmark } from '../../src/components/ui';
import { colors, fonts, s } from '../../src/theme';

export default function Login() {
  const [phone, setPhone] = useState('+92 ');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setUser = useAuthStore((st) => st.setUser);
  const setMode = useAuthStore((st) => st.setMode);
  const setFirebaseError = useAuthStore((st) => st.setFirebaseError);
  const setVault = useVaultStore((st) => st.setVault);
  const setDocs = useDocumentsStore((st) => st.setDocs);
  const live = isFirebaseConfigured;

  const finishLive = async (user: any, vault: any) => {
    setUser(user);
    setVault(vault);
    setMode('live');
    setDocs(await listDocuments(vault.id));
    router.replace('/(tabs)');
  };

  const doLiveSignIn = async () => {
    setBusy(true);
    setError(null);
    try {
      const { user, vault } = await signInLive();
      await finishLive(user, vault);
    } catch (e) {
      const msg = firebaseErrorText(e);
      setError(msg);
      setFirebaseError(msg);
    } finally {
      setBusy(false);
    }
  };

  const doEmailAuth = async () => {
    if (authMode === 'signup' && !name.trim()) {
      Alert.alert('Enter your name', 'Please enter your full name.');
      return;
    }
    if (!email.trim() || password.length < 6) {
      Alert.alert('Enter valid credentials', 'Email + password (min 6 chars).');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { user, vault } = authMode === 'signup'
        ? await signUpWithEmail(email, password, name.trim() || 'Jahanzaib')
        : await signInWithEmail(email, password);
      await finishLive(user, vault);
    } catch (e) {
      const msg = firebaseErrorText(e);
      setError(msg);
      setFirebaseError(msg);
    } finally {
      setBusy(false);
    }
  };

  const onContinue = () => {
    if (live) { void doEmailAuth(); return; }
    if (phone.replace(/\D/g, '').length < 11) {
      Alert.alert('Enter a valid phone number', 'Use your mobile number, e.g. +92 300 1234567');
      return;
    }
    router.push(`/(auth)/verify?phone=${encodeURIComponent(phone.trim())}`);
  };

  const onGoogle = () => {
    if (live) { void doLiveSignIn(); return; }
    setUser({ uid: 'demo-user', displayName: 'Ahmed Khan', phone: null, email: 'demo@gmail.com', photoURL: null, language: 'roman-ur', defaultVaultId: 'demo-vault', plan: 'family' });
    setMode('demo');
    router.replace('/(tabs)');
  };

  return (
    <View style={s.screen}>
      <GlowBackground />
      <View style={{ alignItems: 'center', marginBottom: 28, marginTop: 30 }}>
        <LogoMark size={84} />
        <View style={{ height: 14 }} />
        <Wordmark size={30} />
      </View>
      <View style={{marginTop: 30}}>
      <Text style={s.title}>Welcome back</Text>
      <Text style={s.subtitle}>
        {live ? 'Sign in with your email and password.' : 'Sign in with your phone number. No password needed.'}
      </Text>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {live ? (
        <View style={{ marginTop: 58 }}>
          {authMode === 'signup' && (
            <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Full name" placeholderTextColor={colors.muted} />
          )}
          <TextInput style={[s.input, { marginTop: authMode === 'signup' ? 12 : 0 }]} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor={colors.muted} />
          <TextInput style={[s.input, { marginTop: 12 }]} value={password} onChangeText={setPassword} secureTextEntry placeholder="Password (min 6 chars)" placeholderTextColor={colors.muted} />
          <View style={{ marginTop: 50 }}>
            <GradientButton label={busy ? 'Please wait…' : authMode === 'signin' ? 'Sign in' : 'Create account'} onPress={doEmailAuth} disabled={busy} />
          </View>
           <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <TouchableOpacity onPress={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}>
              <Text style={s.link}>{authMode === 'signin' ? "No account? Sign up" : 'Have an account? Sign in'}</Text>
            </TouchableOpacity>
          </View>
          {/* <View style={{ marginTop: 12 }}>
            <GradientButton label={busy ? 'Signing in…' : 'Continue anonymously (Expo Go)'} onPress={doLiveSignIn} disabled={busy} />
          </View> */}
        </View>
      ) : (
        <View>
          <TextInput style={[s.input, { marginTop: 18 }]} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+92 300 1234567" placeholderTextColor={colors.muted} />
          <View style={{ marginTop: 18 }}>
            <GradientButton label={busy ? 'Signing in…' : 'Continue'} onPress={onContinue} disabled={busy} />
          </View>
          <View style={{ marginTop: 12 }}>
            <GradientButton label="Continue with Google (demo)" onPress={onGoogle} disabled={busy} />
          </View>
        </View>
      )}
      <Text style={[s.note, { textAlign: 'center', marginTop: 22 }]}>By continuing you agree to our Privacy Policy. Your documents are never used for any purpose.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  demoNote: { backgroundColor: 'rgba(251,191,36,0.12)', color: colors.warning, borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 19, marginTop: 14, fontFamily: fonts.regular, borderWidth: 1, borderColor: 'rgba(251,191,36,0.35)' },
  liveNote: { backgroundColor: 'rgba(52,211,153,0.10)', color: colors.success, borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 19, marginTop: 14, fontFamily: fonts.regular, borderWidth: 1, borderColor: 'rgba(52,211,153,0.35)' },
  error: { backgroundColor: 'rgba(248,113,113,0.12)', color: colors.danger, borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 19, marginTop: 14, fontFamily: fonts.regular, borderWidth: 1, borderColor: 'rgba(248,113,113,0.4)' },
});
