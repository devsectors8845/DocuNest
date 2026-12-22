import { getAuthErrorMessage, resetPassword, signIn } from "@/services/auth";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    ImageBackground,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Notice = { kind: "error" | "success"; title: string; message: string };

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleSignIn = async () => {
    setNotice(null);
    if (!email.trim() || !password) {
      setNotice({
        kind: "error",
        title: "Missing information",
        message: "Please enter your email and password.",
      });
      return;
    }

    try {
      setLoading(true);

      await signIn(email.trim(), password);
      router.replace("/explore");
    } catch (error: unknown) {
      setNotice({
        kind: "error",
        title: "Sign in failed",
        message: getAuthErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setNotice(null);
    if (!email.trim()) {
      setNotice({
        kind: "error",
        title: "Enter your email",
        message: "Add your email address first.",
      });
      return;
    }

    try {
      setResetLoading(true);
      await resetPassword(email.trim());
      setNotice({
        kind: "success",
        title: "Check your email",
        message:
          "If an account exists for this address, Firebase has sent a password reset link.",
      });
    } catch (error: unknown) {
      setNotice({
        kind: "error",
        title: "Could not send reset link",
        message: getAuthErrorMessage(error),
      });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../../../assets/images/bg.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.header}>
                <Text style={styles.brand}>DocuNest</Text>
                <Text style={styles.tagline}>
                  Your life, beautifully organized.
                </Text>

                <Text style={styles.heading}>Welcome back</Text>
                <Text style={styles.subtitle}>
                  Sign in to access your secure document space.
                </Text>
              </View>

              {notice && (
                <View
                  accessibilityRole="alert"
                  style={[
                    styles.notice,
                    notice.kind === "success"
                      ? styles.successNotice
                      : styles.errorNotice,
                  ]}
                >
                  <Text style={styles.noticeTitle}>{notice.title}</Text>
                  <Text style={styles.noticeMessage}>{notice.message}</Text>
                </View>
              )}

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Email address</Text>

                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      value={email}
                      onChangeText={setEmail}
                      placeholder="Enter your email"
                      placeholderTextColor="#8798B5"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Password</Text>

                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Enter your password"
                      placeholderTextColor="#8798B5"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />

                    <Pressable
                      onPress={() => setShowPassword(!showPassword)}
                      hitSlop={10}
                    >
                      <Text style={styles.showText}>
                        {showPassword ? "Hide" : "Show"}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <Pressable
                  onPress={handleResetPassword}
                  disabled={loading || resetLoading}
                  hitSlop={8}
                  accessibilityRole="button"
                >
                  <Text style={styles.resetLink}>
                    {resetLoading ? "Sending reset link…" : "Forgot password?"}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleSignIn}
                  disabled={loading}
                  style={({ pressed }) => [
                    styles.signInButton,
                    pressed && styles.buttonPressed,
                    loading && styles.disabledButton,
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>Sign In →</Text>
                  )}
                </Pressable>

                <View style={styles.signUpRow}>
                  <Text style={styles.signUpText}>Don&apos;t have an account? </Text>

                  <Pressable onPress={() => router.replace("/(auth)/signup")}>
                    <Text style={styles.signUpLink}>Create Account</Text>
                  </Pressable>
                </View>

                <Text style={styles.privacyText}>
                  🔒 Your documents. Your privacy. Your control.
                </Text>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    backgroundColor: "#07152F",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(4, 15, 42, 0.65)",
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 40,
    flexGrow: 1,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 35,
  },
  notice: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 18,
    gap: 5,
  },
  successNotice: {
    backgroundColor: "rgba(14, 175, 168, 0.16)",
    borderColor: "rgba(53, 207, 193, 0.55)",
  },
  errorNotice: {
    backgroundColor: "rgba(220, 70, 70, 0.16)",
    borderColor: "rgba(255, 125, 125, 0.55)",
  },
  noticeTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  noticeMessage: {
    color: "#E7F0FF",
    fontSize: 13,
    lineHeight: 19,
  },
  brand: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1,
  },
  tagline: {
    color: "#83DFFF",
    fontSize: 13,
    marginTop: 5,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "700",
    marginTop: 42,
  },
  subtitle: {
    color: "#B8C9E4",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    color: "#E7F0FF",
    fontSize: 14,
    fontWeight: "600",
  },
  inputContainer: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: "rgba(125, 175, 255, 0.35)",
    borderRadius: 12,
    backgroundColor: "rgba(13, 35, 72, 0.82)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 15,
    paddingVertical: 13,
    outlineStyle: "none",
  } as any,
  showText: {
    color: "#55CFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  resetLink: {
    color: "#55CFFF",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
  },
  signInButton: {
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: "#0879F9",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    shadowColor: "#0879F9",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 5,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  disabledButton: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  signUpRow: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  signUpText: {
    color: "#B8C9E4",
    fontSize: 13,
  },
  signUpLink: {
    color: "#55CFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  privacyText: {
    color: "#9DB2D2",
    textAlign: "center",
    fontSize: 12,
    marginTop: 12,
  },
});
