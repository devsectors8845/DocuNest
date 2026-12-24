import { Stack } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { auth } from "@/services/firebase";

export default function RootLayout() {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setIsSignedIn(Boolean(user));
      setAuthReady(true);
    });
  }, []);

  if (!authReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          color="#20C9F5"
          accessibilityLabel="Loading account"
        />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />

      <Stack.Protected guard={!isSignedIn} redirectTo="explore">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isSignedIn} redirectTo="(auth)/signin">
        <Stack.Screen name="explore" />
        <Stack.Screen name="scan" />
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
