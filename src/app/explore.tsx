import { SymbolView } from "expo-symbols";
import type { ComponentProps } from "react";
import { ScrollView, StyleSheet, Text, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Palette = {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  teal: string;
  radar: string;
  radarBorder: string;
  radarText: string;
  radarMuted: string;
};

const palettes: Record<"light" | "dark", Palette> = {
  light: {
    background: "#F5F7FC",
    surface: "#FFFFFF",
    surfaceMuted: "#F0F4FA",
    text: "#17243A",
    muted: "#65738A",
    border: "#E1E7F0",
    primary: "#246BFD",
    teal: "#0EAFA8",
    radar: "#17366E",
    radarBorder: "#294C88",
    radarText: "#FFFFFF",
    radarMuted: "#C3D5F4",
  },
  dark: {
    background: "#0B1220",
    surface: "#141E30",
    surfaceMuted: "#1B2940",
    text: "#F2F5FB",
    muted: "#A8B5C9",
    border: "#2A3951",
    primary: "#6EA8FF",
    teal: "#35CFC1",
    radar: "#142B53",
    radarBorder: "#294C78",
    radarText: "#F7FAFF",
    radarMuted: "#BDD0EC",
  },
};

const actionStyles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    minHeight: 112,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  icon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 10,
    lineHeight: 14,
    marginTop: 3,
  },
});

function AppSymbol({
  ios,
  android,
  color,
  size = 20,
}: {
  ios: string;
  android: string;
  color: string;
  size?: number;
}) {
  return (
    <SymbolView
        name={{ ios, android, web: android } as ComponentProps<typeof SymbolView>["name"]}
      tintColor={color}
      size={size}
    />
  );
}

