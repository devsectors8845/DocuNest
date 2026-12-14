// Shared neon UI: gradient button, glass card, screen shell, logo mark,
// mode badge, storage ring, scanner beam, AI orb. Used by every screen.
import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors, fonts, motion, radius, s } from '../theme';

export function GlowBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.glowViolet} />
      <View style={styles.glowBlue} />
      <View style={styles.glowCyan} />
    </View>
  );
}

export function Screen({
  children,
  scroll,
  style,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
}) {
  if (scroll) {
    return (
      <View style={s.screenScroll}>
        <GlowBackground />
        <ScrollView contentContainerStyle={[styles.scrollContent, style]} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      </View>
    );
  }
  return (
    <View style={[s.screen, style]}>
      <GlowBackground />
      {children}
    </View>
  );
}

export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

/** Gradient primary button. Press scales to 0.97 in 150ms. */
export function GradientButton({
  label,
  onPress,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[anim, { opacity: disabled ? 0.6 : 1 }, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        onPressIn={() => { scale.value = withTiming(0.97, { duration: motion.buttonMs }); }}
        onPressOut={() => { scale.value = withTiming(1, { duration: motion.buttonMs }); }}
      >
        <LinearGradient
          colors={[colors.violet, colors.blue]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBtn}
        >
          <Text style={styles.gradientBtnText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.ghostBtn}>
      <Text style={styles.ghostBtnText}>{label}</Text>
    </Pressable>
  );
}

/** Orbital logo mark: gradient tile, document lines, lock badge. */
export function LogoMark({ size = 96 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.orbit, { width: size + 28, height: size + 28, left: -14, top: -14, borderRadius: (size + 28) / 2 }]} />
      <LinearGradient
        colors={[colors.violet, colors.blue, colors.cyan]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ width: size, height: size, borderRadius: size * 0.28, alignItems: 'center', justifyContent: 'center' }}
      >
        <View style={{ width: size * 0.52, height: size * 0.62, backgroundColor: colors.bg, borderRadius: size * 0.08, padding: size * 0.1 }}>
          <View style={{ height: size * 0.07, backgroundColor: colors.violet, borderRadius: 3, marginBottom: size * 0.06 }} />
          <View style={{ height: size * 0.07, backgroundColor: colors.blue, borderRadius: 3, marginBottom: size * 0.06 }} />
          <View style={{ height: size * 0.07, width: '65%', backgroundColor: colors.cyan, borderRadius: 3 }} />
        </View>
        <View style={styles.lockBadge}>
          <Text style={{ fontSize: size * 0.16 }}>🔒</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

export function Wordmark({ size = 34 }: { size?: number }) {
  return (
    <Text style={{ fontSize: size, fontFamily: fonts.extraBold, fontWeight: '800', color: colors.text, letterSpacing: 0.5 }}>
      Docu<Text style={{ color: colors.violet }}>Nest</Text>
    </Text>
  );
}

/** Live vs Demo badge. Live shows projectId + truncated UID. */
export function ModeBadge({
  live,
  projectId,
  uid,
}: {
  live: boolean;
  projectId?: string;
  uid?: string;
}) {
  return (
    <View style={[styles.badge, live ? styles.badgeLive : styles.badgeDemo]}>
      <Text style={[styles.badgeDot, { color: live ? colors.success : colors.warning }]}>●</Text>
      <Text style={styles.badgeText}>
        {live ? `Live Firebase${projectId ? ` • ${projectId}` : ''}${uid ? ` • ${uid.slice(0, 6)}…` : ''}` : 'Demo Mode — no Firebase keys yet'}
      </Text>
    </View>
  );
}

/** Storage ring: 24% of 10 GB used (2.4 GB), as on the design boards. */
export function StorageRing({ percent = 24, used = '2.4 GB', total = '10 GB' }: { percent?: number; used?: string; total?: string }) {
  return (
    <View style={styles.ringWrap}>
      <View style={styles.ring}>
        <Text style={styles.ringPct}>{percent}%</Text>
      </View>
      <View>
        <Text style={styles.ringLabel}>Total Storage</Text>
        <Text style={styles.ringValue}>
          {used} <Text style={{ color: colors.secondary, fontSize: 13 }}>/ {total}</Text>
        </Text>
        <View style={styles.ringBar}>
          <LinearGradient colors={[colors.violet, colors.blue, colors.cyan]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.ringFill, { width: `${percent}%` }]} />
        </View>
      </View>
    </View>
  );
}

