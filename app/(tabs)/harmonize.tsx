import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors, BorderRadius, Spacing, getScoreClassification } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { trpc } from "@/lib/trpc";

const { width } = Dimensions.get("window");

// Categorias de pratos para harmonização
const FOOD_CATEGORIES = [
  { id: "carnes", label: "Carnes Vermelhas", icon: "flame.fill" as const, keywords: ["carne", "bife", "picanha", "costela", "cordeiro"] },
  { id: "aves", label: "Aves", icon: "leaf.fill" as const, keywords: ["frango", "peru", "pato", "ave"] },
  { id: "peixes", label: "Peixes", icon: "fork.knife" as const, keywords: ["peixe", "salmão", "atum", "bacalhau", "robalo"] },
  { id: "frutos-mar", label: "Frutos do Mar", icon: "fork.knife" as const, keywords: ["camarão", "lagosta", "lula", "polvo", "marisco"] },
  { id: "massas", label: "Massas", icon: "fork.knife" as const, keywords: ["massa", "macarrão", "lasanha", "risoto", "nhoque"] },
  { id: "queijos", label: "Queijos", icon: "fork.knife" as const, keywords: ["queijo", "brie", "camembert", "parmesão", "gorgonzola"] },
  { id: "saladas", label: "Saladas", icon: "leaf.fill" as const, keywords: ["salada", "verde", "legumes"] },
  { id: "vegetariano", label: "Cogumelos / Vegetarianos", icon: "leaf.fill" as const, keywords: ["cogumelo", "vegetariano", "vegano", "legumes", "verduras"] },
  { id: "sobremesas", label: "Sobremesas", icon: "fork.knife" as const, keywords: ["sobremesa", "chocolate", "doce", "torta"] },
];

// Ocasiões
const OCCASIONS = [
  { id: "jantar-amigos", label: "Jantar entre Amigos", icon: "person.2.fill" as const },
  { id: "levar-jantar", label: "Levar para Jantar", icon: "cart.fill" as const },
  { id: "churrasco", label: "Churrasco", icon: "flame.fill" as const },
  { id: "romantico", label: "Jantar Romântico", icon: "heart.fill" as const },
  { id: "comemoracao", label: "Comemoração", icon: "star.fill" as const },
  { id: "casual", label: "Dia a Dia", icon: "house.fill" as const },
];

type Wine = {
  id: number;
  name: string;
  producer: string;
  imageUrl: string | null;
  finalScore: number;
  costBenefit: number;
  isBestBuy: boolean;
  pairings: string[] | null;
  occasions: string[] | null;
};