function QuickAction({
  ios,
  android,
  title,
  subtitle,
  color,
  palette,
}: {
  ios: string;
  android: string;
  title: string;
  subtitle: string;
  color: string;
  palette: Palette;
}) {
  return (
    <View
      accessible
      accessibilityLabel={`${title}. ${subtitle}. Action coming later.`}
      style={[
        actionStyles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <View style={[actionStyles.icon, { backgroundColor: palette.surfaceMuted }]}>
        <AppSymbol ios={ios} android={android} color={color} size={21} />
      </View>
      <Text style={[actionStyles.title, { color: palette.text }]}>{title}</Text>
      <Text style={[actionStyles.subtitle, { color: palette.muted }]}>
        {subtitle}
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const palette = palettes[colorScheme === "dark" ? "dark" : "light"];
  const styles = createStyles(palette);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.brandGroup}>
            <View style={styles.brandMark}>
              <AppSymbol ios="house.fill" android="home" color="#FFFFFF" size={22} />
            </View>
            <View>
              <Text style={styles.brand}>DocuNest</Text>
              <Text style={styles.brandCaption}>YOUR LIFE, IN ORDER</Text>
            </View>
          </View>
          <View style={styles.headerBadge}>
            <AppSymbol
              ios="person.crop.circle"
              android="account_circle"
              color={palette.muted}
              size={24}
            />
          </View>
        </View>

        <View style={styles.intro}>
          <Text accessibilityRole="header" style={styles.pageTitle}>
            Your space,
            {"\n"}beautifully in order.
          </Text>
          <Text style={styles.pageSubtitle}>
            Keep the documents and dates that matter close at hand.
          </Text>
        </View>

        <View style={styles.radarCard}>
          <View style={styles.radarTopRow}>
            <View style={styles.radarLabelGroup}>
              <View style={styles.radarIcon}>
                <AppSymbol
                  ios="calendar"
                  android="calendar_month"
                  color="#FFFFFF"
                  size={19}
                />
              </View>
              <Text style={styles.radarEyebrow}>DEADLINE RADAR</Text>
            </View>
            <View style={styles.radarPeriod}>
              <Text style={styles.radarPeriodText}>NEXT 30 DAYS</Text>
            </View>
          </View>

          <Text accessibilityRole="header" style={styles.radarTitle}>
            A little more peace of mind.
          </Text>
          <Text style={styles.radarDescription}>
            Your upcoming document deadlines will appear here.
          </Text>

          <View style={styles.radarDivider} />
          <View style={styles.radarStatusRow}>
            <View style={styles.radarStatusIcon}>
              <AppSymbol
                ios="checkmark"
                android="check"
                color={palette.teal}
                size={17}
              />
            </View>
            <Text style={styles.radarStatus}>
              No deadlines to show yet
            </Text>
          </View>
          <Text style={styles.radarFootnote}>
            Add an expiry date to a document to see it here.
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              Quick actions
            </Text>
            <Text style={styles.sectionSubtitle}>Your next step, made simple</Text>
          </View>
          <View style={styles.previewPill}>
            <Text style={styles.previewPillText}>PREVIEW</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <QuickAction
            ios="viewfinder"
            android="document_scanner"
            title="Scan"
            subtitle="Capture a page"
            color={palette.primary}
            palette={palette}
          />
          <QuickAction
            ios="square.and.arrow.down"
            android="file_download"
            title="Import"
            subtitle="Add a file"
            color={palette.teal}
            palette={palette}
          />
          <QuickAction
            ios="magnifyingglass"
            android="search"
            title="Search"
            subtitle="Find a detail"
            color="#7659E8"
            palette={palette}
          />
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              Your library
            </Text>
            <Text style={styles.sectionSubtitle}>Everything in its place</Text>
          </View>
          <Text style={styles.itemCount}>0 ITEMS</Text>
        </View>

        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <AppSymbol
              ios="folder"
              android="folder_open"
              color={palette.primary}
              size={24}
            />
          </View>
          <Text style={styles.emptyTitle}>Your nest starts here</Text>
          <Text style={styles.emptyDescription}>
            Your saved documents will appear here, ready to browse whenever you need them.
          </Text>
          <View style={styles.emptyHint}>
            <AppSymbol
              ios="plus.circle.fill"
              android="add_circle"
              color={palette.teal}
              size={17}
            />
            <Text style={styles.emptyHintText}>Add your first document</Text>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileIcon}>
            <AppSymbol
              ios="person.2.fill"
              android="group"
              color={palette.teal}
              size={21}
            />
          </View>
          <View style={styles.profileCopy}>
            <Text style={styles.profileTitle}>Organize by person</Text>
            <Text style={styles.profileDescription}>
              Keep personal and family paperwork neatly grouped.
            </Text>
          </View>
          <AppSymbol
            ios="chevron.right"
            android="chevron_right"
            color={palette.muted}
            size={17}
          />
        </View>

        <Text style={styles.footerNote}>
          Your documents stay yours. Add only what you choose to organize.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(palette: Palette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    content: {
      width: "100%",
      maxWidth: 760,
      alignSelf: "center",
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 36,
    },
    header: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    brandGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
    },
    brandMark: {
      width: 40,
      height: 40,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: palette.primary,
    },
    brand: {
      color: palette.text,
      fontSize: 19,
      fontWeight: "800",
      letterSpacing: -0.4,
    },
    brandCaption: {
      color: palette.muted,
      fontSize: 9,
      letterSpacing: 1.3,
      fontWeight: "700",
      marginTop: 2,
    },
    headerBadge: {
      width: 42,
      height: 42,
      borderRadius: 21,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    intro: {
      marginTop: 30,
      marginBottom: 23,
    },
    pageTitle: {
      color: palette.text,
      fontSize: 31,
      lineHeight: 37,
      fontWeight: "800",
      letterSpacing: -0.8,
    },
    pageSubtitle: {
      color: palette.muted,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 9,
      maxWidth: 440,
    },
    radarCard: {
      borderRadius: 21,
      padding: 19,
      backgroundColor: palette.radar,
      borderWidth: 1,
      borderColor: palette.radarBorder,
      overflow: "hidden",
    },
    radarTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    radarLabelGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },
    radarIcon: {
      width: 34,
      height: 34,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(255,255,255,0.12)",
    },
    radarEyebrow: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 1.2,
    },
    radarPeriod: {
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 6,
      backgroundColor: "rgba(255,255,255,0.11)",
    },
    radarPeriodText: {
      color: palette.radarMuted,
      fontSize: 9,
      fontWeight: "700",
      letterSpacing: 0.6,
    },
    radarTitle: {
      color: palette.radarText,
      fontSize: 22,
      lineHeight: 29,
      fontWeight: "700",
      marginTop: 20,
    },
    radarDescription: {
      color: palette.radarMuted,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 5,
    },
    radarDivider: {
      height: 1,
      backgroundColor: "rgba(255,255,255,0.14)",
      marginTop: 18,
      marginBottom: 14,
    },
    radarStatusRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    radarStatusIcon: {
      width: 25,
      height: 25,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(53,207,193,0.17)",
    },
    radarStatus: {
      color: palette.radarText,
      fontSize: 13,
      fontWeight: "700",
    },
    radarFootnote: {
      color: palette.radarMuted,
      fontSize: 11,
      lineHeight: 16,
      marginLeft: 33,
      marginTop: 4,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 27,
      marginBottom: 13,
    },
    sectionTitle: {
      color: palette.text,
      fontSize: 18,
      lineHeight: 24,
      fontWeight: "700",
    },
    sectionSubtitle: {
      color: palette.muted,
      fontSize: 12,
      lineHeight: 17,
      marginTop: 2,
    },
    previewPill: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 9,
      backgroundColor: palette.surfaceMuted,
    },
    previewPillText: {
      color: palette.muted,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 0.8,
    },
    actionsRow: {
      flexDirection: "row",
      gap: 10,
    },
    itemCount: {
      color: palette.muted,
      fontSize: 10,
      fontWeight: "700",
      letterSpacing: 0.7,
    },
    emptyCard: {
      minHeight: 194,
      alignItems: "center",
      justifyContent: "center",
      padding: 19,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    emptyIcon: {
      width: 47,
      height: 47,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: palette.surfaceMuted,
      marginBottom: 12,
    },
    emptyTitle: {
      color: palette.text,
      fontSize: 16,
      fontWeight: "700",
      textAlign: "center",
    },
    emptyDescription: {
      maxWidth: 340,
      color: palette.muted,
      fontSize: 12,
      lineHeight: 18,
      textAlign: "center",
      marginTop: 5,
    },
    emptyHint: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 13,
    },
    emptyHintText: {
      color: palette.teal,
      fontSize: 12,
      fontWeight: "700",
    },
    profileCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
      marginTop: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    profileIcon: {
      width: 40,
      height: 40,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: palette.surfaceMuted,
    },
    profileCopy: {
      flex: 1,
    },
    profileTitle: {
      color: palette.text,
      fontSize: 13,
      fontWeight: "700",
    },
    profileDescription: {
      color: palette.muted,
      fontSize: 11,
      lineHeight: 16,
      marginTop: 3,
    },
    footerNote: {
      color: palette.muted,
      fontSize: 10,
      lineHeight: 15,
      textAlign: "center",
      marginTop: 18,
    },
  });
}

