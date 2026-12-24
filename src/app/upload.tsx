import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { saveDocument } from "../services/documents";

type Category = {
  title: string;
  icon: string;
  color: string;
};

type SelectedFile = {
  name: string;
  uri: string;
  mimeType?: string | null;
  size?: number | null;
};

const categories: Category[] = [
  { title: "Passport", icon: "globe", color: "#087FEF" },
  { title: "Identity", icon: "person.text.rectangle", color: "#8967F5" },
  { title: "Certificates", icon: "doc.text", color: "#12BFBF" },
  { title: "Receipts", icon: "receipt", color: "#E69A36" },
  { title: "Personal", icon: "person", color: "#087FEF" },
  { title: "Other", icon: "folder", color: "#8967F5" },
];

const palettes = {
  light: {
    background: "#F3F6FC",
    surface: "#FFFFFF",
    mutedSurface: "#EAF1FB",
    text: "#10213D",
    muted: "#71809A",
    border: "#E0E8F3",
    primary: "#087FEF",
  },
  dark: {
    background: "#0B1425",
    surface: "#151F32",
    mutedSurface: "#1D2C45",
    text: "#F5F8FF",
    muted: "#A8B5CA",
    border: "#2B3B55",
    primary: "#168BFF",
  },
};

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export default function UploadScreen() {
  const scheme = useColorScheme();
  const p = palettes[scheme === "dark" ? "dark" : "light"];

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [documentName, setDocumentName] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);

  const today = new Date();

  const uploadDate = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const choosePhoto = async () => {
    try {
      setLoading(true);
      setMessage("");

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setMessage("Please allow gallery access to select a photo.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        const file = result.assets[0];
        const fileName = file.fileName || `Photo-${Date.now()}.jpg`;

        setSelectedFile({
          name: fileName,
          uri: file.uri,
          mimeType: file.mimeType,
          size: file.fileSize,
        });

        setDocumentName(fileName.replace(/\.[^/.]+$/, ""));
        setSaved(false);
      }
    } catch {
      setMessage("Could not open your gallery. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const chooseDocument = async (type: "pdf" | "other") => {
    try {
      setLoading(true);
      setMessage("");

      const result = await DocumentPicker.getDocumentAsync({
        type: type === "pdf" ? ["application/pdf"] : ["*/*"],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets.length > 0) {
        const file = result.assets[0];

        setSelectedFile({
          name: file.name,
          uri: file.uri,
          mimeType: file.mimeType,
          size: file.size,
        });

        setDocumentName(file.name.replace(/\.[^/.]+$/, ""));
        setSaved(false);
      }
    } catch {
      setMessage("Could not open the file explorer. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes?: number | null) => {
    if (bytes == null) return "Size unavailable";
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const removeFile = () => {
    setSelectedFile(null);
    setDocumentName("");
    setExpiryDate("");
    setMessage("");
    setSaved(false);
  };

  const cancelForm = () => {
    setSelectedFile(null);
    setSelectedCategory(null);
    setDocumentName("");
    setExpiryDate("");
    setMessage("");
    setSaved(false);
  };

  const isValidExpiryDate =
    expiryDate.trim() === "" || isValidDate(expiryDate.trim());

  const handleSave = async () => {
    if (!selectedCategory) {
      setMessage("Please choose a category.");
      return;
    }

    if (!selectedFile) {
      setMessage("Please select a file first.");
      return;
    }

    if (!documentName.trim()) {
      setMessage("Please enter a document name.");
      return;
    }

    if (expiryDate.trim() && !isValidExpiryDate) {
      setMessage("Please enter a valid expiry date in YYYY-MM-DD format.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await saveDocument({
        name: documentName.trim(),
        category: selectedCategory,
        uploadDate,
        expiryDate: expiryDate.trim() || null,
        originalFileName: selectedFile.name,
        mimeType: selectedFile.mimeType ?? null,
        fileSize: selectedFile.size ?? null,
      });

      setSaved(true);
      setMessage("Document information saved successfully!");
    } catch (error) {
      console.error("Document save error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not save your document. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: p.background }]}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.backButton,
              { backgroundColor: p.surface, borderColor: p.border },
            ]}
          >
            <SymbolView name="chevron.left" tintColor={p.text} size={20} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: p.text }]}>
              Upload Document
            </Text>
            <Text style={[styles.headerSubtitle, { color: p.muted }]}>
              Add a document to your personal vault
            </Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <SymbolView
              name="icloud.and.arrow.up"
              tintColor="#FFFFFF"
              size={30}
            />
          </View>

          <Text style={styles.heroTitle}>Keep everything organized</Text>
          <Text style={styles.heroDescription}>
            Select a category and choose a file from your device.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={[styles.sectionTitle, { color: p.text }]}>
              01. Choose a category
            </Text>
            <Text style={[styles.stepText, { color: p.muted }]}>
              {selectedCategory ? "Selected" : "Required"}
            </Text>
          </View>

          <View style={styles.categoryGrid}>
            {categories.map((category) => {
              const active = selectedCategory === category.title;

              return (
                <Pressable
                  key={category.title}
                  onPress={() => {
                    setSelectedCategory(category.title);
                    setSaved(false);
                    setMessage("");
                  }}
                  style={[
                    styles.categoryCard,
                    {
                      backgroundColor: active ? p.mutedSurface : p.surface,
                      borderColor: active ? p.primary : p.border,
                      borderWidth: active ? 2 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.categoryIcon,
                      { backgroundColor: `${category.color}18` },
                    ]}
                  >
                    <SymbolView
                      name={category.icon as any}
                      tintColor={category.color}
                      size={25}
                    />
                  </View>

                  <Text style={[styles.categoryTitle, { color: p.text }]}>
                    {category.title}
                  </Text>

                  {active && (
                    <View style={styles.selectedMark}>
                      <SymbolView
                        name="checkmark.circle.fill"
                        tintColor={p.primary}
                        size={17}
                      />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={[styles.sectionTitle, { color: p.text }]}>
              02. Choose file type
            </Text>
            <Text style={[styles.stepText, { color: p.muted }]}>
              {selectedFile ? "File selected" : "Choose one"}
            </Text>
          </View>

          <Pressable
            disabled={!selectedCategory || loading || saved}
            onPress={choosePhoto}
            style={[
              styles.fileOption,
              {
                backgroundColor: p.surface,
                borderColor: p.border,
                opacity: !selectedCategory || loading || saved ? 0.5 : 1,
              },
            ]}
          >
            <View style={[styles.fileIcon, { backgroundColor: "#087FEF18" }]}>
              <SymbolView name="photo" tintColor="#087FEF" size={25} />
            </View>

            <View style={styles.fileCopy}>
              <Text style={[styles.fileTitle, { color: p.text }]}>Photos</Text>
              <Text style={[styles.fileDescription, { color: p.muted }]}>
                Choose an image from your gallery
              </Text>
            </View>

            <SymbolView name="chevron.right" tintColor={p.muted} size={18} />
          </Pressable>

          <Pressable
            disabled={!selectedCategory || loading || saved}
            onPress={() => chooseDocument("pdf")}
            style={[
              styles.fileOption,
              {
                backgroundColor: p.surface,
                borderColor: p.border,
                opacity: !selectedCategory || loading || saved ? 0.5 : 1,
              },
            ]}
          >
            <View style={[styles.fileIcon, { backgroundColor: "#EF535018" }]}>
              <SymbolView name="doc.richtext" tintColor="#EF5350" size={25} />
            </View>

            <View style={styles.fileCopy}>
              <Text style={[styles.fileTitle, { color: p.text }]}>PDF</Text>
              <Text style={[styles.fileDescription, { color: p.muted }]}>
                Select a PDF document
              </Text>
            </View>

            <SymbolView name="chevron.right" tintColor={p.muted} size={18} />
          </Pressable>

          <Pressable
            disabled={!selectedCategory || loading || saved}
            onPress={() => chooseDocument("other")}
            style={[
              styles.fileOption,
              {
                backgroundColor: p.surface,
                borderColor: p.border,
                opacity: !selectedCategory || loading || saved ? 0.5 : 1,
              },
            ]}
          >
            <View style={[styles.fileIcon, { backgroundColor: "#8967F518" }]}>
              <SymbolView name="folder" tintColor="#8967F5" size={25} />
            </View>

            <View style={styles.fileCopy}>
              <Text style={[styles.fileTitle, { color: p.text }]}>
                Other Files
              </Text>
              <Text style={[styles.fileDescription, { color: p.muted }]}>
                Browse other supported file formats
              </Text>
            </View>

            <SymbolView name="chevron.right" tintColor={p.muted} size={18} />
          </Pressable>

          {!selectedCategory && (
            <Text style={[styles.helperText, { color: p.muted }]}>
              Select a category first to continue.
            </Text>
          )}

          {loading && (
            <Text style={[styles.helperText, { color: p.primary }]}>
              Opening file picker...
            </Text>
          )}
        </View>

        {selectedFile && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: p.text }]}>
              03. Review selected file
            </Text>

            <View
              style={[
                styles.selectedFileCard,
                { backgroundColor: p.surface, borderColor: p.border },
              ]}
            >
              <View style={styles.fileIcon}>
                <SymbolView name="doc.fill" tintColor={p.primary} size={27} />
              </View>

              <View style={styles.fileCopy}>
                <Text
                  style={[styles.fileTitle, { color: p.text }]}
                  numberOfLines={2}
                >
                  {selectedFile.name}
                </Text>

                <Text style={[styles.fileDescription, { color: p.muted }]}>
                  {formatSize(selectedFile.size)}
                </Text>

                <Text style={[styles.fileDescription, { color: p.primary }]}>
                  {selectedCategory}
                </Text>
              </View>
            </View>

            <View style={styles.formField}>
              <Text style={[styles.fieldLabel, { color: p.text }]}>
                What is this document?
              </Text>

              <TextInput
                value={documentName}
                onChangeText={(value) => {
                  setDocumentName(value);
                  setSaved(false);
                }}
                placeholder="e.g. My Passport"
                placeholderTextColor={p.muted}
                editable={!saved}
                style={[
                  styles.textInput,
                  {
                    color: p.text,
                    backgroundColor: p.surface,
                    borderColor: p.border,
                  },
                ]}
              />
            </View>

            <View style={styles.formField}>
              <Text style={[styles.fieldLabel, { color: p.text }]}>
                Upload date
              </Text>

              <View
                style={[
                  styles.dateDisplay,
                  {
                    backgroundColor: p.mutedSurface,
                    borderColor: p.border,
                  },
                ]}
              >
                <Text style={[styles.dateText, { color: p.text }]}>
                  {uploadDate}
                </Text>
                <Text style={[styles.dateHint, { color: p.muted }]}>
                  Set automatically
                </Text>
              </View>
            </View>

            <View style={styles.formField}>
              <Text style={[styles.fieldLabel, { color: p.text }]}>
                Expiry date (optional)
              </Text>

              <TextInput
                value={expiryDate}
                onChangeText={(value) => {
                  setExpiryDate(value);
                  setSaved(false);
                }}
                placeholder="YYYY-MM-DD, e.g. 2030-12-31"
                placeholderTextColor={p.muted}
                keyboardType="numbers-and-punctuation"
                editable={!saved}
                style={[
                  styles.textInput,
                  {
                    color: p.text,
                    backgroundColor: p.surface,
                    borderColor: p.border,
                  },
                ]}
              />

              {expiryDate.trim() !== "" && !isValidExpiryDate && (
                <Text style={styles.errorText}>
                  Please enter a real date in YYYY-MM-DD format.
                </Text>
              )}
            </View>

            <View style={styles.actionRow}>
              <Pressable
                onPress={cancelForm}
                disabled={saving || saved}
                style={[
                  styles.actionButton,
                  {
                    backgroundColor: p.mutedSurface,
                    borderColor: p.border,
                    opacity: saved ? 0.5 : 1,
                  },
                ]}
              >
                <Text style={[styles.actionText, { color: p.text }]}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={removeFile}
                disabled={saving || saved}
                style={[
                  styles.actionButton,
                  styles.deleteButton,
                  { opacity: saved ? 0.5 : 1 },
                ]}
              >
                <SymbolView name="trash" tintColor="#FFFFFF" size={16} />
                <Text style={[styles.actionText, { color: "#FFFFFF" }]}>
                  Remove file
                </Text>
              </Pressable>
            </View>

            <Pressable
              onPress={saved ? () => router.back() : handleSave}
              disabled={saving || (!saved && !isValidExpiryDate)}
              style={[
                styles.saveButton,
                {
                  backgroundColor: p.primary,
                  opacity: saving || (!saved && !isValidExpiryDate) ? 0.6 : 1,
                },
              ]}
            >
              <SymbolView
                name="square.and.arrow.up"
                tintColor="#FFFFFF"
                size={19}
              />
              <Text style={styles.saveButtonText}>
                {saved ? "Done" : saving ? "Saving..." : "Save Document"}
              </Text>
            </Pressable>

            {message !== "" && (
              <Text
                style={[
                  styles.message,
                  { color: saved ? "#16A36A" : "#EF5350" },
                ]}
              >
                {message}
              </Text>
            )}

            <View style={styles.notice}>
              <SymbolView name="info.circle" tintColor={p.primary} size={19} />
              <Text style={[styles.noticeText, { color: p.muted }]}>
                Your document details and expiry date will be saved to your
                personal Firebase vault.
              </Text>
            </View>
          </View>
        )}

        {message !== "" && !selectedFile && (
          <Text style={styles.errorText}>{message}</Text>
        )}

        <Text style={[styles.footer, { color: p.muted }]}>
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
    padding: 17,
    paddingBottom: 35,
    gap: 22,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  hero: {
    backgroundColor: "#172D52",
    borderRadius: 22,
    padding: 21,
    gap: 9,
  },
  heroIcon: {
    width: 51,
    height: 51,
    borderRadius: 16,
    backgroundColor: "#FFFFFF22",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 5,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },
  heroDescription: {
    color: "#C5D5ED",
    fontSize: 12,
    lineHeight: 19,
  },
  section: {
    gap: 12,
  },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  stepText: {
    fontSize: 11,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoryCard: {
    width: "31.5%",
    minHeight: 108,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    position: "relative",
  },
  categoryIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryTitle: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  selectedMark: {
    position: "absolute",
    top: 7,
    right: 7,
  },
  fileOption: {
    minHeight: 76,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fileIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: "#087FEF18",
    alignItems: "center",
    justifyContent: "center",
  },
  fileCopy: {
    flex: 1,
    gap: 4,
  },
  fileTitle: {
    fontSize: 13,
    fontWeight: "800",
  },
  fileDescription: {
    fontSize: 11,
  },
  helperText: {
    fontSize: 11,
  },
  selectedFileCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  formField: {
    gap: 7,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  textInput: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    fontSize: 13,
  },
  dateDisplay: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateText: {
    fontSize: 13,
    fontWeight: "600",
  },
  dateHint: {
    fontSize: 10,
  },
  errorText: {
    color: "#EF5350",
    fontSize: 11,
  },
  message: {
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  deleteButton: {
    backgroundColor: "#EF5350",
    borderColor: "#EF5350",
  },
  actionText: {
    fontSize: 12,
    fontWeight: "700",
  },
  saveButton: {
    minHeight: 49,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#087FEF12",
  },
  noticeText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
  },
  footer: {
    textAlign: "center",
    fontSize: 10,
    marginTop: 3,
  },
});
