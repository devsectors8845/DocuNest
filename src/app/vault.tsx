import { getUserDocuments } from "@/services/documents";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VaultScreen() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getUserDocuments()
      .then(setDocuments)
      .catch(() => setError("Could not load your vault."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.heading}>My Vault</Text>
        <Text style={styles.subtitle}>Your personal document collection</Text>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Total Documents</Text>
        <Text style={styles.count}>{documents.length}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#087FEF" />
      ) : error ? (
        <Text style={styles.empty}>{error}</Text>
      ) : documents.length === 0 ? (
        <Text style={styles.empty}>
          Your vault is empty. Upload a document to get started.
        </Text>
      ) : (
        <ScrollView>
          {documents.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.icon}>
                <Text style={styles.iconText}>📄</Text>
              </View>
              <View style={styles.documentInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.detail}>{item.category}</Text>
                <Text style={styles.detail}>
                  Expiry: {item.expiryDate || "Not specified"}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FC",
    padding: 20,
  },
  header: {
    marginBottom: 22,
  },
  back: {
    color: "#087FEF",
    fontSize: 15,
    marginBottom: 18,
  },
  heading: {
    color: "#10213D",
    fontSize: 23,
    fontWeight: "800",
  },
  subtitle: {
    color: "#71809A",
    marginTop: 5,
  },
  summary: {
    backgroundColor: "#172D52",
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
  },
  summaryLabel: {
    color: "#C5D5ED",
    fontSize: 13,
  },
  count: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 5,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  icon: {
    width: 45,
    height: 45,
    backgroundColor: "#EAF1FB",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 22,
  },
  documentInfo: {
    flex: 1,
  },
  name: {
    color: "#10213D",
    fontWeight: "800",
    fontSize: 14,
  },
  detail: {
    color: "#71809A",
    fontSize: 11,
    marginTop: 4,
  },
  empty: {
    color: "#71809A",
    textAlign: "center",
    marginTop: 35,
  },
});
