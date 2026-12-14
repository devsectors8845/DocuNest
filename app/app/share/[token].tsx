// Share link landing — neon. In production this checks Firestore
// shares/{token} for expiry + revoked, then shows the document.
import React from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { GlowBackground, LogoMark, Wordmark } from '../../src/components/ui';
import { s } from '../../src/theme';

export default function ShareLanding() {
  const { token } = useLocalSearchParams<{ token: string }>();
  return (
    <View style={[s.screen, { alignItems: 'center', justifyContent: 'center' }]}>
      <GlowBackground />
      <LogoMark size={84} />
      <View style={{ height: 14 }} />
      <Wordmark size={30} />
      <Text style={[s.title, { marginTop: 24, textAlign: 'center' }]}>Shared document</Text>
      <Text style={[s.subtitle, { textAlign: 'center' }]}>Link token: {token}</Text>
      <Text style={[s.subtitle, { textAlign: 'center' }]}>In production this screen checks the share in Firestore (expiry + revoked) before showing the file. Expired or revoked links show “This link has expired”.</Text>
    </View>
  );
}
