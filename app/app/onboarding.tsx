// Onboarding — 3 neon pages (design boards: splash, secure home, find in seconds).
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useAuthStore } from '../src/store';
import { GlowBackground, GradientButton, LogoMark } from '../src/components/ui';
import { colors, fonts, motion, s } from '../src/theme';

const PAGES = [
  { title: 'Your documents,\none secure home.', body: 'Keep all your important files safe and organized in one place.' },
  { title: 'Scan. Save.\nNever lose it.', body: 'Scan any document with your camera. DocuNest reads it, files it, and remembers its expiry.' },
  { title: 'Find anything\nin seconds.', body: 'Powered by AI search and smart categorization — passport, CNIC, bill, warranty.' },
];

export default function Onboarding() {
  const [page, setPage] = useState(0);
  const setHasSeenOnboarding = useAuthStore((s) => s.setHasSeenOnboarding);
  const finish = () => {
    setHasSeenOnboarding(true);
    router.replace('/(auth)/login');
  };
  return (
    <View style={s.screen}>
      <GlowBackground />
      <Animated.View key={page} entering={FadeInUp.duration(motion.cardEntranceMs)} style={styles.hero}>
        <LogoMark size={110} />
        <Text style={styles.title}>{PAGES[page].title}</Text>
        <Text style={styles.body}>{PAGES[page].body}</Text>
      </Animated.View>
      <View style={styles.dots}>
        {PAGES.map((_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i === page ? colors.violet : colors.surface2, width: i === page ? 26 : 8 }]} />
        ))}
      </View>
      <GradientButton label={page < 2 ? 'Next →' : 'Get Started →'} onPress={() => (page < 2 ? setPage(page + 1) : finish())} />
      <TouchableOpacity onPress={finish} style={{ marginTop: 18, alignItems: 'center' }}>
        <Text style={{ color: colors.secondary, fontFamily: fonts.medium }}>Skip</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 30, fontWeight: '800', color: colors.text, fontFamily: fonts.extraBold, lineHeight: 38, textAlign: 'center', marginTop: 36 },
  body: { fontSize: 16, color: colors.secondary, marginTop: 14, lineHeight: 24, textAlign: 'center', paddingHorizontal: 16, fontFamily: fonts.regular },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 28 },
  dot: { height: 8, borderRadius: 4, marginRight: 6 },
});
