import { Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";

export interface ImagePickerResult {
  canceled: boolean;
  assets?: Array<{
    uri: string;
    width?: number;
    height?: number;
    type?: "image" | "video" | string | null;
    fileName?: string | null;
  }>;
}

/**
 * Cross-platform image picker that works on mobile and web
 */
export async function launchImageLibraryAsync(
  options?: ImagePicker.ImagePickerOptions
): Promise<ImagePickerResult> {
  if (Platform.OS === "web") {
    // Web implementation using HTML input
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      
      input.onchange = async (e: Event) => {
        const target = e.target as HTMLInputElement;
        const file = target.files?.[0];
        
        if (!file) {
          resolve({ canceled: true });
          return;
        }

        // Convert file to data URL
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            canceled: false,
            assets: [
              {
                uri: reader.result as string,
                type: file.type,
              },
            ],
          });
        };
        reader.onerror = () => {
          resolve({ canceled: true });
        };
        reader.readAsDataURL(file);
      };

      input.oncancel = () => {
        resolve({ canceled: true });
      };

      input.click();
    });
  }

  // Mobile implementation using expo-image-picker
  return await ImagePicker.launchImageLibraryAsync(options) as ImagePickerResult;
}

/**
 * Cross-platform camera launcher that works on mobile and web
 */
export async function launchCameraAsync(
  options?: ImagePicker.ImagePickerOptions
): Promise<ImagePickerResult> {
  if (Platform.OS === "web") {
    // Web implementation using HTML input with camera
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.capture = "environment" as any; // Use rear camera
      
      input.onchange = async (e: Event) => {
        const target = e.target as HTMLInputElement;
        const file = target.files?.[0];
        
        if (!file) {
          resolve({ canceled: true });
          return;
        }

        // Convert file to data URL
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            canceled: false,
            assets: [
              {
                uri: reader.result as string,
                type: file.type,
              },
            ],
          });
        };
        reader.onerror = () => {
          resolve({ canceled: true });
        };
        reader.readAsDataURL(file);
      };

      input.oncancel = () => {
        resolve({ canceled: true });
      };

      input.click();
    });
  }

  // Mobile implementation using expo-image-picker
  return await ImagePicker.launchCameraAsync(options) as ImagePickerResult;
}

/**
 * Request permissions (no-op on web)
 */
export async function requestMediaLibraryPermissionsAsync() {
  if (Platform.OS === "web") {
    return { status: "granted" as const, granted: true, canAskAgain: true, expires: "never" as const };
  }
  return await ImagePicker.requestMediaLibraryPermissionsAsync();
}

export async function requestCameraPermissionsAsync() {
  if (Platform.OS === "web") {
    return { status: "granted" as const, granted: true, canAskAgain: true, expires: "never" as const };
  }
  return await ImagePicker.requestCameraPermissionsAsync();
}
