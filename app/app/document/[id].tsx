// Document detail — neon, with Details / Playbook / Share tabs and a
// 350ms fade+scale entrance (shared-element-style opening in Expo Go).
import React, { useState } from 'react';
import { Alert, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useDocumentsStore } from '../../src/store';
import { getPlaybook } from '../../src/data/playbooks';
import { formatDate, expiryLabel, formatPKR } from '../../src/utils/dates';
import { deleteDocument } from '../../src/services/documents';
import { createShare, shareLink } from '../../src/services/sharing';
import { GlassCard, GlowBackground, GradientButton } from '../../src/components/ui';
import { colors, fonts, motion, s } from '../../src/theme';

export default function DocumentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const docs = useDocumentsStore((st) => st.docs);
  const doc = docs.find((d) => d.id === id);
  const [tab, setTab] = useState<'details' | 'playbook' | 'share'>('details');
  const [done, setDone] = useState<Record<number, boolean>>({});
  const playbook = doc ? getPlaybook(doc.docType) : undefined;

  if (!doc) {
    return <View style={s.screen}><GlowBackground /><Text style={s.title}>Document not found</Text></View>;
  }

  const onShare = async () => {
    const token = await createShare(doc.vaultId, doc.id, doc.ownerId, '24h');
    await Share.share({ message: `DocuNest — ${doc.title}: ${shareLink(token)} (expires in 24h)` });
  };

  const onDelete = () => {
    Alert.alert('Delete document?', 'This removes it from your vault.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteDocument(doc.vaultId, doc.id); router.back(); } },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <GlowBackground />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 }}>
        <Animated.View entering={FadeIn.duration(motion.documentOpenMs)}>
          <TouchableOpacity onPress={() => router.back()}><Text style={s.link}>‹ Back</Text></TouchableOpacity>
          <Text style={[s.title, { marginTop: 12 }]}>{doc.title}</Text>
          <Text style={[s.subtitle, { marginTop: 4 }]}>{doc.docType} • {doc.category}</Text>
          <Text style={{ color: colors.warning, fontWeight: '700', marginTop: 8, fontFamily: fonts.bold }}>{expiryLabel(doc.expiryDate)} {doc.expiryDate ? `— ${formatDate(doc.expiryDate)}` : ''}</Text>

          <View style={{ flexDirection: 'row', marginTop: 18 }}>
            {(['details', 'playbook', 'share'] as const).map((t) => (
              <TouchableOpacity key={t} onPress={() => setTab(t)} style={{ borderWidth: 1, borderColor: tab === t ? colors.violet : colors.border, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, backgroundColor: tab === t ? colors.violet : 'transparent' }}>
                <Text style={{ color: tab === t ? colors.white : colors.secondary, fontWeight: '600', textTransform: 'capitalize', fontFamily: fonts.semiBold }}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab === 'details' && (
            <View style={{ marginTop: 16 }}>
              <GlassCard>
                <Text style={styles.label}>Holder: {doc.holderName ?? '—'}</Text>
                <Text style={styles.label}>Doc number: {doc.docNumber ?? '—'}</Text>
                <Text style={styles.label}>OCR confidence: {Math.round(doc.confidence * 100)}%</Text>
                <Text style={[s.body, { marginTop: 12 }]}>{doc.ocrText ? doc.ocrText.slice(0, 500) : 'No extracted text — text was entered manually in this MVP (automatic OCR is a Phase 2 dev-build feature).'}</Text>
              </GlassCard>
              <TouchableOpacity style={{ marginTop: 20, alignItems: 'center' }} onPress={onDelete}><Text style={{ color: colors.danger, fontWeight: '700', fontFamily: fonts.bold }}>Delete document</Text></TouchableOpacity>
            </View>
          )}

          {tab === 'playbook' && (
            <View style={{ marginTop: 16 }}>
              {playbook ? (
                <GlassCard>
                  <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, fontFamily: fonts.bold }}>{playbook.title} — {playbook.titleUr}</Text>
                  <Text style={[s.body, { marginTop: 8 }]}>Fee: {formatPKR(playbook.feePKR)} • {playbook.feeNote}</Text>
                  <Text style={[s.body, { marginTop: 4 }]}>Challan: {playbook.challan}</Text>
                  <Text style={[s.body, { marginTop: 4 }]}>Office: {playbook.office}</Text>
                  <Text style={[s.body, { marginTop: 4 }]}>Time: {playbook.processingTime}</Text>
                  <Text style={styles.section}>Required documents</Text>
                  {playbook.requiredDocs.map((d, i) => <Text key={i} style={styles.step}>• {d}</Text>)}
                  <Text style={styles.section}>Steps</Text>
                  {playbook.steps.map((stp, i) => (
                    <TouchableOpacity key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 6 }} onPress={() => setDone((p) => ({ ...p, [i]: !p[i] }))}>
                      <Text style={{ fontSize: 18 }}>{done[i] ? '☑' : '☐'}</Text>
                      <Text style={[styles.step, { textDecorationLine: done[i] ? 'line-through' : 'none' }]}>{i + 1}. {stp.title} — {stp.detail}</Text>
                    </TouchableOpacity>
                  ))}
                  <View style={{ marginTop: 18 }}>
                    <GradientButton label="Open full playbook" onPress={() => router.push(`/playbook/${doc.docType}`)} />
                  </View>
                </GlassCard>
              ) : (
                <Text style={s.body}>No renewal playbook for this document type yet. Playbooks are in src/data/playbooks.ts — add one for “{doc.docType}”.</Text>
              )}
            </View>
          )}

          {tab === 'share' && (
            <View style={{ marginTop: 16 }}>
              <GlassCard>
                <Text style={s.body}>Create a link that expires in 24 hours. The recipient sees only this document, and you can revoke the link any time.</Text>
                <View style={{ marginTop: 16 }}>
                  <GradientButton label="Share (24h link)" onPress={onShare} />
                </View>
              </GlassCard>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = {
  label: { marginTop: 10, color: colors.text, fontFamily: fonts.regular, fontSize: 15 },
  section: { fontWeight: '700' as const, color: colors.text, fontFamily: fonts.bold, marginTop: 16, marginBottom: 6 },
  step: { color: colors.secondary, marginTop: 4, lineHeight: 20, flex: 1, fontFamily: fonts.regular },
};
