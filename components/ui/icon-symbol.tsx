// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * SF Symbols to Material Icons mappings for Wine Curator app
 */
const MAPPING = {
  // Navigation
  "house.fill": "home",
  "magnifyingglass": "search",
  "person.fill": "person",
  "plus.circle.fill": "add-circle",
  "gearshape.fill": "settings",
  
  // Actions
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  "xmark": "close",
  "trash.fill": "delete",
  "pencil": "edit",
  "plus": "add",
  "checkmark": "check",
  "checkmark.circle.fill": "check-circle",
  
  // Wine related
  "wineglass.fill": "local-bar",
  "wineglass": "local-bar",
  "star.fill": "star",
  "star": "star-border",
  "heart.fill": "favorite",
  "heart": "favorite-border",
  "cart.fill": "shopping-cart",
  "link": "link",
  "arrow.up.right": "open-in-new",
  
  // Filters
  "line.3.horizontal.decrease": "filter-list",
  "slider.horizontal.3": "tune",
  
  // Info
  "info.circle.fill": "info",
  "exclamationmark.triangle.fill": "warning",
  "clock.fill": "schedule",
  "calendar": "event",
  
  // Food pairing icons
  "fork.knife": "restaurant",
  "leaf.fill": "eco",
  "flame.fill": "local-fire-department",
  
  // Recipe icons
  "book.fill": "menu-book",
  "list.bullet": "list",
  "timer": "timer",
  "person.2.fill": "people",
  
  // Camera/Image
  "camera.fill": "camera-alt",
  "photo.fill": "photo",
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}

export type { IconSymbolName };
