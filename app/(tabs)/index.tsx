import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors, BorderRadius, Spacing, getScoreClassification, WineStyleLabels } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { trpc } from "@/lib/trpc";
import { FilterSheet, FilterState } from "@/components/filter-sheet";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - Spacing.lg * 3) / 2;

type WineStyle = "tinto" | "branco" | "rose" | "espumante";

const STYLE_FILTERS: { key: WineStyle | "all"; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "tinto", label: "Tinto" },
  { key: "branco", label: "Branco" },
  { key: "rose", label: "Rosé" },
  { key: "espumante", label: "Espumante" },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [bestBuyOnly, setBestBuyOnly] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<WineStyle | "all">("all");
  const [showFilters, setShowFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState<FilterState>({});
  const [selectedOccasion, setSelectedOccasion] = useState<string | null>(null);

  const OCCASION_SHORTCUTS = [
    { key: "jantar_casa", label: "Jantar em casa", icon: "house.fill" as const },
    { key: "levar_jantar", label: "Levar para jantar", icon: "gift.fill" as const },
    { key: "churrasco", label: "Churrasco", icon: "flame.fill" as const },
    { key: "massas", label: "Massas / Pizza", icon: "fork.knife" as const },
    { key: "queijos", label: "Queijos", icon: "fork.knife" as const },
    { key: "dia_dia", label: "Dia a dia", icon: "calendar" as const },
  ];

  const { data: wines, isLoading, refetch, isRefetching } = trpc.wines.list.useQuery({
    bestBuyOnly: bestBuyOnly || undefined,
    style: selectedStyle === "all" ? undefined : selectedStyle,
    minScore: advancedFilters.minScore,
    minCostBenefit: advancedFilters.minCostBenefit,
    minPrice: advancedFilters.minPrice,
    maxPrice: advancedFilters.maxPrice,
    country: advancedFilters.country,
  });

  const { data: countries = [] } = trpc.wines.countries.useQuery();
  const { data: regions = [] } = trpc.wines.regions.useQuery();

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (advancedFilters.minScore) count++;
    if (advancedFilters.minCostBenefit) count++;
    if (advancedFilters.minPrice || advancedFilters.maxPrice) count++;
    if (advancedFilters.country) count++;
    return count;
  }, [advancedFilters]);

  const handleWinePress = useCallback((wineId: number) => {
    router.push({ pathname: "/wine/[id]", params: { id: wineId.toString() } } as any);
  }, [router]);

  const renderWineCard = useCallback(({ item }: { item: NonNullable<typeof wines>[0] }) => {
    const { label: scoreLabel, colorKey } = getScoreClassification(item.finalScore);
    const scoreColor = colors[colorKey];

    return (
      <Pressable
        style={[styles.card, { backgroundColor: colors.card }]}
        onPress={() => handleWinePress(item.id)}
      >
        {item.isBestBuy && (
          <View style={[styles.bestBuyBadge, { backgroundColor: colors.gold }]}>
            <ThemedText style={styles.bestBuyText}>Melhor Compra</ThemedText>
          </View>
        )}
        
        <View style={styles.imageContainer}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.wineImage}
              contentFit="contain"
            />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.elevated }]}>
              <IconSymbol name="wineglass.fill" size={40} color={colors.textDisabled} />
            </View>
          )}
        </View>

        <View style={styles.cardContent}>
          <View style={styles.scoreRow}>
            <View style={[styles.scoreBadge, { borderColor: scoreColor }]}>
              <ThemedText style={[styles.scoreNumber, { color: scoreColor }]}>
                {item.finalScore}
              </ThemedText>
            </View>
            <ThemedText style={[styles.scoreLabel, { color: scoreColor }]} numberOfLines={1}>
              {scoreLabel}
            </ThemedText>
          </View>

          <ThemedText style={styles.wineName} numberOfLines={2}>
            {item.name}
          </ThemedText>
          
          <ThemedText style={[styles.wineProducer, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.producer}
          </ThemedText>

          <View style={styles.costBenefitRow}>
            {[1, 2, 3, 4, 5].map((i) => (
              <IconSymbol
                key={i}
                name={i <= item.costBenefit ? "star.fill" : "star"}
                size={14}
                color={i <= item.costBenefit ? colors.gold : colors.textDisabled}
              />
            ))}
          </View>

          {item.referencePrice && (
            <ThemedText style={[styles.price, { color: colors.textSecondary }]}>
              R$ {parseFloat(item.referencePrice).toFixed(2)}
            </ThemedText>
          )}
          
          <Pressable
            style={[styles.buyButton, { backgroundColor: colors.tint }]}
            onPress={() => handleWinePress(item.id)}
          >
            <IconSymbol name="cart.fill" size={14} color="#FFFFFF" />
            <ThemedText style={styles.buyButtonText}>Onde comprar</ThemedText>
          </Pressable>
        </View>
      </Pressable>
    );
  }, [colors, handleWinePress]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, Spacing.lg) }]}>
        <ThemedText type="title" style={styles.headerTitle}>Vale o Vinho</ThemedText>
        
        {/* CTA */}
        <ThemedText style={[styles.ctaText, { color: colors.textSecondary }]}>
          Vale o vinho para o quê hoje?
        </ThemedText>
        
        {/* Subtitle */}
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          Escolha o vinho certo em poucos segundos.
        </ThemedText>
        
        {/* Occasion Shortcuts */}
        <FlatList
          horizontal
          data={OCCASION_SHORTCUTS}
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.occasionChips}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.occasionChip,
                {
                  backgroundColor: selectedOccasion === item.key ? colors.tint : colors.card,
                  borderColor: selectedOccasion === item.key ? colors.tint : colors.border,
                }
              ]}
              onPress={() => setSelectedOccasion(selectedOccasion === item.key ? null : item.key)}
            >
              <IconSymbol
                name={item.icon}
                size={16}
                color={selectedOccasion === item.key ? "#FFFFFF" : colors.tint}
              />
              <ThemedText
                style={[
                  styles.occasionChipText,
                  { color: selectedOccasion === item.key ? "#FFFFFF" : colors.text }
                ]}
              >
                {item.label}
              </ThemedText>
            </Pressable>
          )}
        />
        
        {/* Best Buy Toggle */}
        <Pressable
          style={[
            styles.bestBuyToggle,
            { 
              backgroundColor: bestBuyOnly ? colors.tint : colors.elevated,
              borderColor: bestBuyOnly ? colors.tint : colors.border,
            }
          ]}
          onPress={() => setBestBuyOnly(!bestBuyOnly)}
        >
          <IconSymbol 
            name="star.fill" 
            size={16} 
            color={bestBuyOnly ? "#FFFFFF" : colors.gold} 
          />
          <ThemedText 
            style={[
              styles.bestBuyToggleText, 
              { color: bestBuyOnly ? "#FFFFFF" : colors.text }
            ]}
          >
            Melhores Compras
          </ThemedText>
        </Pressable>

        {/* Style Filter Chips */}
        <View style={styles.filterRow}>
          <FlatList
            horizontal
            data={STYLE_FILTERS}
            keyExtractor={(item) => item.key}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterChips}
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: selectedStyle === item.key ? colors.tint : colors.elevated,
                    borderColor: selectedStyle === item.key ? colors.tint : colors.border,
                  }
                ]}
                onPress={() => setSelectedStyle(item.key)}
              >
                <ThemedText
                  style={[
                    styles.filterChipText,
                    { color: selectedStyle === item.key ? "#FFFFFF" : colors.text }
                  ]}
                >
                  {item.label}
                </ThemedText>
              </Pressable>
            )}
          />
          <Pressable
            style={[
              styles.filterButton,
              { 
                backgroundColor: activeFilterCount > 0 ? colors.tint : colors.elevated,
                borderColor: activeFilterCount > 0 ? colors.tint : colors.border,
              }
            ]}
            onPress={() => setShowFilters(true)}
          >
            <IconSymbol 
              name="slider.horizontal.3" 
              size={18} 
              color={activeFilterCount > 0 ? "#FFFFFF" : colors.text} 
            />
            {activeFilterCount > 0 && (
              <View style={[styles.filterBadge, { backgroundColor: "#FFFFFF" }]}>
                <ThemedText style={[styles.filterBadgeText, { color: colors.tint }]}>
                  {activeFilterCount}
                </ThemedText>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <FilterSheet
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        filters={advancedFilters}
        onApply={setAdvancedFilters}
        countries={countries}
        regions={regions}
      />

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : wines && wines.length > 0 ? (
        <FlatList
          data={wines}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderWineCard}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + Spacing.lg }
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.tint}
            />
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <IconSymbol name="wineglass" size={64} color={colors.textDisabled} />
          <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
            Nenhum vinho encontrado
          </ThemedText>
          <ThemedText style={[styles.emptySubtext, { color: colors.textDisabled }]}>
            {bestBuyOnly 
              ? "Tente desativar o filtro de Melhores Compras" 
              : "Os vinhos aparecerão aqui após serem cadastrados"}
          </ThemedText>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    marginBottom: Spacing.xs,
  },
  ctaText: {
    fontSize: 16,
    marginBottom: Spacing.xs,
    lineHeight: 22,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  occasionChips: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  occasionChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  occasionChipText: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  bestBuyToggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginBottom: Spacing.md,
    gap: Spacing.xs,
  },
  bestBuyToggleText: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  filterChips: {
    flex: 1,
    gap: Spacing.sm,
  },
  filterButton: {
    width: 44,
    height: 36,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 14,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bestBuyBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    zIndex: 1,
  },
  bestBuyText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 14,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 3 / 4,
    backgroundColor: "#F5F5F5",
  },
  wineImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  cardContent: {
    padding: Spacing.md,
    alignItems: "center",
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  scoreBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  scoreNumber: {
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 20,
  },
  scoreLabel: {
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 14,
  },
  wineName: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  wineProducer: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: Spacing.sm,
    lineHeight: 16,
  },
  costBenefitRow: {
    flexDirection: "row",
    gap: 2,
    marginBottom: Spacing.xs,
  },
  price: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
    marginBottom: Spacing.sm,
  },
  buyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
    width: "100%",
    marginTop: Spacing.xs,
  },
  buyButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
    lineHeight: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: Spacing.lg,
    lineHeight: 24,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
    marginTop: Spacing.sm,
    lineHeight: 20,
  },
});
