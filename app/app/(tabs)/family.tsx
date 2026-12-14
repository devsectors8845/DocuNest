// Family Vault — neon. Sender abroad pays $4.99/mo; family in Pakistan free.
import React from 'react';
import { Alert, Share, Text, TouchableOpacity, View } from 'react-native';
import { useVaultStore } from '../../src/store';
import { GlassCard, GlowBackground } from '../../src/components/ui';
import { colors, fonts, s } from '../../src/theme';

export default function Family() {
  const vault = useVaultStore((st) => st.vault);
  const invite = async () => {
    await Share.share({ message: `Join my DocuNest Family Vault "${vault.name}" — code: ${vault.inviteCode}. Download DocuNest and enter the code to join.` });
  };
  return (
    <View style={s.screen}>
      <GlowBackground />
      <Text style={s.title}>Family Vault</Text>
      <GlassCard style={{ marginTop: 18 }}>
        <Text style={{ color: colors.text, fontSize: 19, fontWeight: '700', fontFamily: fonts.bold }}>{vault.name}</Text>
        <Text style={{ color: colors.secondary, marginTop: 6 }}>{vault.type} • {vault.memberIds.length} member(s)</Text>
        <Text style={{ color: colors.cyan, marginTop: 6, fontFamily: fonts.semiBold }}>Invite code: {vault.inviteCode}</Text>
      </GlassCard>
      <View style={{ marginTop: 16 }}>
        <TouchableOpacity onPress={invite} style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, alignItems: 'center' }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontFamily: fonts.bold }}>Invite via WhatsApp</Text>
        </TouchableOpacity>
      </View>
      <GlassCard style={{ marginTop: 16 }}>
        <Text style={{ fontWeight: '700', fontSize: 16, color: colors.text, fontFamily: fonts.bold }}>Family Vault — $4.99/mo</Text>
        <Text style={[s.body, { marginTop: 8 }]}>Paid by the sender abroad. Family in Pakistan uses it free. Unlimited documents, Ask AI, playbooks, warranty claims.</Text>
        <Text style={{ color: colors.warning, marginTop: 10, fontSize: 13, lineHeight: 19 }}>MVP note: Family Vault is free during the MVP. Play Billing (via RevenueCat) goes live in v1.1 — no payment is taken in this build.</Text>
      </GlassCard>
      <TouchableOpacity onPress={() => Alert.alert('Members', 'Member management (remove / change role) is owner-only and lives in Firestore rules. See docs/FIRESTORE-DATA-MODEL.md.')} style={{ marginTop: 18 }}>
        <Text style={s.link}>Manage members →</Text>
      </TouchableOpacity>
    </View>
  );
}
