// Neon gradient vault card.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Vault } from '../types';
import { colors, fonts, radius } from '../theme';

export function VaultCard({ vault, docCount, expiringCount, onPress }: { vault: Vault; docCount: number; expiringCount: number; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <LinearGradient colors={[colors.violet, colors.blue]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View style={styles.nest}>
          <Text style={styles.nestText}>◈</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{vault.name}</Text>
          <Text style={styles.meta}>{docCount} documents • {vault.memberIds.length} member{vault.memberIds.length === 1 ? '' : 's'}</Text>
          {expiringCount > 0 && <Text style={styles.alert}>{expiringCount} expiring soon</Text>}
        </View>
        <Text style={styles.chev}>›</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: 16, flexDirection: 'row', alignItems: 'center' },
  nest: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  nestText: { color: colors.white, fontSize: 22 },
  name: { color: colors.white, fontSize: 17, fontWeight: '700', fontFamily: fonts.bold },
  meta: { color: 'rgba(245,245,255,0.85)', fontSize: 13, marginTop: 2, fontFamily: fonts.regular },
  alert: { color: '#FDE68A', fontSize: 13, fontWeight: '600', marginTop: 4, fontFamily: fonts.semiBold },
  chev: { color: colors.white, fontSize: 22 },
});
