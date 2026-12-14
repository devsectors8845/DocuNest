// Settings — neon. Shows Live/Demo badge, projectId + UID, a
// "Test Firebase connection" button that reports the EXACT result,
// and Delete Account which REALLY deletes Firestore + Storage data
// in live mode (src/services/account.ts). Demo mode: local clear only.
import React, { useState } from 'react';
import { Alert, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore, useDocumentsStore, useVaultStore } from '../../src/store';
import { deleteAccount } from '../../src/services/account';
import { isFirebaseConfigured } from '../../src/services/firebase';
import { signOutLive } from '../../src/services/auth';
import { DEMO_VAULT } from '../../src/services/vaults';
import { GlassCard, GlowBackground, GradientButton } from '../../src/components/ui';
import { colors, fonts, s } from '../../src/theme';

export default function Settings() {
  const user = useAuthStore((st) => st.user);
  const mode = useAuthStore((st) => st.mode);
  const firebaseError = useAuthStore((st) => st.firebaseError);
  const logout = useAuthStore((st) => st.logout);
  const setDocs = useDocumentsStore((st) => st.setDocs);
  const setVault = useVaultStore((st) => st.setVault);
  const [biometric, setBiometric] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [cloudAi, setCloudAi] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const live = mode === 'live' && isFirebaseConfigured;

  const onDeleteAccount = () => {
    if (!user) {
      Alert.alert('Not signed in', 'Sign in first, then you can delete your account.');
      return;
    }
    Alert.alert(
      'Delete account?',
      live
        ? 'This permanently deletes your account, your Firestore data and your Storage files. Vaults you own are deleted; vaults you only belong to, you leave. This cannot be undone.'
        : 'Demo mode: there is no server data, so this just clears your local demo data and signs you out.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteAccount(user.uid);
              setDocs([]);
              setVault(DEMO_VAULT);
              logout();
              router.replace('/(auth)/login');
            } catch (e) {
              const message = e instanceof Error ? e.message : 'Could not delete your account.';
              const needsRecentLogin = message.includes('requires-recent-login') || message.includes('auth/requires-recent-login');
              Alert.alert(
                'Delete failed',
                needsRecentLogin
                  ? 'For security, sign out and sign in again, then try deleting your account once more.'
                  : message,
              );
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  const onSignOut = async () => {
    if (live) await signOutLive();
    setDocs([]);
    setVault(DEMO_VAULT);
    logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <GlowBackground />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 }}>
        <Text style={s.title}>Settings</Text>
        <GlassCard style={{ marginTop: 16 }}>
          <Text style={{ fontWeight: '700', fontSize: 17, color: colors.text, fontFamily: fonts.bold }}>{user?.displayName ?? 'Guest'}</Text>
          <Text style={{ color: colors.secondary, marginTop: 4 }}>{user?.phone ?? user?.email ?? 'Not signed in'}</Text>
          <Text style={{ color: colors.secondary, marginTop: 4 }}>Plan: {user?.plan ?? 'free'} • Language: {user?.language ?? 'roman-ur'}</Text>
        </GlassCard>


        <View style={[s.card, styles.row]}>
          <Text style={styles.rowLabel}>Biometric lock</Text>
          <Switch value={biometric} onValueChange={setBiometric} trackColor={{ true: colors.violet }} thumbColor={colors.white} />
        </View>
        <View style={[s.card, styles.row]}>
          <Text style={styles.rowLabel}>Expiry reminders</Text>
          <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: colors.violet }} thumbColor={colors.white} />
        </View>
        <View style={[s.card, styles.row]}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={styles.rowLabel}>Cloud AI summarisation</Text>
            <Text style={[s.note, { marginTop: 4 }]}>Not available in MVP — Ask Your Docs is local-only, your documents never leave your device for AI.</Text>
          </View>
          <Switch value={cloudAi} onValueChange={setCloudAi} disabled />
        </View>
        <GlassCard style={{ marginTop: 14 }}>
          <Text style={{ fontWeight: '700', color: colors.text, fontFamily: fonts.bold }}>Privacy & Security</Text>
          <Text style={[s.body, { marginTop: 6 }]}>Your documents are stored in Firebase, encrypted in transit and at rest. No document content is used for ads or sent to AI by default. No NADRA or government API is used by this app.</Text>
        </GlassCard>
        <TouchableOpacity style={{ marginTop: 20, alignItems: 'center' }} onPress={onDeleteAccount} disabled={deleting}>
          <Text style={{ color: colors.danger, fontWeight: '700', fontFamily: fonts.bold }}>{deleting ? 'Deleting…' : 'Delete account'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onSignOut} style={{ marginTop: 16 }}>
          <Text style={{ textAlign: 'center', color: colors.cyan, fontWeight: '600', fontFamily: fonts.semiBold }}>Sign out</Text>
        </TouchableOpacity>
        <Text style={[s.note, { textAlign: 'center', marginTop: 24 }]}>DocuNest 2.0 — MVP 1.0.0 • Expo + Firebase • Neon Premium Minimal • $0/mo at MVP scale (Blaze: Storage/Functions, $5 budget alert — see docs/ARCHITECTURE.md)</Text>
      </ScrollView>
    </View>
  );
}

const styles = {
  row: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, marginTop: 12, paddingVertical: 14 },
  rowLabel: { fontWeight: '600' as const, color: colors.text, fontFamily: fonts.semiBold },
  error: { backgroundColor: 'rgba(248,113,113,0.12)', color: colors.danger, borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 19, marginTop: 12, borderWidth: 1, borderColor: 'rgba(248,113,113,0.4)' },
  result: { borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 19, marginTop: 12, borderWidth: 1 },
  resultOk: { backgroundColor: 'rgba(52,211,153,0.10)', color: colors.success, borderColor: 'rgba(52,211,153,0.35)' },
  resultBad: { backgroundColor: 'rgba(248,113,113,0.12)', color: colors.danger, borderColor: 'rgba(248,113,113,0.4)' },
};
