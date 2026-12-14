// Dashboard — neon (design boards: greeting, storage ring 24% 2.4GB/10GB,
// Scan/Upload/Search actions, Collections, Upcoming Expiry).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { DocumentCard, CategoryChip } from '../../src/components/DocumentCard';
import { VaultCard } from '../../src/components/VaultCard';
import { GlassCard, GlowBackground, StorageRing } from '../../src/components/ui';
import { CATEGORIES, CATEGORY_LABELS } from '../../src/data/documentTypes';
import { useAuthStore, useDocumentsStore, useVaultStore } from '../../src/store';
import { listDocuments } from '../../src/services/documents';
import { ensureLiveVault } from '../../src/services/vaults';
import { isFirebaseConfigured } from '../../src/services/firebase';
import { colors, fonts, motion, s } from '../../src/theme';

const COLLECTIONS = [
  { key: 'personal', label: 'Personal', icon: '◈' },
  { key: 'work', label: 'Work', icon: '▣' },
  { key: 'education', label: 'Education', icon: '🎓' },
  { key: 'receipts', label: 'Receipts', icon: '🧾' },
] as const;

export default function Home() {
  const user = useAuthStore((st) => st.user);
  const mode = useAuthStore((st) => st.mode);
  const vault = useVaultStore((st) => st.vault);
  const setVault = useVaultStore((st) => st.setVault);
  const { docs, setDocs } = useDocumentsStore();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [loadError, setLoadError] = useState<string | null>(null);
  const loadedFor = useRef<string>('');

  // Live mode: load/create the REAL Firestore vault for this UID, then
  // load its documents only. Demo mode: demo vault + demo docs only.
  useEffect(() => {
    const key = `${mode}:${user?.uid ?? ''}`;
    if (!user || loadedFor.current === key) return;
    loadedFor.current = key;
    (async () => {
      try {
        if (mode === 'live' && isFirebaseConfigured && user) {
          let v = vault;
          if (!v.id || v.id === 'demo-vault') {
            v = await ensureLiveVault(user.uid);
            setVault(v);
          }
          setDocs(await listDocuments(v.id));
        } else {
          setDocs(await listDocuments('demo-vault'));
        }
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, [mode, user, vault, setVault, setDocs]);

  const expiring = useMemo(() => docs.filter((d) => d.expiryStatus === 'expiring' || d.expiryStatus === 'expired'), [docs]);
  const filtered = useMemo(() => {
    let list = docs;
    if (cat !== 'all') list = list.filter((d) => d.category === cat);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((d) => d.title.toLowerCase().includes(q) || d.docType.includes(q) || d.ocrText.toLowerCase().includes(q));
    }
    return list;
  }, [docs, cat, query]);
  const counts = useMemo(() => ({
    personal: docs.filter((d) => ['identity', 'travel', 'health', 'legal'].includes(d.category)).length,
    work: docs.filter((d) => ['finance', 'property'].includes(d.category)).length,
    education: docs.filter((d) => d.category === 'education').length,
    receipts: docs.filter((d) => d.docType === 'receipt').length,
  }), [docs]);

  const firstName = user?.displayName?.split(' ')[0] ?? 'Friend';
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <GlowBackground />
      <FlatList
        data={filtered}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 }}
        ListHeaderComponent={
          <View>
            <Text style={styles.hello}>Good evening,</Text>
            <Text style={styles.name}>{firstName} 👋</Text>
            {loadError ? <Text style={styles.error}>{loadError}</Text> : null}
            <View style={{ height: 16 }} />
            <GlassCard><StorageRing percent={24} used="2.4 GB" total="10 GB" /></GlassCard>
            <View style={styles.actions}>
              <Pressable style={styles.action} onPress={() => router.push('/(tabs)/scan')}>
                <Text style={styles.actionIcon}>＋</Text><Text style={styles.actionLabel}>Scan</Text>
              </Pressable>
              <Pressable style={styles.action} onPress={() => router.push('/(tabs)/scan')}>
                <Text style={styles.actionIcon}>⇪</Text><Text style={styles.actionLabel}>Upload</Text>
              </Pressable>
              <Pressable style={styles.action} onPress={() => router.push('/(tabs)/ask')}>
                <Text style={styles.actionIcon}>⌕</Text><Text style={styles.actionLabel}>Search</Text>
              </Pressable>
            </View>
            <View style={{ height: 8 }} />
            <VaultCard vault={vault} docCount={docs.length} expiringCount={expiring.length} onPress={() => router.push('/(tabs)/family')} />
            <View style={styles.sectionRow}>
              <Text style={s.sectionTitle}>Your Collections</Text>
              <Text style={{ color: colors.cyan, fontFamily: fonts.semiBold }}>See all →</Text>
            </View>
            <View style={styles.collections}>
              {COLLECTIONS.map((c) => (
                <View key={c.key} style={styles.collection}>
                  <Text style={{ fontSize: 20 }}>{c.icon}</Text>
                  <Text style={styles.collectionLabel}>{c.label}</Text>
                  <Text style={styles.collectionCount}>{counts[c.key]} files</Text>
                </View>
              ))}
            </View>
            {expiring.length > 0 && (
              <Pressable onPress={() => router.push('/(tabs)/scan')}>
                <GlassCard style={styles.expiryCard}>
                  <Text style={{ fontSize: 18 }}>🔔</Text>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.expiryTitle}>Upcoming Expiry</Text>
                    <Text style={styles.expiryBody}>{expiring[0].title} is due soon — tap to see its Renewal Playbook.</Text>
                  </View>
                  <Text style={{ color: colors.secondary, fontSize: 18 }}>›</Text>
                </GlassCard>
              </Pressable>
            )}
            <TextInput style={[s.input, { marginTop: 16 }]} placeholder="Search documents…" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} />
            <View style={styles.chips}>
              <CategoryChip label="All" color={colors.violet} active={cat === 'all'} onPress={() => setCat('all')} />
              {CATEGORIES.map((c) => (
                <CategoryChip key={c} label={CATEGORY_LABELS[c].en} color={CATEGORY_LABELS[c].color} active={cat === c} onPress={() => setCat(c)} />
              ))}
            </View>
            {filtered.length === 0 && (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>{mode === 'live' ? 'Your vault is empty' : 'Your vault is empty'}</Text>
                <Text style={styles.emptyBody}>
                  {mode === 'live'
                    ? 'No documents in your live Firebase vault yet. Scan your first document — CNIC, passport, licence, or a receipt.'
                    : 'Scan your first document — CNIC, passport, licence, or a receipt.'}
                </Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInUp.duration(motion.cardEntranceMs).delay(index * 60)}>
            <DocumentCard doc={item} onPress={() => router.push(`/document/${item.id}`)} />
          </Animated.View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hello: { fontSize: 15, color: colors.secondary, fontFamily: fonts.regular },
  name: { fontSize: 26, fontWeight: '800', color: colors.text, fontFamily: fonts.extraBold, marginTop: 2 },
  error: { backgroundColor: 'rgba(248,113,113,0.12)', color: colors.danger, borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 19, marginTop: 12, borderWidth: 1, borderColor: 'rgba(248,113,113,0.4)' },
  actions: { flexDirection: 'row', marginTop: 14 },
  action: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginRight: 10 },
  actionIcon: { fontSize: 20, color: colors.cyan, fontFamily: fonts.bold },
  actionLabel: { color: colors.text, fontSize: 13, fontWeight: '600', marginTop: 4, fontFamily: fonts.semiBold },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 12 },
  collections: { flexDirection: 'row' },
  collection: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 12, alignItems: 'center', marginRight: 8 },
  collectionLabel: { color: colors.text, fontSize: 12, fontWeight: '600', marginTop: 6, fontFamily: fonts.semiBold },
  collectionCount: { color: colors.secondary, fontSize: 11, marginTop: 2 },
  expiryCard: { flexDirection: 'row', alignItems: 'center', marginTop: 14, borderColor: 'rgba(251,191,36,0.4)' },
  expiryTitle: { color: colors.text, fontWeight: '700', fontFamily: fonts.bold },
  expiryBody: { color: colors.secondary, fontSize: 13, marginTop: 2, lineHeight: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14, marginBottom: 8 },
  empty: { alignItems: 'center', marginTop: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text, fontFamily: fonts.bold },
  emptyBody: { color: colors.secondary, textAlign: 'center', marginTop: 8, paddingHorizontal: 32, lineHeight: 21 },
});
