import { Platform, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";

export interface ImageUploadResult {
  base64: string;
  filename: string;
}

/**
 * Pick image from library - works on both mobile and web
 */
export async function pickImageFromLibrary(): Promise<ImageUploadResult | null> {
  try {
    // On web, we'll handle this differently
    if (Platform.OS === "web") {
      return await pickImageWeb();
    }

    // Mobile: request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Precisamos de permissão para acessar suas fotos.");
      return null;
    }

    // Launch image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]) {
      return null;
    }

    return await convertAssetToBase64(result.assets[0]);
  } catch (error) {
    console.error("Image picker error:", error);
    Alert.alert("Erro", "Falha ao selecionar foto.");
    return null;
  }
}

/**
 * Take photo with camera - works on mobile only
 */
export async function takePhotoWithCamera(): Promise<ImageUploadResult | null> {
  try {
    if (Platform.OS === "web") {
      Alert.alert("Não disponível", "Câmera não está disponível no navegador. Use 'Escolher da Galeria'.");
      return null;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Precisamos de permissão para usar a câmera.");
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]) {
      return null;
    }

    return await convertAssetToBase64(result.assets[0]);
  } catch (error) {
    console.error("Camera error:", error);
    Alert.alert("Erro", "Falha ao tirar foto.");
    return null;
  }
}

/**
 * Convert ImagePicker asset to base64
 */
async function convertAssetToBase64(
  asset: ImagePicker.ImagePickerAsset
): Promise<ImageUploadResult> {
  const response = await fetch(asset.uri);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      resolve({
        base64,
        filename: asset.fileName || "image.jpg",
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Web-specific image picker using HTML input
 */
function pickImageWeb(): Promise<ImageUploadResult | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) {
        resolve(null);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(",")[1];
        resolve({
          base64,
          filename: file.name,
        });
      };
      reader.onerror = () => {
        Alert.alert("Erro", "Falha ao ler arquivo.");
        resolve(null);
      };
      reader.readAsDataURL(file);
    };

    input.oncancel = () => {
      resolve(null);
    };

    input.click();
  });
}

/**
 * Show options to pick image (camera or library) - mobile only
 */
export function showImagePickerOptions(
  onImageSelected: (result: ImageUploadResult) => void
): void {
  if (Platform.OS === "web") {
    // On web, directly pick from library
    pickImageFromLibrary().then((result) => {
      if (result) {
        onImageSelected(result);
      }
    });
    return;
  }

  // On mobile, show action sheet
  Alert.alert(
    "Adicionar Foto",
    "Escolha uma opção",
    [
      {
        text: "Tirar Foto",
        onPress: async () => {
          const result = await takePhotoWithCamera();
          if (result) {
            onImageSelected(result);
          }
        },
      },
      {
        text: "Escolher da Galeria",
        onPress: async () => {
          const result = await pickImageFromLibrary();
          if (result) {
            onImageSelected(result);
          }
        },
      },
      { text: "Cancelar", style: "cancel" },
    ],
    { cancelable: true }
  );
}
