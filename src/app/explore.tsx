import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ComponentProps } from "react";
import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getUserDocuments } from "../services/documents";

type Palette = {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  cyan: string;
  purple: string;
  hero: string;
  heroText: string;
  heroMuted: string;
  track: string;
};

type DocumentItem = {
  id: string;
  name: string;
  category: string;
  expiryDate?: string | null;
  fileSize?: number | null;
};

const palettes: Record<"light" | "dark", Palette> = {
  light: {
    background: "#F3F6FC",
    surface: "#FFFFFF",
    surfaceMuted: "#EAF1FB",
    text: "#10213D",
    muted: "#71809A",
    border: "#E0E8F3",
    primary: "#087FEF",
    cyan: "#12CFC5",
    purple: "#8967F5",
    hero: "#172D52",
    heroText: "#FFFFFF",
    heroMuted: "#C5D5ED",
    track: "#DCE5F1",
  },
  dark: {
    background: "#0B1425",
    surface: "#151F32",
    surfaceMuted: "#1D2C45",
    text: "#F5F8FF",
    muted: "#A8B5CA",
    border: "#2B3B55",
    primary: "#168BFF",
    cyan: "#20D6D0",
    purple: "#987BFF",
    hero: "#172D52",
    heroText: "#FFFFFF",
    heroMuted: "#C5D5ED",
    track: "#34445D",
  },
};

const categories = [
  {
    title: "Passports",
    value: "Passport",
    ios: "globe",
    android: "public",
    color: "primary",
  },
  {
    title: "Receipts",
    value: "Receipts",
    ios: "receipt",
    android: "receipt_long",
    color: "cyan",
  },
  {
    title: "IDs",
    value: "Identity",
    ios: "person.text.rectangle",
    android: "badge",
    color: "purple",
  },
  {
    title: "Certificates",
    value: "Certificates",
    ios: "doc.text",
    android: "description",
    color: "purple",
  },
  {
    title: "Personal",
    value: "Personal",
    ios: "person",
    android: "person",
    color: "cyan",
  },
  {
    title: "Other",
    value: "Other",
    ios: "folder",
    android: "folder",
    color: "primary",
  },
] as const;

function AppSymbol({
  ios,
  android,
  color,
  size = 22,
}: {
  ios: string;
  android: string;
  color: string;
  size?: number;
}) {
  return (
    <SymbolView
      name={
        { ios, android, web: android } as ComponentProps<
          typeof SymbolView
        >["name"]
      }
      tintColor={color}
      size={size}
    />
  );
}

function QuickAction({
  title,
  ios,
  android,
  color,
  palette,
  onPress,
}: {
  title: string;
  ios: string;
  android: string;
  color: string;
  palette: Palette;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionCard,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View
        style={[styles.actionIcon, { backgroundColor: palette.surfaceMuted }]}
      >
        <AppSymbol ios={ios} android={android} color={color} size={23} />
      </View>
      <Text style={[styles.actionTitle, { color: palette.text }]}>{title}</Text>
    </Pressable>
  );
}

