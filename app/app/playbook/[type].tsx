// Renewal playbook — neon. Static content, no NADRA / government API.
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { getPlaybook } from '../../src/data/playbooks';
import { formatPKR } from '../../src/utils/dates';
import { GlassCard, GlowBackground } from '../../src/components/ui';
import { colors, fonts, s } from '../../src/theme';

export default function PlaybookScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const pb = getPlaybook(type ?? '');
  if (!pb) {
    return <View style={s.screen}><GlowBackground /><Text style={s.title}>No playbook yet for “{type}”.</Text></View>;
  }
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <GlowBackground />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 }}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.link}>‹ Back</Text></TouchableOpacity>
        <Text style={[s.title, { marginTop: 12 }]}>{pb.title}</Text>
        <Text style={[s.subtitle, { marginTop: 4 }]}>{pb.titleUr} • Fee: {formatPKR(pb.feePKR)}</Text>
        <GlassCard style={{ marginTop: 16 }}>
          <Text style={s.body}>{pb.feeNote}</Text>
          <Text style={[s.body, { marginTop: 8 }]}>Challan: {pb.challan}</Text>
          <Text style={[s.body, { marginTop: 8 }]}>Office: {pb.office}</Text>
          <Text style={[s.body, { marginTop: 8 }]}>Time: {pb.processingTime}</Text>
          <Text style={styles.section}>Required documents</Text>
          {pb.requiredDocs.map((d, i) => <Text key={i} style={styles.item}>• {d}</Text>)}
          <Text style={styles.section}>Steps</Text>
          {pb.steps.map((stp, i) => <Text key={i} style={styles.item}>{i + 1}. {stp.title} — {stp.detail}</Text>)}
        </GlassCard>
        <Text style={[s.note, { marginTop: 18 }]}>Playbooks are static content in Firestore. No NADRA / government API is used.</Text>
      </ScrollView>
    </View>
  );
}

const styles = {
  section: { fontWeight: '700' as const, color: colors.text, fontFamily: fonts.bold, marginTop: 16, marginBottom: 6 },
  item: { color: colors.secondary, marginTop: 4, lineHeight: 20, fontFamily: fonts.regular },
};
