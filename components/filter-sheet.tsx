import { useCallback, useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors, BorderRadius, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export interface FilterState {
  minScore?: number;
  minCostBenefit?: number;
  minPrice?: number;
  maxPrice?: number;
  country?: string;
  region?: string;
  grape?: string;
}

interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (filters: FilterState) => void;
  countries: string[];
  regions: string[];
}

const SCORE_OPTIONS = [
  { value: undefined, label: "Qualquer nota" },
  { value: 80, label: "80+" },
  { value: 85, label: "85+" },
  { value: 90, label: "90+" },
  { value: 95, label: "95+" },
];

const COST_BENEFIT_OPTIONS = [
  { value: undefined, label: "Qualquer" },
  { value: 3, label: "3+" },
  { value: 4, label: "4+" },
  { value: 5, label: "5" },
];

const PRICE_RANGES = [
  { min: undefined, max: undefined, label: "Qualquer preço" },
  { min: 0, max: 50, label: "Até R$ 50" },
  { min: 50, max: 100, label: "R$ 50 - 100" },
  { min: 100, max: 200, label: "R$ 100 - 200" },
  { min: 200, max: 500, label: "R$ 200 - 500" },
  { min: 500, max: undefined, label: "Acima de R$ 500" },
];

export function FilterSheet({
  visible,
  onClose,
  filters,
  onApply,
  countries,
  regions,
}: FilterSheetProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  useEffect(() => {
    if (visible) {
      setLocalFilters(filters);
    }
  }, [visible, filters]);

  const handleApply = useCallback(() => {
    onApply(localFilters);
    onClose();
  }, [localFilters, onApply, onClose]);

  const handleClear = useCallback(() => {
    setLocalFilters({});
  }, []);

  const selectedPriceRange = PRICE_RANGES.find(
    (r) => r.min === localFilters.minPrice && r.max === localFilters.maxPrice
  ) || PRICE_RANGES[0];

  const hasActiveFilters = Object.values(localFilters).some(v => v !== undefined);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <ThemedView style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}>
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={[styles.handle, { backgroundColor: colors.textDisabled }]} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <ThemedText type="subtitle">Filtros</ThemedText>
            {hasActiveFilters && (
              <Pressable onPress={handleClear}>
                <ThemedText style={[styles.clearText, { color: colors.tint }]}>
                  Limpar
                </ThemedText>
              </Pressable>
            )}
          </View>

          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Score Filter */}
            <View style={styles.filterSection}>
              <ThemedText style={styles.filterLabel}>Nota Mínima</ThemedText>
              <View style={styles.optionsRow}>
                {SCORE_OPTIONS.map((option) => (
                  <Pressable
                    key={option.label}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor: localFilters.minScore === option.value 
                          ? colors.tint 
                          : colors.elevated,
                        borderColor: localFilters.minScore === option.value 
                          ? colors.tint 
                          : colors.border,
                      }
                    ]}
                    onPress={() => setLocalFilters(prev => ({ ...prev, minScore: option.value }))}
                  >
                    <ThemedText
                      style={[
                        styles.optionText,
                        { color: localFilters.minScore === option.value ? "#FFFFFF" : colors.text }
                      ]}
                    >
                      {option.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Cost Benefit Filter */}
            <View style={styles.filterSection}>
              <ThemedText style={styles.filterLabel}>Custo-Benefício</ThemedText>
              <View style={styles.optionsRow}>
                {COST_BENEFIT_OPTIONS.map((option) => (
                  <Pressable
                    key={option.label}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor: localFilters.minCostBenefit === option.value 
                          ? colors.gold 
                          : colors.elevated,
                        borderColor: localFilters.minCostBenefit === option.value 
                          ? colors.gold 
                          : colors.border,
                      }
                    ]}
                    onPress={() => setLocalFilters(prev => ({ ...prev, minCostBenefit: option.value }))}
                  >
                    <ThemedText
                      style={[
                        styles.optionText,
                        { color: localFilters.minCostBenefit === option.value ? "#FFFFFF" : colors.text }
                      ]}
                    >
                      {option.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Price Range Filter */}
            <View style={styles.filterSection}>
              <ThemedText style={styles.filterLabel}>Faixa de Preço</ThemedText>
              <View style={styles.optionsRow}>
                {PRICE_RANGES.map((range) => (
                  <Pressable
                    key={range.label}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor: selectedPriceRange.label === range.label 
                          ? colors.tint 
                          : colors.elevated,
                        borderColor: selectedPriceRange.label === range.label 
                          ? colors.tint 
                          : colors.border,
                      }
                    ]}
                    onPress={() => setLocalFilters(prev => ({ 
                      ...prev, 
                      minPrice: range.min, 
                      maxPrice: range.max 
                    }))}
                  >
                    <ThemedText
                      style={[
                        styles.optionText,
                        { color: selectedPriceRange.label === range.label ? "#FFFFFF" : colors.text }
                      ]}
                    >
                      {range.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Country Filter */}
            {countries.length > 0 && (
              <View style={styles.filterSection}>
                <ThemedText style={styles.filterLabel}>País</ThemedText>
                <View style={styles.optionsRow}>
                  <Pressable
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor: !localFilters.country ? colors.tint : colors.elevated,
                        borderColor: !localFilters.country ? colors.tint : colors.border,
                      }
                    ]}
                    onPress={() => setLocalFilters(prev => ({ ...prev, country: undefined }))}
                  >
                    <ThemedText
                      style={[
                        styles.optionText,
                        { color: !localFilters.country ? "#FFFFFF" : colors.text }
                      ]}
                    >
                      Todos
                    </ThemedText>
                  </Pressable>
                  {countries.map((country) => (
                    <Pressable
                      key={country}
                      style={[
                        styles.optionChip,
                        {
                          backgroundColor: localFilters.country === country 
                            ? colors.tint 
                            : colors.elevated,
                          borderColor: localFilters.country === country 
                            ? colors.tint 
                            : colors.border,
                        }
                      ]}
                      onPress={() => setLocalFilters(prev => ({ ...prev, country }))}
                    >
                      <ThemedText
                        style={[
                          styles.optionText,
                          { color: localFilters.country === country ? "#FFFFFF" : colors.text }
                        ]}
                      >
                        {country}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>

          {/* Apply Button */}
          <View style={styles.footer}>
            <Pressable
              style={[styles.applyButton, { backgroundColor: colors.tint }]}
              onPress={handleApply}
            >
              <ThemedText style={styles.applyButtonText}>Aplicar Filtros</ThemedText>
            </Pressable>
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  sheet: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: "80%",
  },
  handleContainer: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  clearText: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  filterSection: {
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  optionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  optionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  applyButton: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
});
