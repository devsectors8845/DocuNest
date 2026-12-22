import { getAuthErrorMessage, signUp } from "@/services/auth";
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

type UsageType = "Personal" | "Family" | "Office";
type PlanType = "Single" | "Family";
type Notice = { kind: "error" | "success"; title: string; message: string };

export default function SignUpScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [usageType, setUsageType] = useState<UsageType>("Personal");
  const [planType, setPlanType] = useState<PlanType>("Single");

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignUp = async () => {
    setNotice(null);
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setNotice({
        kind: "error",
        title: "Missing information",
        message: "Please complete all required fields.",
      });
      return;
    }

    if (password.length < 8) {
      setNotice({
        kind: "error",
        title: "Weak password",
        message: "Your password must contain at least 8 characters.",
      });
      return;
    }

    if (password !== confirmPassword) {
      setNotice({
        kind: "error",
        title: "Password mismatch",
        message: "Your passwords do not match.",
      });
      return;
    }

    try {
      setLoading(true);
      await signUp(fullName.trim(), email.trim(), password);
      setNotice({
        kind: "success",
        title: "Account created",
        message:
          "Open the verification link Firebase sent to your email. Then sign in to continue.",
      });
    } catch (error: unknown) {
      setNotice({
        kind: "error",
        title: "Registration failed",
        message: getAuthErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    placeholder: string,
    options: {
      secureTextEntry?: boolean;
      keyboardType?: "default" | "email-address";
      autoCapitalize?: "none" | "words";
      showToggle?: boolean;
      toggleValue?: boolean;
      onToggle?: () => void;
    } = {},
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8798B5"
          secureTextEntry={options.secureTextEntry}
          keyboardType={options.keyboardType || "default"}
          autoCapitalize={options.autoCapitalize || "none"}
          autoCorrect={false}
        />

        {options.showToggle && (
          <Pressable onPress={options.onToggle} hitSlop={10}>
            <Text style={styles.showText}>
              {options.toggleValue ? "Hide" : "Show"}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  return (
    <ImageBackground
      source={require("../../../assets/images/bg.png")}
      style={styles.background}
      imageStyle={styles.backgroundImage}
      resizeMode="stretch"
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
                <Text style={styles.heading}>Create your account</Text>
                <Text style={styles.subtitle}>
                  Get started with your secure document space.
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
                  {notice.kind === "success" && (
                    <Pressable
                      onPress={() => router.replace("/(auth)/signin")}
                      accessibilityRole="button"
                      style={styles.noticeAction}
                    >
                      <Text style={styles.noticeActionText}>Go to sign in</Text>
                    </Pressable>
                  )}
                </View>
              )}

              <View style={styles.form}>
                {renderInput(
                  "Full name",
                  fullName,
                  setFullName,
                  "Enter your full name",
                  { autoCapitalize: "words" },
                )}

                {renderInput(
                  "Email address",
                  email,
                  setEmail,
                  "Enter your email",
                  { keyboardType: "email-address" },
                )}

                {renderInput(
                  "Password",
                  password,
                  setPassword,
                  "Create a password",
                  {
                    secureTextEntry: !showPassword,
                    showToggle: true,
                    toggleValue: showPassword,
                    onToggle: () => setShowPassword(!showPassword),
                  },
                )}

                {renderInput(
                  "Confirm password",
                  confirmPassword,
                  setConfirmPassword,
                  "Re-enter your password",
                  {
                    secureTextEntry: !showConfirmPassword,
                    showToggle: true,
                    toggleValue: showConfirmPassword,
                    onToggle: () =>
                      setShowConfirmPassword(!showConfirmPassword),
                  },
                )}

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    How will you use DocuNest?
                  </Text>

                  <View style={styles.optionsRow}>
                    {(["Personal", "Family", "Office"] as UsageType[]).map(
                      (item) => (
                        <Pressable
                          key={item}
                          onPress={() => setUsageType(item)}
                          style={[
                            styles.option,
                            usageType === item && styles.selectedOption,
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionText,
                              usageType === item && styles.selectedOptionText,
                            ]}
                          >
                            {item}
                          </Text>
                        </Pressable>
                      ),
                    )}
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Choose your plan</Text>

                  <Pressable
                    onPress={() => setPlanType("Single")}
                    style={[
                      styles.planCard,
                      planType === "Single" && styles.selectedPlan,
                    ]}
                  >
                    <View style={styles.planInfo}>
                      <Text style={styles.planTitle}>Single Plan</Text>
                      <Text style={styles.planDescription}>
                        Manage your personal documents in one secure space.
                      </Text>
                    </View>

                    <View style={styles.radioOuter}>
                      {planType === "Single" && (
                        <View style={styles.radioInner} />
                      )}
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={() => setPlanType("Family")}
                    style={[
                      styles.planCard,
                      planType === "Family" && styles.selectedPlan,
                    ]}
                  >
                    <View style={styles.planInfo}>
                      <Text style={styles.planTitle}>Family Plan</Text>
                      <Text style={styles.planDescription}>
                        Organize documents for your family in one shared space.
                      </Text>
                    </View>

                    <View style={styles.radioOuter}>
                      {planType === "Family" && (
                        <View style={styles.radioInner} />
                      )}
                    </View>
                  </Pressable>
                </View>

                <Pressable
                  onPress={handleSignUp}
                  disabled={loading}
                  style={({ pressed }) => [
                    styles.createButton,
                    pressed && styles.buttonPressed,
                    loading && styles.disabledButton,
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.createButtonText}>
                      Create Account →
                    </Text>
                  )}
                </Pressable>

                <View style={styles.signInRow}>
                  <Text style={styles.signInText}>
                    Already have an account?{" "}
                  </Text>

                  <Pressable onPress={() => router.replace("/(auth)/signin")}>
                    <Text style={styles.signInLink}>Sign In</Text>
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
    alignSelf: "stretch",
    backgroundColor: "#07152F",
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    width: "100%",
    backgroundColor: "rgba(4, 15, 42, 0.65)",
  },
  safeArea: {
    flex: 1,
    width: "100%",
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 28,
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
  noticeAction: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    marginTop: 3,
  },
  noticeActionText: {
    color: "#55CFFF",
    fontSize: 13,
    fontWeight: "700",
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
    fontSize: 27,
    fontWeight: "700",
    marginTop: 30,
  },
  subtitle: {
    color: "#B8C9E4",
    fontSize: 14,
    marginTop: 7,
    textAlign: "center",
  },
  form: {
    gap: 17,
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
    minHeight: 52,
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
  },
  showText: {
    color: "#55CFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  section: {
    gap: 11,
    marginTop: 5,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  optionsRow: {
    flexDirection: "row",
    gap: 9,
  },
  option: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "rgba(125, 175, 255, 0.35)",
    backgroundColor: "rgba(13, 35, 72, 0.82)",
  },
  selectedOption: {
    borderColor: "#20C9F5",
    backgroundColor: "rgba(21, 110, 204, 0.35)",
  },
  optionText: {
    color: "#B8C9E4",
    fontSize: 13,
    fontWeight: "600",
  },
  selectedOptionText: {
    color: "#FFFFFF",
  },
  planCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderWidth: 1,
    borderColor: "rgba(125, 175, 255, 0.35)",
    borderRadius: 13,
    backgroundColor: "rgba(13, 35, 72, 0.82)",
    gap: 12,
  },
  selectedPlan: {
    borderColor: "#20C9F5",
    backgroundColor: "rgba(21, 110, 204, 0.3)",
  },
  planInfo: {
    flex: 1,
    gap: 5,
  },
  planTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  planDescription: {
    color: "#B8C9E4",
    fontSize: 12,
    lineHeight: 18,
  },
  radioOuter: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#8DA9D2",
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#20C9F5",
  },
  createButton: {
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: "#0879F9",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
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
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  signInRow: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: 4,
  },
  signInText: {
    color: "#B8C9E4",
    fontSize: 13,
  },
  signInLink: {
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
