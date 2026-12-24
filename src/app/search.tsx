import { getUserDocuments } from "@/services/documents";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SearchScreen() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getUserDocuments()
      .then(setDocuments)
      .catch(() => setError("Could not load your documents."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = documents.filter((item) =>
    `${item.name} ${item.category}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.heading}>Search Documents</Text>
        <Text style={styles.subtitle}>Find documents in your vault</Text>
      </View>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search by name or category..."
        style={styles.input}
        placeholderTextColor="#71809A"
      />

      {loading ? (
        <ActivityIndicator size="large" color="#087FEF" />
      ) : error ? (
        <Text style={styles.empty}>{error}</Text>
      ) : filtered.length === 0 ? (
        <Text style={styles.empty}>
          {search ? "No matching documents found." : "No documents saved yet."}
        </Text>
      ) : (
        <ScrollView>
          {filtered.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>{item.category}</Text>
              <Text style={styles.detail}>
                Uploaded: {item.uploadDate || "Not available"}
              </Text>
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
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E8F3",
    borderRadius: 13,
    padding: 15,
    marginBottom: 18,
    color: "#10213D",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  name: {
    color: "#10213D",
    fontWeight: "800",
    fontSize: 15,
  },
  detail: {
    color: "#71809A",
    fontSize: 12,
    marginTop: 5,
  },
  empty: {
    color: "#71809A",
    textAlign: "center",
    marginTop: 35,
  },
});
