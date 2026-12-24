import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [capturing, setCapturing] = useState(false);

  const takePicture = async () => {
    if (!cameraRef.current || capturing) return;

    try {
      setCapturing(true);
      const photo = await cameraRef.current.takePictureAsync();

      if (photo) {
        Alert.alert(
          "Document captured",
          "Your document photo was captured successfully.",
          [{ text: "OK" }],
        );
      }
    } catch {
      Alert.alert("Error", "Unable to capture the document. Please try again.");
    } finally {
      setCapturing(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#20C9F5" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permissionTitle}>Camera Access Required</Text>
        <Text style={styles.permissionText}>
          DocuNest needs camera access to scan your documents.
        </Text>
        <Pressable style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Allow Camera</Text>
        </Pressable>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.cancelText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
      />

      <View style={styles.overlay}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.headerButton}>Cancel</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Scan Document</Text>
          <View style={{ width: 50 }} />
        </View>

        <View style={styles.instruction}>
          <Text style={styles.instructionTitle}>Position your document</Text>
          <Text style={styles.instructionText}>
            Place the document inside the frame.
          </Text>
        </View>

        <View style={styles.frameContainer}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
        </View>

        <View style={styles.bottom}>
          <Pressable style={styles.galleryButton}>
            <Text style={styles.galleryIcon}>▧</Text>
            <Text style={styles.controlText}>Gallery</Text>
          </Pressable>

          <Pressable
            style={styles.captureOuter}
            onPress={takePicture}
            disabled={capturing}
          >
            <View style={styles.captureInner}>
              {capturing ? <ActivityIndicator color="#07152F" /> : null}
            </View>
          </Pressable>

          <View style={styles.galleryButton}>
            <Text style={styles.controlText}>Auto</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#07152F",
  },
  center: {
    flex: 1,
    backgroundColor: "#07152F",
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  permissionTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
  },
  permissionText: {
    color: "#B8C5D9",
    textAlign: "center",
    fontSize: 15,
    marginBottom: 25,
  },
  permissionButton: {
    backgroundColor: "#20C9F5",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  permissionButtonText: {
    color: "#07152F",
    fontWeight: "700",
  },
  cancelText: {
    color: "#FFFFFF",
    padding: 10,
  },
  overlay: {
    flex: 1,
    justifyContent: "space-between",
    paddingTop: 55,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
  },
  headerButton: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  instruction: {
    alignItems: "center",
    marginTop: 35,
  },
  instructionTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "700",
  },
  instructionText: {
    color: "#D4DCE9",
    marginTop: 8,
    fontSize: 14,
  },
  frameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
  },
  frame: {
    width: "100%",
    aspectRatio: 0.72,
    maxHeight: 390,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 35,
    height: 35,
    borderColor: "#20C9F5",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  bottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 25,
  },
  galleryButton: {
    width: 65,
    alignItems: "center",
    justifyContent: "center",
  },
  galleryIcon: {
    color: "#FFFFFF",
    fontSize: 27,
    marginBottom: 5,
  },
  controlText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  captureOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  captureInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#20C9F5",
    alignItems: "center",
    justifyContent: "center",
  },
});
