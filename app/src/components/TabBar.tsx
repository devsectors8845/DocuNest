import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors, fonts, motion, radius } from '../theme';

const TABS: { name: string; label: string; icon: keyof typeof Ionicons.glyphMap; iconActive: keyof typeof Ionicons.glyphMap }[] = [
  { name: 'index', label: 'Vault', icon: 'home-outline', iconActive: 'home' },
  { name: 'scan', label: 'Scan', icon: 'add-circle-outline', iconActive: 'add-circle' },
  { name: 'ask', label: 'Ask', icon: 'chatbubble-ellipses-outline', iconActive: 'chatbubble-ellipses' },
  { name: 'family', label: 'Family', icon: 'people-outline', iconActive: 'people' },
  { name: 'settings', label: 'Settings', icon: 'settings-outline', iconActive: 'settings' },
];

function TabItem({ focused, label, icon, iconActive, onPress }: {
  focused: boolean; label: string;
  icon: keyof typeof Ionicons.glyphMap; iconActive: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => { scale.value = withTiming(0.92, { duration: motion.buttonMs }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: motion.buttonMs }); }}
      style={styles.item}
    >
      <Animated.View style={[anim, styles.itemInner, focused && styles.itemActive]}>
        {focused ? (
          <LinearGradient colors={[colors.violet, colors.blue]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.activeBg}>
            <Ionicons name={iconActive} size={18} color={colors.white} />
          </LinearGradient>
        ) : (
          <Ionicons name={icon} size={18} color={colors.secondary} />
        )}
      </Animated.View>
      <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
    </Pressable>
  );
}

export function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.barWrap}>
      <View style={styles.bar}>
        {state.routes.map((route, i) => {
          const tab = TABS.find((t) => t.name === route.name);
          if (!tab) return null;
          const focused = state.index === i;
          return (
            <TabItem
              key={route.key}
              focused={focused}
              label={tab.label}
              icon={tab.icon}
              iconActive={tab.iconActive}
              onPress={() => {
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barWrap: {
    paddingHorizontal: 0, paddingVertical: 2,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surfaceGlass,
    borderRadius: 0, paddingHorizontal: 8, paddingVertical: 4,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
  itemInner: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  itemActive: {},
  activeBg: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 8, color: colors.muted, fontFamily: fonts.medium, marginTop: 2 },
  labelActive: { color: colors.text, fontFamily: fonts.semiBold },
});
