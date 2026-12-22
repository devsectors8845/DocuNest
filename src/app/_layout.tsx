import { onAuthStateChanged } from "firebase/auth";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { auth } from "@/services/firebase";

export default function RootLayout() {
  const [isVerified, setIsVerified] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setIsVerified(Boolean(user?.emailVerified));
      setAuthReady(true);
    });
  }, []);

  if (!authReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#20C9F5" accessibilityLabel="Loading account" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!isVerified} redirectTo="explore">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={isVerified} redirectTo="(auth)/signin">
        <Stack.Screen name="explore" />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#07152F",
  },
});