export default function HarmonizeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedOccasion, setSelectedOccasion] = useState<string | null>(null);
  const [searchMode, setSearchMode] = useState<"food" | "occasion">("food");

  // Buscar todos os vinhos
  const { data: allWines, isLoading } = trpc.wines.list.useQuery({});

  // Filtrar vinhos baseado na seleção
  const filteredWines = useCallback(() => {
    if (!allWines) return [];

    if (searchMode === "food" && selectedCategory) {
      const category = FOOD_CATEGORIES.find(c => c.id === selectedCategory);
      if (!category) return [];

      return allWines.filter(wine => {
        if (!wine.pairings) return false;
        return wine.pairings.some(pairing => 
          category.keywords.some(keyword => 
            pairing.toLowerCase().includes(keyword.toLowerCase())
          )
        );
      });
    }

    if (searchMode === "occasion" && selectedOccasion) {
      return allWines.filter(wine => {
        if (!wine.occasions) return false;
        return wine.occasions.some(occ => 
          occ.toLowerCase().includes(selectedOccasion.toLowerCase().replace("-", " "))
        );
      });
    }

    return [];
  }, [allWines, selectedCategory, selectedOccasion, searchMode])();

  const handleWinePress = useCallback((id: number) => {
    router.push(`/wine/${id}` as any);
  }, [router]);

  const renderWineCard = useCallback(({ item }: { item: Wine }) => {
    const { label: scoreLabel, colorKey } = getScoreClassification(item.finalScore);
    const scoreColor = colors[colorKey];

    return (
      <Pressable
        style={[styles.wineCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => handleWinePress(item.id)}
      >
        <View style={styles.wineImageContainer}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.wineImage}
              contentFit="contain"
            />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.elevated }]}>
              <IconSymbol name="wineglass.fill" size={32} color={colors.textDisabled} />
            </View>
          )}
        </View>

        <View style={styles.wineInfo}>
          <View style={styles.wineHeader}>
            <View style={[styles.scoreBadge, { borderColor: scoreColor }]}>
              <ThemedText style={[styles.scoreText, { color: scoreColor }]}>
                {item.finalScore}
              </ThemedText>
            </View>
            {item.isBestBuy && (
              <View style={[styles.bestBuyTag, { backgroundColor: colors.gold }]}>
                <ThemedText style={styles.bestBuyText}>Vale!</ThemedText>
              </View>
            )}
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
                size={12}
                color={i <= item.costBenefit ? colors.gold : colors.textDisabled}
              />
            ))}
          </View>
        </View>
      </Pressable>
    );
  }, [colors, handleWinePress]);

  const renderCategoryChip = useCallback((category: typeof FOOD_CATEGORIES[0]) => {
    const isSelected = selectedCategory === category.id;
    return (
      <Pressable
        key={category.id}
        style={[
          styles.categoryChip,
          {
            backgroundColor: isSelected ? colors.tint : colors.elevated,
            borderColor: isSelected ? colors.tint : colors.border,
          }
        ]}
        onPress={() => {
          setSelectedCategory(isSelected ? null : category.id);
          setSelectedOccasion(null);
        }}
      >
        <IconSymbol 
          name={category.icon} 
          size={20} 
          color={isSelected ? "#FFFFFF" : colors.text} 
        />
        <ThemedText style={[styles.categoryLabel, { color: isSelected ? "#FFFFFF" : colors.text }]}>
          {category.label}
        </ThemedText>
      </Pressable>
    );
  }, [selectedCategory, colors]);

  const renderOccasionChip = useCallback((occasion: typeof OCCASIONS[0]) => {
    const isSelected = selectedOccasion === occasion.id;
    return (
      <Pressable
        key={occasion.id}
        style={[
          styles.categoryChip,
          {
            backgroundColor: isSelected ? colors.tint : colors.elevated,
            borderColor: isSelected ? colors.tint : colors.border,
          }
        ]}
        onPress={() => {
          setSelectedOccasion(isSelected ? null : occasion.id);
          setSelectedCategory(null);
        }}
      >
        <IconSymbol 
          name={occasion.icon} 
          size={20} 
          color={isSelected ? "#FFFFFF" : colors.text} 
        />
        <ThemedText style={[styles.categoryLabel, { color: isSelected ? "#FFFFFF" : colors.text }]}>
          {occasion.label}
        </ThemedText>
      </Pressable>
    );
  }, [selectedOccasion, colors]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, Spacing.lg) }]}>
        <ThemedText type="title" style={styles.headerTitle}>Harmonização</ThemedText>
        <ThemedText style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Encontre o vinho ideal para cada ocasião
        </ThemedText>
      </View>

      {/* Mode Toggle */}
      <View style={[styles.modeToggle, { backgroundColor: colors.elevated }]}>
        <Pressable
          style={[
            styles.modeButton,
            searchMode === "food" && { backgroundColor: colors.tint }
          ]}
          onPress={() => {
            setSearchMode("food");
            setSelectedOccasion(null);
          }}
        >
          <IconSymbol 
            name="fork.knife" 
            size={18} 
            color={searchMode === "food" ? "#FFFFFF" : colors.text} 
          />
          <ThemedText style={[styles.modeText, { color: searchMode === "food" ? "#FFFFFF" : colors.text }]}>
            Por Prato
          </ThemedText>
        </Pressable>
        <Pressable
          style={[
            styles.modeButton,
            searchMode === "occasion" && { backgroundColor: colors.tint }
          ]}
          onPress={() => {
            setSearchMode("occasion");
            setSelectedCategory(null);
          }}
        >
          <IconSymbol 
            name="calendar" 
            size={18} 
            color={searchMode === "occasion" ? "#FFFFFF" : colors.text} 
          />
          <ThemedText style={[styles.modeText, { color: searchMode === "occasion" ? "#FFFFFF" : colors.text }]}>
            Por Ocasião
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Categories/Occasions Grid */}
        <View style={styles.categoriesContainer}>
          {searchMode === "food" ? (
            <View style={styles.categoriesGrid}>
              {FOOD_CATEGORIES.map(renderCategoryChip)}
            </View>
          ) : (
            <View style={styles.categoriesGrid}>
              {OCCASIONS.map(renderOccasionChip)}
            </View>
          )}
        </View>

        {/* Results */}
        {(selectedCategory || selectedOccasion) && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <ThemedText type="subtitle" style={styles.resultsTitle}>
                {filteredWines.length > 0 
                  ? `${filteredWines.length} vinho${filteredWines.length > 1 ? 's' : ''} encontrado${filteredWines.length > 1 ? 's' : ''}`
                  : "Nenhum vinho encontrado"
                }
              </ThemedText>
              {filteredWines.length > 0 && (
                <View style={[styles.sealBadge, { backgroundColor: colors.success + "20" }]}>
                  <IconSymbol name="checkmark.circle.fill" size={14} color={colors.success} />
                  <ThemedText style={[styles.sealText, { color: colors.success }]}>
                    Vale o Vinho!
                  </ThemedText>
                </View>
              )}
            </View>

            {isLoading ? (
              <ActivityIndicator size="large" color={colors.tint} style={styles.loader} />
            ) : filteredWines.length > 0 ? (
              <FlatList
                data={filteredWines}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderWineCard}
                scrollEnabled={false}
                contentContainerStyle={styles.winesList}
              />
            ) : (
              <View style={[styles.emptyState, { backgroundColor: colors.elevated }]}>
                <IconSymbol name="wineglass" size={48} color={colors.textDisabled} />
                <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
                  Ainda não temos vinhos cadastrados para esta categoria.
                </ThemedText>
                <ThemedText style={[styles.emptyHint, { color: colors.textDisabled }]}>
                  Cadastre vinhos com harmonizações no painel admin.
                </ThemedText>
              </View>
            )}
          </View>
        )}

        {/* Initial State */}
        {!selectedCategory && !selectedOccasion && (
          <View style={[styles.initialState, { backgroundColor: colors.elevated }]}>
            <IconSymbol name="fork.knife" size={48} color={colors.textDisabled} />
            <ThemedText style={[styles.initialText, { color: colors.textSecondary }]}>
              Selecione um tipo de prato ou ocasião para ver sugestões de vinhos
            </ThemedText>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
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
    fontSize: 28,
    lineHeight: 34,
  },
  headerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: Spacing.xs,
  },
  modeToggle: {
    flexDirection: "row",
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    padding: 4,
    marginBottom: Spacing.md,
  },
  modeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  modeText: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  content: {
    flex: 1,
  },
  categoriesContainer: {
    paddingHorizontal: Spacing.lg,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  resultsSection: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  resultsTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  sealBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  sealText: {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  loader: {
    marginTop: Spacing.xl,
  },
  winesList: {
    gap: Spacing.md,
  },
  wineCard: {
    flexDirection: "row",
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  wineImageContainer: {
    width: 100,
    height: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  wineImage: {
    width: 80,
    height: 100,
  },
  imagePlaceholder: {
    width: 80,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.sm,
  },
  wineInfo: {
    flex: 1,
    padding: Spacing.md,
  },
  wineHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  scoreBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  scoreText: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
  },
  bestBuyTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  bestBuyText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 14,
  },
  wineName: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
    marginBottom: 2,
  },
  wineProducer: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: Spacing.xs,
  },
  costBenefitRow: {
    flexDirection: "row",
    gap: 2,
  },
  emptyState: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.md,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: Spacing.md,
  },
  emptyHint: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
    marginTop: Spacing.xs,
  },
  initialState: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
  },
  initialText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: Spacing.md,
  },
});