function Category({
  title,
  count,
  ios,
  android,
  color,
  palette,
  onPress,
}: {
  title: string;
  count: number;
  ios: string;
  android: string;
  color: string;
  palette: Palette;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryCard,
        {
          backgroundColor: palette.surfaceMuted,
          borderColor: palette.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <AppSymbol ios={ios} android={android} color={color} size={25} />
      <Text
        style={[styles.categoryTitle, { color: palette.text }]}
        numberOfLines={1}
      >
        {title}
      </Text>
      <Text style={[styles.categoryCount, { color: palette.muted }]}>
        {count} {count === 1 ? "file" : "files"}
      </Text>
    </Pressable>
  );
}

function formatDate(value: string) {
  const parts = value.split("-");
  if (parts.length !== 3) return value;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export default function HomeScreen() {
  const scheme = useColorScheme();
  const palette = palettes[scheme === "dark" ? "dark" : "light"];

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllReminders, setShowAllReminders] = useState(false);

  const loadDocuments = useCallback(async () => {
    try {
      setError("");
      const result = await getUserDocuments();
      setDocuments(result as DocumentItem[]);
    } catch (err) {
      console.log("Home document loading error:", err);
      setError("Couldn't load your documents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDocuments();
    }, [loadDocuments]),
  );

  const totalDocuments = documents.length;

  const totalBytes = documents.reduce(
    (total, item) => total + (Number(item.fileSize) || 0),
    0,
  );

  const totalMB = totalBytes / (1024 * 1024);

  const reminders = documents
    .filter((item) => item.expiryDate)
    .sort((a, b) => String(a.expiryDate).localeCompare(String(b.expiryDate)));

  const visibleReminders = showAllReminders ? reminders : reminders.slice(0, 3);

  const getCategoryCount = (category: string) =>
    documents.filter(
      (item) => String(item.category).toLowerCase() === category.toLowerCase(),
    ).length;

  const categoryColor = (color: string) => {
    if (color === "cyan") return palette.cyan;
    if (color === "purple") return palette.purple;
    return palette.primary;
  };

  const categoryItems = showAllCategories ? categories : categories.slice(0, 4);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: palette.background }]}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.hero, { backgroundColor: palette.hero }]}>
          <View style={styles.header}>
            <View style={styles.brandGroup}>
              <View style={styles.brandIcon}>
                <AppSymbol
                  ios="house.fill"
                  android="home"
                  color="#FFFFFF"
                  size={23}
                />
              </View>
              <Text style={styles.brand}>DocuNest</Text>
            </View>

            <View style={styles.bell}>
              <AppSymbol
                ios="bell"
                android="notifications_none"
                color="#FFFFFF"
                size={22}
              />
              <View style={styles.notificationDot} />
            </View>
          </View>

          <View style={styles.heroCopy}>
            <Text style={styles.welcome}>Welcome back,</Text>
            <Text style={styles.heroTitle}>Your space ✨</Text>
            <Text
              style={[styles.heroDescription, { color: palette.heroMuted }]}
            >
              Keep your important documents safe and organized.
            </Text>
          </View>

          <View style={styles.folderIllustration}>
            <View style={styles.backDocument} />
            <View style={styles.middleDocument}>
              <View style={styles.documentLine} />
              <View style={styles.documentLineShort} />
            </View>
            <View style={styles.frontFolder}>
              <View style={styles.folderTab} />
            </View>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <QuickAction
            title="Scan"
            ios="viewfinder"
            android="document_scanner"
            color={palette.primary}
            palette={palette}
            onPress={() => router.push("/scan")}
          />
          <QuickAction
            title="Upload"
            ios="icloud.and.arrow.up"
            android="cloud_upload"
            color={palette.cyan}
            palette={palette}
            onPress={() => router.push("/upload")}
          />
          <QuickAction
            title="Search"
            ios="magnifyingglass"
            android="search"
            color={palette.purple}
            palette={palette}
            onPress={() => router.push("/search")}
          />
          <QuickAction
            title="Vault"
            ios="lock.shield"
            android="shield"
            color={palette.primary}
            palette={palette}
            onPress={() => router.push("/vault")}
          />
        </View>

        <View
          style={[
            styles.sectionCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View style={styles.headingLeft}>
              <AppSymbol
                ios="folder.fill"
                android="folder"
                color={palette.primary}
                size={25}
              />
              <Text style={[styles.sectionTitle, { color: palette.text }]}>
                Your Library
              </Text>
            </View>
            <Pressable onPress={() => router.push("/vault")}>
              <Text style={[styles.viewAll, { color: palette.primary }]}>
                View All →
              </Text>
            </Pressable>
          </View>

          <View style={styles.libraryStats}>
            <View style={styles.progressCircle}>
              <Text style={[styles.progressText, { color: palette.text }]}>
                {totalDocuments}
              </Text>
            </View>

            <View style={styles.documentStat}>
              <Text style={[styles.statLabel, { color: palette.muted }]}>
                Total Documents
              </Text>
              <Text style={[styles.statNumber, { color: palette.text }]}>
                {loading ? "..." : totalDocuments}
              </Text>
              <Text style={[styles.statFootnote, { color: palette.muted }]}>
                in your vault
              </Text>
            </View>

            <View
              style={[styles.statDivider, { backgroundColor: palette.border }]}
            />

            <View style={styles.storageStat}>
              <Text style={[styles.statLabel, { color: palette.text }]}>
                File Sizes
              </Text>
              <View
                style={[
                  styles.storageTrack,
                  { backgroundColor: palette.track },
                ]}
              >
                <View
                  style={[
                    styles.storageFill,
                    {
                      width: `${Math.min(totalMB, 100)}%`,
                      backgroundColor: palette.primary,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.storageText, { color: palette.muted }]}>
                {totalMB < 1
                  ? `${Math.round(totalBytes / 1024)} KB`
                  : `${totalMB.toFixed(2)} MB`}
              </Text>
            </View>
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: "#E45D5D" }]}>
              {error}
            </Text>
          ) : null}
        </View>

        <View
          style={[
            styles.sectionCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View style={styles.headingLeft}>
              <AppSymbol
                ios="square.grid.2x2.fill"
                android="grid_view"
                color={palette.primary}
                size={23}
              />
              <Text style={[styles.sectionTitle, { color: palette.text }]}>
                Categories
              </Text>
            </View>
            <Pressable
              onPress={() => setShowAllCategories((current) => !current)}
            >
              <Text style={[styles.viewAll, { color: palette.primary }]}>
                {showAllCategories ? "Show Less ↑" : "View All →"}
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {categoryItems.map((item) => (
              <Category
                key={item.value}
                title={item.title}
                count={getCategoryCount(item.value)}
                ios={item.ios}
                android={item.android}
                color={categoryColor(item.color)}
                palette={palette}
                onPress={() =>
                  router.push({
                    pathname: "/vault",
                    params: { category: item.value },
                  })
                }
              />
            ))}
          </ScrollView>
        </View>

        <View
          style={[
            styles.sectionCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View style={styles.headingLeft}>
              <AppSymbol
                ios="calendar"
                android="calendar_month"
                color={palette.primary}
                size={23}
              />
              <Text style={[styles.sectionTitle, { color: palette.text }]}>
                Deadline Reminders
              </Text>
            </View>
            {reminders.length > 3 ? (
              <Pressable
                onPress={() => setShowAllReminders((current) => !current)}
              >
                <Text style={[styles.viewAll, { color: palette.primary }]}>
                  {showAllReminders ? "Show Less ↑" : "View All →"}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {visibleReminders.length === 0 ? (
            <View style={styles.reminderRow}>
              <View
                style={[
                  styles.reminderAccent,
                  { backgroundColor: palette.cyan },
                ]}
              />
              <View
                style={[
                  styles.reminderIcon,
                  { backgroundColor: palette.surfaceMuted },
                ]}
              >
                <AppSymbol
                  ios="calendar.badge.clock"
                  android="event"
                  color={palette.primary}
                  size={23}
                />
              </View>
              <View style={styles.reminderCopy}>
                <Text style={[styles.reminderTitle, { color: palette.text }]}>
                  {loading ? "Loading reminders..." : "No deadlines yet"}
                </Text>
                <Text
                  style={[styles.reminderDescription, { color: palette.muted }]}
                >
                  Add an expiry date to a document to see it here.
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.reminderList}>
              {visibleReminders.map((item) => {
                const expiry = new Date(`${item.expiryDate}T00:00:00`);
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const isExpired = expiry < today;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => router.push("/vault")}
                    style={styles.reminderRow}
                  >
                    <View
                      style={[
                        styles.reminderAccent,
                        {
                          backgroundColor: isExpired ? "#E45D5D" : palette.cyan,
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.reminderIcon,
                        { backgroundColor: palette.surfaceMuted },
                      ]}
                    >
                      <AppSymbol
                        ios="calendar.badge.clock"
                        android="event"
                        color={isExpired ? "#E45D5D" : palette.primary}
                        size={23}
                      />
                    </View>
                    <View style={styles.reminderCopy}>
                      <Text
                        style={[styles.reminderTitle, { color: palette.text }]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      <Text
                        style={[
                          styles.reminderDescription,
                          { color: palette.muted },
                        ]}
                      >
                        {isExpired ? "Expired" : "Expires"}:{" "}
                        {formatDate(String(item.expiryDate))}
                      </Text>
                    </View>
                    <AppSymbol
                      ios="chevron.right"
                      android="chevron_right"
                      color={palette.muted}
                      size={17}
                    />
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        <Text style={[styles.footer, { color: palette.muted }]}>
          Your documents. Your space. Your control.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 13,
  },
  hero: {
    minHeight: 245,
    borderRadius: 23,
    padding: 19,
    overflow: "hidden",
    position: "relative",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#FFFFFF20",
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },
  bell: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    right: 5,
    top: 5,
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: "#FF655F",
  },
  heroCopy: {
    marginTop: 24,
    maxWidth: "75%",
    zIndex: 2,
  },
  welcome: {
    color: "#D0DDF0",
    fontSize: 14,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 27,
    lineHeight: 34,
    fontWeight: "800",
    marginTop: 3,
  },
  heroDescription: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 7,
  },
  folderIllustration: {
    position: "absolute",
    width: 125,
    height: 130,
    right: 10,
    bottom: 5,
  },
  backDocument: {
    position: "absolute",
    width: 72,
    height: 92,
    right: 25,
    top: 1,
    borderRadius: 9,
    backgroundColor: "#12BFC5",
    transform: [{ rotate: "12deg" }],
  },
  middleDocument: {
    position: "absolute",
    width: 76,
    height: 94,
    right: 29,
    top: 9,
    borderRadius: 9,
    backgroundColor: "#E8F2FF",
    padding: 13,
    gap: 8,
    transform: [{ rotate: "5deg" }],
  },
  documentLine: {
    height: 5,
    borderRadius: 4,
    backgroundColor: "#8AAED9",
  },
  documentLineShort: {
    width: "65%",
    height: 5,
    borderRadius: 4,
    backgroundColor: "#8AAED9",
  },
  frontFolder: {
    position: "absolute",
    width: 111,
    height: 66,
    right: 3,
    bottom: 5,
    borderRadius: 13,
    backgroundColor: "#087FEF",
    borderTopLeftRadius: 7,
    transform: [{ rotate: "-7deg" }],
  },
  folderTab: {
    position: "absolute",
    top: -9,
    left: 12,
    width: 44,
    height: 15,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    backgroundColor: "#087FEF",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 91,
    borderWidth: 1,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 3,
  },
  actionIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },
  actionTitle: {
    fontSize: 11,
    fontWeight: "800",
  },
  sectionCard: {
    borderWidth: 1,
    borderRadius: 19,
    padding: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    gap: 8,
  },
  headingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  viewAll: {
    fontSize: 11,
    fontWeight: "700",
  },
  libraryStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  progressCircle: {
    width: 63,
    height: 63,
    borderRadius: 32,
    borderWidth: 5,
    borderColor: "#087FEF",
    alignItems: "center",
    justifyContent: "center",
  },
  progressText: {
    fontSize: 14,
    fontWeight: "800",
  },
  documentStat: {
    flex: 1,
    minWidth: 0,
  },
  statLabel: {
    fontSize: 10,
  },
  statNumber: {
    fontSize: 23,
    fontWeight: "800",
    marginTop: 1,
  },
  statFootnote: {
    fontSize: 9,
  },
  statDivider: {
    width: 1,
    height: 56,
  },
  storageStat: {
    flex: 1.2,
    minWidth: 0,
  },
  storageTrack: {
    height: 8,
    borderRadius: 5,
    marginTop: 10,
    overflow: "hidden",
  },
  storageFill: {
    height: 8,
    borderRadius: 5,
  },
  storageText: {
    fontSize: 9,
    marginTop: 7,
    textAlign: "right",
  },
  categoryRow: {
    gap: 9,
    paddingRight: 2,
  },
  categoryCard: {
    width: 91,
    minHeight: 105,
    borderWidth: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 4,
    paddingVertical: 9,
  },
  categoryTitle: {
    fontSize: 10,
    fontWeight: "700",
  },
  categoryCount: {
    fontSize: 9,
  },
  reminderList: {
    gap: 10,
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 65,
  },
  reminderAccent: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 4,
  },
  reminderIcon: {
    width: 47,
    height: 47,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  reminderCopy: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 12,
    fontWeight: "800",
  },
  reminderDescription: {
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  errorText: {
    fontSize: 11,
    marginTop: 8,
  },
  footer: {
    textAlign: "center",
    fontSize: 10,
    marginTop: 4,
  },
});
