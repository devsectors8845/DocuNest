// Neon glass document card + category chip.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CATEGORY_LABELS } from '../data/documentTypes';
import type { DocuNestDocument } from '../types';
import { expiryLabel } from '../utils/dates';
import { colors, fonts, radius } from '../theme';

export function DocumentCard({ doc, onPress }: { doc: DocuNestDocument; onPress: () => void }) {
  const cat = CATEGORY_LABELS[doc.category];
  const badgeColor = doc.expiryStatus === 'expired' ? colors.danger : doc.expiryStatus === 'expiring' ? colors.warning : colors.success;
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <LinearGradient
        colors={['rgba(135,87,255,0.35)', 'rgba(57,139,255,0.25)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.thumb}
      >
        <Text style={styles.thumbText}>{doc.title.slice(0, 2).toUpperCase()}</Text>
      </LinearGradient>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>{doc.title}</Text>
        <Text style={styles.meta}>{cat.en} • {doc.docType}</Text>
        <Text style={[styles.expiry, { color: badgeColor }]}>{expiryLabel(doc.expiryDate)}</Text>
      </View>
      <Text style={styles.chev}>›</Text>
    </Pressable>
  );
}

export function CategoryChip({ label, color, active, onPress }: { label: string; color: string; active: boolean; onPress: () => void }) {
  if (active) {
    return (
      <Pressable onPress={onPress} style={{ marginRight: 8, marginBottom: 8 }}>
        <LinearGradient colors={[colors.violet, colors.blue]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.chipGrad}>
          <Text style={[styles.chipText, { color: colors.white }]}>{label}</Text>
        </LinearGradient>
      </Pressable>
    );
  }
  return (
    <Pressable onPress={onPress} style={[styles.chip, { borderColor: color }]}>
      <Text style={[styles.chipText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 10 },
  thumb: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  thumbText: { fontSize: 18, fontWeight: '700', color: colors.white, fontFamily: fonts.bold },
  body: { flex: 1, marginLeft: 12 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text, fontFamily: fonts.semiBold },
  meta: { fontSize: 13, color: colors.secondary, marginTop: 2, fontFamily: fonts.regular },
  expiry: { fontSize: 13, fontWeight: '600', marginTop: 2, fontFamily: fonts.semiBold },
  chev: { fontSize: 22, color: colors.muted },
  chip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8, marginBottom: 8 },
  chipGrad: { borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { fontSize: 13, fontWeight: '600', fontFamily: fonts.semiBold },
});
