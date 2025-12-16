import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors, BorderRadius, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { trpc } from "@/lib/trpc";

const { width } = Dimensions.get("window");

const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  facil: { label: "Fácil", color: "#34C759" },
  medio: { label: "Médio", color: "#FF9500" },
  dificil: { label: "Difícil", color: "#FF3B30" },
};

const CATEGORY_FILTERS = [
  { key: "all", label: "Todas" },
  { key: "carnes", label: "Carnes" },
  { key: "aves", label: "Aves" },
  { key: "peixes", label: "Peixes" },
  { key: "massas", label: "Massas" },
  { key: "vegetariano", label: "Vegetariano" },
];

type Recipe = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  prepTime: number;
  cookTime: number;
  difficulty: string;
  category: string;
  servings: number;
};

export default function RecipesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: recipes, isLoading, refetch, isRefetching } = trpc.recipes.list.useQuery(
    selectedCategory === "all" ? {} : { category: selectedCategory }
  );

  const handleRecipePress = useCallback((id: number) => {
    router.push(`/recipe/${id}` as any);
  }, [router]);

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  const renderRecipeCard = useCallback(({ item }: { item: Recipe }) => {
    const totalTime = item.prepTime + item.cookTime;
    const difficultyInfo = DIFFICULTY_LABELS[item.difficulty] || DIFFICULTY_LABELS.medio;

    return (
      <Pressable
        style={[styles.recipeCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => handleRecipePress(item.id)}
      >
        <View style={styles.imageContainer}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.recipeImage}
              contentFit="cover"
            />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.elevated }]}>
              <IconSymbol name="fork.knife" size={40} color={colors.textDisabled} />
            </View>
          )}
          <View style={[styles.difficultyBadge, { backgroundColor: difficultyInfo.color }]}>
            <ThemedText style={styles.difficultyText}>{difficultyInfo.label}</ThemedText>
          </View>
          <View style={[styles.successBadge, { backgroundColor: colors.success }]}>
            <IconSymbol name="checkmark.circle.fill" size={14} color="#FFFFFF" />
            <ThemedText style={styles.successText}>Funcionou</ThemedText>
          </View>
        </View>

        <View style={styles.cardContent}>
          <ThemedText style={styles.recipeName} numberOfLines={2}>
            {item.name}
          </ThemedText>
          
          {item.description && (
            <ThemedText style={[styles.recipeDescription, { color: colors.textSecondary }]} numberOfLines={2}>
              {item.description}
            </ThemedText>
          )}

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <IconSymbol name="timer" size={14} color={colors.textSecondary} />
              <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
                {formatTime(totalTime)}
              </ThemedText>
            </View>
            <View style={styles.metaItem}>
              <IconSymbol name="person.2.fill" size={14} color={colors.textSecondary} />
              <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
                {item.servings} porções
              </ThemedText>
            </View>
          </View>
        </View>
      </Pressable>
    );
  }, [colors, handleRecipePress]);

  const renderEmptyState = () => (
    <View style={[styles.emptyState, { backgroundColor: colors.elevated }]}>
      <IconSymbol name="book.fill" size={48} color={colors.textDisabled} />
      <ThemedText style={[styles.emptyTitle, { color: colors.text }]}>
        Nenhum jantar encontrado
      </ThemedText>
      <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
        Os jantares testados aparecerão aqui após serem cadastrados
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, Spacing.lg) }]}>
        <ThemedText type="title" style={styles.headerTitle}>Jantares que deram certo</ThemedText>
        <ThemedText style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Receitas testadas com vinhos que funcionam
        </ThemedText>
      </View>

      {/* Category Filter */}
      <FlatList
        horizontal
        data={CATEGORY_FILTERS}
        keyExtractor={(item) => item.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterChips}
        renderItem={({ item }) => (
          <Pressable
            style={[
              styles.filterChip,
              {
                backgroundColor: selectedCategory === item.key ? colors.tint : colors.elevated,
                borderColor: selectedCategory === item.key ? colors.tint : colors.border,
              }
            ]}
            onPress={() => setSelectedCategory(item.key)}
          >
            <ThemedText
              style={[
                styles.filterChipText,
                { color: selectedCategory === item.key ? "#FFFFFF" : colors.text }
              ]}
            >
              {item.label}
            </ThemedText>
          </Pressable>
        )}
      />

      {/* Recipes List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={recipes || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderRecipeCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          refreshing={isRefetching}
          onRefresh={refetch}
        />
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
    fontSize: 28,
    lineHeight: 34,
  },
  headerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: Spacing.xs,
  },
  filterChips: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
    gap: Spacing.md,
  },
  recipeCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    height: 180,
    position: "relative",
  },
  recipeImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  difficultyBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 16,
  },
  successBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  successText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 16,
  },
  cardContent: {
    padding: Spacing.md,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: "600",
    lineHeight: 24,
    marginBottom: Spacing.xs,
  },
  recipeDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  metaRow: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    lineHeight: 18,
  },
  emptyState: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    lineHeight: 24,
    marginTop: Spacing.md,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: Spacing.xs,
  },
});
