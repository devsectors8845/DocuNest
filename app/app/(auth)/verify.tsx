// OTP screen — DEMO MODE ONLY. Live mode never reaches here: Login
// signs in with Firebase Auth directly. Demo: any 6-digit code works.
import React, { useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../src/store';
import { isFirebaseConfigured } from '../../src/services/firebase';
import { GlowBackground, GradientButton, LogoMark } from '../../src/components/ui';
import { colors, s } from '../../src/theme';

export default function Verify() {
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const [code, setCode] = useState('');
  const setUser = useAuthStore((st) => st.setUser);
  const setMode = useAuthStore((st) => st.setMode);
  const onVerify = () => {
    if (isFirebaseConfigured) {
      // Live mode should never land here — send the user back to Login,
      // where Firebase Auth signs them in. Never create a demo user live.
      router.replace('/(auth)/login');
      return;
    }
    if (code.replace(/\D/g, '').length !== 6) {
      Alert.alert('Enter the 6-digit code', 'Demo hint: 123456');
      return;
    }
    setUser({
      uid: 'demo-user',
      displayName: 'Ahmed Khan',
      phone: typeof phone === 'string' ? phone : '+923001234567',
      email: null,
      photoURL: null,
      language: 'roman-ur',
      defaultVaultId: 'demo-vault',
      plan: 'family',
    });
    setMode('demo');
    router.replace('/(tabs)');
  };
  return (
    <View style={s.screen}>
      <GlowBackground />
      <View style={{ alignItems: 'center', marginBottom: 28 }}><LogoMark size={72} /></View>
      <Text style={s.title}>Enter the code</Text>
      <Text style={s.subtitle}>
        We sent a 6-digit code to {typeof phone === 'string' ? phone : 'your phone'}. In production this uses Firebase Phone Auth.
      </Text>
      <Text style={{ backgroundColor: 'rgba(57,217,232,0.10)', color: colors.cyan, borderRadius: 12, padding: 12, fontSize: 13, marginTop: 14, borderWidth: 1, borderColor: 'rgba(57,217,232,0.35)' }}>
        Demo hint: enter 123456 (any 6-digit code works in demo mode).
      </Text>
      <TextInput
        style={[s.input, { marginTop: 18, fontSize: 22, letterSpacing: 6, textAlign: 'center' }]}
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        placeholder="123456"
        placeholderTextColor={colors.muted}
        maxLength={6}
      />
      <View style={{ marginTop: 18 }}>
        <GradientButton label="Verify & continue" onPress={onVerify} />
      </View>
      <TouchableOpacity onPress={() => router.replace('/(auth)/login')} style={{ marginTop: 18, alignItems: 'center' }}>
        <Text style={s.link}>Change number</Text>
      </TouchableOpacity>
    </View>
  );
}
