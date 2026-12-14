// Ask AI — neon chat with breathing orb. Local-first: answers come only
// from the user's own vault. Cloud AI is off by default.
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useVaultStore } from '../../src/store';
import { askDocs } from '../../src/services/askAi';
import { AiOrb, GlowBackground } from '../../src/components/ui';
import { colors, fonts, s } from '../../src/theme';

interface Msg { role: 'user' | 'ai'; text: string; }
const SUGGESTIONS = [
  'Passport kab expire ho rahi hai?',
  'Show warranties expiring this month',
  'Car token kab due hai?',
];

export default function Ask() {
  const vault = useVaultStore((st) => st.vault);
  const [messages, setMessages] = useState<Msg[]>([{ role: 'ai', text: 'Assalam-o-Alaikum! Ask me about your vault — expiry dates, warranties, or any document. Answers come only from your own documents.' }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (q: string) => {
    if (!q.trim() || busy) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setBusy(true);
    try {
      const ans = await askDocs(vault.id, q);
      setMessages((m) => [...m, { role: 'ai', text: ans.text }]);
    } catch {
      setMessages((m) => [...m, { role: 'ai', text: 'Sorry, I could not search your vault right now. Try again.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <GlowBackground />
      <View style={{ paddingHorizontal: 20, paddingTop: 56, alignItems: 'center' }}>
        <AiOrb size={88} />
        <Text style={[s.title, { marginTop: 14 }]}>How can I help you?</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }} style={{ flex: 1 }}>
        {messages.map((m, i) => (
          <View key={i} style={[styles.bubble, m.role === 'user' ? styles.user : styles.ai]}>
            <Text style={{ color: m.role === 'user' ? colors.white : colors.text, lineHeight: 21, fontFamily: fonts.regular }}>{m.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        <Text style={{ color: colors.secondary, fontSize: 13, marginBottom: 8, fontFamily: fonts.medium }}>Try searching for:</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {SUGGESTIONS.map((sg) => (
            <TouchableOpacity key={sg} style={styles.sug} onPress={() => send(sg)}>
              <Text style={styles.sugText}>{sg}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.inputRow}>
          <TextInput style={[s.input, { flex: 1 }]} value={input} onChangeText={setInput} placeholder="Find my electricity bill…" placeholderTextColor={colors.muted} onSubmitEditing={() => send(input)} returnKeyType="send" />
          <TouchableOpacity style={styles.send} onPress={() => send(input)}>
            <Text style={{ color: colors.white, fontWeight: '700', fontFamily: fonts.bold }}>➤</Text>
          </TouchableOpacity>
        </View>
        <Text style={[s.note, { textAlign: 'center', marginTop: 8 }]}>Answers come only from your vault. Cloud AI is off by default.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { borderRadius: 16, padding: 13, marginBottom: 8, maxWidth: '88%' },
  user: { backgroundColor: colors.violet, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  ai: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  sug: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7, marginRight: 6, marginBottom: 6 },
  sugText: { color: colors.cyan, fontSize: 13, fontFamily: fonts.medium },
  inputRow: { flexDirection: 'row', marginTop: 8 },
  send: { backgroundColor: colors.violet, borderRadius: 14, width: 50, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
});