/** Scanner frame with a beam sweeping vertically every 1800ms. */
export function ScannerFrame({ height = 280 }: { height?: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withTiming(height - 8, { duration: motion.scannerBeamMs }), -1, false);
  }, [height, y]);
  const beam = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={[styles.scanFrame, { height }]}>
      <View style={[styles.corner, { top: 10, left: 10, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 16 }]} />
      <View style={[styles.corner, { top: 10, right: 10, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 16 }]} />
      <View style={[styles.corner, { bottom: 10, left: 10, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 16 }]} />
      <View style={[styles.corner, { bottom: 10, right: 10, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 16 }]} />
      <View style={styles.scanDoc}>
        <Text style={{ color: colors.secondary, fontSize: 13, fontFamily: fonts.medium }}>Place document inside the frame</Text>
        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>DRIVING LICENCE • PASSPORT • CNIC</Text>
      </View>
      <Animated.View style={[styles.beam, beam]}>
        <LinearGradient colors={['transparent', colors.cyan, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 3, borderRadius: 2 }} />
      </Animated.View>
    </View>
  );
}

/** AI assistant orb: gentle breathing loop, 2000ms. */
export function AiOrb({ size = 96 }: { size?: number }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(withTiming(1.08, { duration: motion.aiOrbMs }), -1, true);
  }, [scale]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={anim}>
      <LinearGradient
        colors={[colors.violet, colors.blue, colors.cyan]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}
      >
        <View style={{ width: size * 0.72, height: size * 0.72, borderRadius: size * 0.36, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: size * 0.34 }}>🤖</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  glowViolet: { position: 'absolute', width: 320, height: 320, borderRadius: 160, backgroundColor: colors.violet, opacity: 0.16, top: -90, right: -110 },
  glowBlue: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: colors.blue, opacity: 0.14, bottom: -70, left: -110 },
  glowCyan: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: colors.cyan, opacity: 0.1, top: '42%', right: -60 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 },
  gradientBtn: { borderRadius: radius.md, paddingVertical: 16, alignItems: 'center' },
  gradientBtnText: { color: colors.white, fontWeight: '700', fontSize: 16, fontFamily: fonts.bold },
  ghostBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center', backgroundColor: colors.surface },
  ghostBtnText: { color: colors.text, fontWeight: '600', fontSize: 15, fontFamily: fonts.semiBold },
  orbit: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(135,87,255,0.4)' },
  lockBadge: { position: 'absolute', bottom: -6, right: -6, width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, marginTop: 10 },
  badgeLive: { backgroundColor: 'rgba(52,211,153,0.12)', borderColor: 'rgba(52,211,153,0.4)' },
  badgeDemo: { backgroundColor: 'rgba(251,191,36,0.12)', borderColor: 'rgba(251,191,36,0.4)' },
  badgeDot: { fontSize: 10, marginRight: 6 },
  badgeText: { color: colors.text, fontSize: 12, fontFamily: fonts.medium },
  ringWrap: { flexDirection: 'row', alignItems: 'center' },
  ring: { width: 84, height: 84, borderRadius: 42, borderWidth: 6, borderColor: colors.surface2, borderTopColor: colors.violet, borderRightColor: colors.blue, borderBottomColor: colors.cyan, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  ringPct: { color: colors.text, fontWeight: '800', fontSize: 18, fontFamily: fonts.extraBold },
  ringLabel: { color: colors.secondary, fontSize: 13, fontFamily: fonts.regular },
  ringValue: { color: colors.text, fontWeight: '700', fontSize: 17, fontFamily: fonts.bold, marginTop: 2 },
  ringBar: { width: 150, height: 6, borderRadius: 3, backgroundColor: colors.surface2, marginTop: 10, overflow: 'hidden' },
  ringFill: { height: 6, borderRadius: 3 },
  scanFrame: { borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  corner: { position: 'absolute', width: 36, height: 36, borderColor: colors.cyan },
  scanDoc: { alignItems: 'center', paddingHorizontal: 32 },
  beam: { position: 'absolute', top: 0, left: 16, right: 16 },
});
