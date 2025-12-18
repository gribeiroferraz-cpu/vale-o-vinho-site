import { Platform, Pressable, StyleSheet, View, ActivityIndicator } from "react-native";
import { ThemedText } from "./themed-text";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors } from "@/constants/theme";
import { useRef } from "react";

interface ImagePickerWebProps {
  onImageSelected: (base64: string, filename: string) => void;
  isUploading: boolean;
  hasImage: boolean;
  buttonText?: string;
}

export function ImagePickerWeb({ 
  onImageSelected, 
  isUploading, 
  hasImage,
  buttonText 
}: ImagePickerWebProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      onImageSelected(base64, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handlePress = () => {
    if (Platform.OS === "web") {
      fileInputRef.current?.click();
    }
  };

  return (
    <View>
      {Platform.OS === "web" && (
        <input
          ref={fileInputRef as any}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFileSelect as any}
        />
      )}
      <Pressable
        onPress={handlePress}
        disabled={isUploading}
        style={[
          styles.button,
          { 
            backgroundColor: hasImage ? colors.card : colors.tint,
            opacity: isUploading ? 0.6 : 1 
          },
        ]}
      >
        {isUploading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <ThemedText 
            style={[
              styles.buttonText, 
              { color: hasImage ? colors.tint : "#fff" }
            ]}
          >
            {buttonText || (hasImage ? "📷 Trocar Foto" : "📷 Adicionar Foto")}
          </ThemedText>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
