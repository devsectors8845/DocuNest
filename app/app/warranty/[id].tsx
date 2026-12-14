// Warranty claim — neon. Drafts a WhatsApp claim message for the shop.
import React, { useState } from 'react';
import { Alert, Share, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { draftClaimMessage } from '../../src/services/warranties';
import { GlassCard, GlowBackground, GradientButton } from '../../src/components/ui';
import { colors, s } from '../../src/theme';

export default function WarrantyDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [status, setStatus] = useState('Draft');
  const message = draftClaimMessage({
    id: String(id ?? 'demo'), vaultId: 'demo-vault', documentId: null,
    productName: 'Samsung Fridge', brand: 'Samsung', shopName: 'Lahore Electronics',
    purchaseDate: Date.now() - 300 * 86_400_000, warrantyMonths: 12,
    warrantyEnd: Date.now() + 20 * 86_400_000, status: 'expiring',
  });
  return (
    <View style={s.screen}>
      <GlowBackground />
      <TouchableOpacity onPress={() => router.back()}><Text style={s.link}>‹ Back</Text></TouchableOpacity>
      <Text style={[s.title, { marginTop: 12 }]}>Warranty Claim</Text>
      <Text style={[s.subtitle, { marginTop: 4 }]}>Status: {status}</Text>
      <GlassCard style={{ marginTop: 16 }}>
        <Text style={[s.body, { lineHeight: 22 }]}>{message}</Text>
      </GlassCard>
      <View style={{ marginTop: 20 }}>
        <GradientButton label="Send via WhatsApp" onPress={async () => { await Share.share({ message }); setStatus('Sent'); }} />
      </View>
      <TouchableOpacity style={{ alignItems: 'center', marginTop: 16 }} onPress={() => { setStatus('Resolved'); Alert.alert('Marked resolved', 'Warranty marked as claimed/resolved.'); }}>
        <Text style={{ color: colors.cyan, fontWeight: '600' }}>Mark resolved</Text>
      </TouchableOpacity>
    </View>
  );
}
