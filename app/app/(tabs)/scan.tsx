// Scan — neon scanner frame + 1800ms beam sweep, gallery/PDF pick, manual
// type + expiry (ML Kit OCR removed; automatic OCR is Phase 2 dev build).
import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { runOcr } from '../../src/services/ocr';
import { CATEGORIES, CATEGORY_LABELS, DOCUMENT_TYPES } from '../../src/data/documentTypes';
import { useAuthStore, useDocumentsStore, useVaultStore } from '../../src/store';
import { saveDocument } from '../../src/services/documents';
import { scheduleLocalReminders } from '../../src/services/reminders';
import { GlowBackground, GradientButton, ScannerFrame } from '../../src/components/ui';
import { colors, fonts, s } from '../../src/theme';
import type { Category } from '../../src/types';

export default function Scan() {
  const [uri, setUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('other');
  const [expiry, setExpiry] = useState('');
  const [ocrNote, setOcrNote] = useState('');
  const [saving, setSaving] = useState(false);
  const user = useAuthStore((st) => st.user);
  const vault = useVaultStore((st) => st.vault);
  const addDoc = useDocumentsStore((st) => st.addDoc);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (res.canceled) return;
    const picked = res.assets[0].uri;
    setUri(picked);
    const ocr = await runOcr(picked);
    setDocType(ocr.docTypeId);
    setTitle(DOCUMENT_TYPES.find((t) => t.id === ocr.docTypeId)?.label ?? 'Document');
    if (ocr.expiryDate) setExpiry(ocr.expiryDate.toISOString().slice(0, 10));
    setOcrNote('Photo picked. Automatic text reading (OCR) is a Phase 2 dev-build feature — please check the type and date below.');
  };

  const pickPdf = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
    if (res.canceled) return;
    setUri(res.assets[0].uri);
    setOcrNote('PDF picked — expiry date is manual for PDFs in MVP.');
  };

  const onSave = async () => {
    if (!uri) { Alert.alert('Pick a document first', 'Take a photo, pick from gallery, or pick a PDF.'); return; }
    if (!title.trim()) { Alert.alert('Add a title', 'Give the document a name, e.g. Passport — Ahmed.'); return; }
    setSaving(true);
    try {
      const typeDef = DOCUMENT_TYPES.find((t) => t.id === docType) ?? DOCUMENT_TYPES[DOCUMENT_TYPES.length - 1];
      const expiryMs = expiry ? new Date(expiry + 'T00:00:00').getTime() : null;
      const id = await saveDocument({
        vaultId: vault.id, ownerId: user?.uid ?? 'demo-user', title: title.trim(), docType,
        category: typeDef.category as Category, localUri: uri, mimeType: 'image/jpeg',
        ocrText: '', expiryDate: expiryMs, docNumber: null, holderName: null, confidence: 0.7,
      });
      if (expiryMs) await scheduleLocalReminders(id, title, expiryMs);
      addDoc({ id, vaultId: vault.id, ownerId: user?.uid ?? 'demo-user', title: title.trim(), docType, category: typeDef.category as Category, fileURL: uri, thumbURL: null, mimeType: 'image/jpeg', ocrText: '', expiryDate: expiryMs, expiryStatus: expiryMs ? 'ok' : 'none', docNumber: null, holderName: null, confidence: 0.7, tags: [], notes: '', isFavourite: false, createdAt: Date.now(), updatedAt: Date.now() });
      Alert.alert('Saved', 'Document saved to your vault. Reminders are set.', [{ text: 'View', onPress: () => router.push(`/document/${id}`) }, { text: 'Done', onPress: () => router.push('/(tabs)') }]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <GlowBackground />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 }}>
        <Text style={s.title}>AI Document Scanner</Text>
        <Text style={s.subtitle}>Camera, gallery, or PDF. In this MVP, type and expiry date are entered manually — automatic text reading (OCR) comes in a Phase 2 dev build.</Text>
        <View style={{ marginTop: 18 }}><ScannerFrame height={260} /></View>
        <Text style={{ textAlign: 'center', color: colors.secondary, marginTop: 12, fontFamily: fonts.regular }}>Scanning Document… Please hold still</Text>
        <View style={{ flexDirection: 'row', marginTop: 16 }}>
          <TouchableOpacity style={[s.card, { flex: 1, alignItems: 'center', marginRight: 8 }]} onPress={pickImage}><Text style={{ color: colors.cyan, fontWeight: '600', fontFamily: fonts.semiBold }}>📷 Gallery / Camera</Text></TouchableOpacity>
          <TouchableOpacity style={[s.card, { flex: 1, alignItems: 'center' }]} onPress={pickPdf}><Text style={{ color: colors.cyan, fontWeight: '600', fontFamily: fonts.semiBold }}>📄 Pick PDF</Text></TouchableOpacity>
        </View>
        {uri && <Text style={[s.note, { marginTop: 12 }]} numberOfLines={1}>Picked: {uri}</Text>}
        {ocrNote ? <Text style={{ backgroundColor: 'rgba(57,217,232,0.10)', color: colors.cyan, borderRadius: 12, padding: 12, marginTop: 12, fontSize: 13, lineHeight: 19, borderWidth: 1, borderColor: 'rgba(57,217,232,0.35)' }}>{ocrNote}</Text> : null}
        <Text style={s.inputLabel}>Title</Text>
        <TextInput style={s.input} value={title} onChangeText={setTitle} placeholder="e.g. Passport — Ahmed" placeholderTextColor={colors.muted} />
        <Text style={s.inputLabel}>Document type</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {DOCUMENT_TYPES.slice(0, 8).map((t) => (
            <TouchableOpacity key={t.id} style={{ borderWidth: 1, borderColor: CATEGORY_LABELS[t.category].color, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, marginRight: 6, marginBottom: 6, backgroundColor: docType === t.id ? CATEGORY_LABELS[t.category].color : 'transparent' }} onPress={() => setDocType(t.id)}>
              <Text style={{ color: docType === t.id ? colors.white : CATEGORY_LABELS[t.category].color, fontFamily: fonts.semiBold }}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={s.inputLabel}>Expiry date (YYYY-MM-DD, optional)</Text>
        <TextInput style={s.input} value={expiry} onChangeText={setExpiry} placeholder="2030-03-12" placeholderTextColor={colors.muted} />
        <View style={{ marginTop: 24 }}>
          <GradientButton label={saving ? 'Saving…' : 'Save to Vault'} onPress={onSave} disabled={saving} />
        </View>
        <Text style={[s.note, { marginTop: 12 }]}>Categories: {CATEGORIES.map((c) => CATEGORY_LABELS[c].en).join(' • ')}</Text>
      </ScrollView>
    </View>
  );
}
