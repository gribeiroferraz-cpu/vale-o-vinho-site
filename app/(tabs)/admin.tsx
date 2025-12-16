import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function AdminScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === "admin";

  const { data: wines, isLoading, refetch, isRefetching } = trpc.wines.list.useQuery();
  const { data: recipes, refetch: refetchRecipes } = trpc.recipes.list.useQuery({});
  const deleteMutation = trpc.wines.delete.useMutation({
    onSuccess: () => {
      refetch();
    },
  });
  const deleteRecipeMutation = trpc.recipes.delete.useMutation({
    onSuccess: () => {
      refetchRecipes();
    },
  });

  const handleAddWine = useCallback(() => {
    router.push("/admin/wine-form" as any);
  }, [router]);

  const handleAddRecipe = useCallback(() => {
    router.push("/admin/recipe-form" as any);
  }, [router]);

  const handleEditRecipe = useCallback((recipeId: number) => {
    router.push({ pathname: "/admin/recipe-form", params: { id: recipeId.toString() } } as any);
  }, [router]);

  const handleDeleteRecipe = useCallback((recipeId: number, recipeName: string) => {
    Alert.alert(
      "Excluir Receita",
      `Tem certeza que deseja excluir "${recipeName}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRecipeMutation.mutateAsync({ id: recipeId });
            } catch (error) {
              Alert.alert("Erro", "Não foi possível excluir a receita.");
            }
          },
        },
      ]
    );
  }, [deleteRecipeMutation]);

  const handleEditWine = useCallback((wineId: number) => {
    router.push({ pathname: "/admin/wine-form", params: { id: wineId.toString() } } as any);
  }, [router]);

  const handleDeleteWine = useCallback((wineId: number, wineName: string) => {
    Alert.alert(
      "Excluir Vinho",
      `Tem certeza que deseja excluir "${wineName}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync({ id: wineId });
            } catch (error) {
              Alert.alert("Erro", "Não foi possível excluir o vinho.");
            }
          },
        },
      ]
    );
  }, [deleteMutation]);

  if (!isAdmin) {
    return (
      <ThemedView style={styles.container}>
        <View style={[styles.accessDenied, { paddingTop: Math.max(insets.top, Spacing.lg) }]}>
          <IconSymbol name="exclamationmark.triangle.fill" size={64} color={colors.warning} />
          <ThemedText type="subtitle" style={styles.accessDeniedTitle}>
            Acesso Restrito
          </ThemedText>
          <ThemedText style={[styles.accessDeniedText, { color: colors.textSecondary }]}>
            Esta área é exclusiva para curadores. Faça login com uma conta de administrador.
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  const renderWineItem = useCallback(({ item }: { item: NonNullable<typeof wines>[0] }) => {
    const { label: scoreLabel, colorKey } = getScoreClassification(item.finalScore);
    const scoreColor = colors[colorKey];

    return (
      <View style={[styles.wineItem, { backgroundColor: "#FFFFFF", borderColor: colors.border }]}>
        <View style={styles.wineImageContainer}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.wineImage}
              contentFit="contain"
            />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.elevated }]}>
              <IconSymbol name="wineglass.fill" size={24} color={colors.textDisabled} />
            </View>
          )}
        </View>

        <View style={styles.wineInfo}>
          <ThemedText style={styles.wineName} numberOfLines={2}>
            {item.name}
          </ThemedText>
          <ThemedText style={[styles.wineProducer, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.producer} • {WineStyleLabels[item.style] || item.style}
          </ThemedText>
          <View style={styles.wineMetaRow}>
            <View style={[styles.scoreBadgeSmall, { borderColor: scoreColor }]}>
              <ThemedText style={[styles.scoreText, { color: scoreColor }]}>
                {item.finalScore}
              </ThemedText>
            </View>
            {item.isBestBuy && (
              <View style={[styles.bestBuyBadge, { backgroundColor: colors.gold }]}>
                <ThemedText style={styles.bestBuyText}>Melhor Compra</ThemedText>
              </View>
            )}
          </View>
        </View>

        <View style={styles.actionButtons}>
          <Pressable
            style={[styles.actionButton, { backgroundColor: colors.tint + "20" }]}
            onPress={() => handleEditWine(item.id)}
          >
            <IconSymbol name="pencil" size={18} color={colors.tint} />
          </Pressable>
          <Pressable
            style={[styles.actionButton, { backgroundColor: colors.error + "20" }]}
            onPress={() => handleDeleteWine(item.id, item.name)}
          >
            <IconSymbol name="trash.fill" size={18} color={colors.error} />
          </Pressable>
        </View>
      </View>
    );
  }, [colors, handleEditWine, handleDeleteWine]);

  const renderRecipeItem = useCallback(({ item }: { item: NonNullable<typeof recipes>[0] }) => {
    return (
      <View style={[styles.wineItem, { backgroundColor: "#FFFFFF", borderColor: colors.border }]}>
        <View style={styles.wineImageContainer}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.wineImage}
              contentFit="cover"
            />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.elevated }]}>
              <IconSymbol name="fork.knife" size={24} color={colors.textDisabled} />
            </View>
          )}
        </View>

        <View style={styles.wineInfo}>
          <ThemedText style={styles.wineName} numberOfLines={2}>
            {item.name}
          </ThemedText>
          <ThemedText style={[styles.wineProducer, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.category} • {item.difficulty}
          </ThemedText>
          <ThemedText style={[styles.wineProducer, { color: colors.textDisabled }]} numberOfLines={1}>
            {item.prepTime + item.cookTime} min • {item.servings} porções
          </ThemedText>
        </View>

        <View style={styles.actionButtons}>
          <Pressable
            style={[styles.actionButton, { backgroundColor: colors.tint + "20" }]}
            onPress={() => handleEditRecipe(item.id)}
          >
            <IconSymbol name="pencil" size={18} color={colors.tint} />
          </Pressable>
          <Pressable
            style={[styles.actionButton, { backgroundColor: colors.error + "20" }]}
            onPress={() => handleDeleteRecipe(item.id, item.name)}
          >
            <IconSymbol name="trash.fill" size={18} color={colors.error} />
          </Pressable>
        </View>
      </View>
    );
  }, [colors, handleEditRecipe, handleDeleteRecipe]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, Spacing.lg) }]}>
        <ThemedText type="title" style={styles.headerTitle}>Admin</ThemedText>
        
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <ThemedText style={[styles.statNumber, { color: colors.tint }]}>
              {wines?.length || 0}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
              Vinhos
            </ThemedText>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <ThemedText style={[styles.statNumber, { color: colors.gold }]}>
              {wines?.filter(w => w.isBestBuy).length || 0}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
              Melhores Compras
            </ThemedText>
          </View>
        </View>

        <View style={styles.addButtonsRow}>
          <Pressable
            style={[styles.addButton, { backgroundColor: colors.tint, flex: 1 }]}
            onPress={handleAddWine}
          >
            <IconSymbol name="plus" size={20} color="#FFFFFF" />
            <ThemedText style={styles.addButtonText}>Vinho</ThemedText>
          </Pressable>
          <Pressable
            style={[styles.addButton, { backgroundColor: colors.success, flex: 1 }]}
            onPress={handleAddRecipe}
          >
            <IconSymbol name="plus" size={20} color="#FFFFFF" />
            <ThemedText style={styles.addButtonText}>Receita</ThemedText>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={[...wines || [], ...recipes || []]}
        keyExtractor={(item, index) => `item-${index}-${item.id}`}
        renderItem={({ item, index }) => {
          const winesCount = wines?.length || 0;
          const isFirstRecipe = index === winesCount && recipes && recipes.length > 0;
          
          return (
            <>
              {isFirstRecipe && (
                <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
                  Receitas ({recipes?.length || 0})
                </ThemedText>
              )}
              {index < winesCount
                ? renderWineItem({ item: item as NonNullable<typeof wines>[0] })
                : renderRecipeItem({ item: item as NonNullable<typeof recipes>[0] })}
            </>
          );
        }}
        ListHeaderComponent={
          wines && wines.length > 0 ? (
            <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
              Vinhos ({wines?.length || 0})
            </ThemedText>
          ) : null
        }
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.lg }
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
              refetchRecipes();
            }}
            tintColor={colors.tint}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconSymbol name="wineglass" size={64} color={colors.textDisabled} />
            <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
              Nenhum item cadastrado
            </ThemedText>
            <ThemedText style={[styles.emptySubtext, { color: colors.textDisabled }]}>
              Toque em "Vinho" ou "Receita" para começar
            </ThemedText>
          </View>
        }
      />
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
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
  },
  statLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  addButtonsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    lineHeight: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  wineItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
  },
  wineImageContainer: {
    width: 50,
    height: 70,
    marginRight: Spacing.md,
  },
  wineImage: {
    width: "100%",
    height: "100%",
    borderRadius: BorderRadius.sm,
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  wineInfo: {
    flex: 1,
  },
  wineName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  wineProducer: {
    fontSize: 12,
    marginBottom: Spacing.sm,
    lineHeight: 16,
  },
  wineMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  scoreBadgeSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  scoreText: {
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 14,
  },
  bestBuyBadge: {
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
  actionButtons: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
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
  accessDenied: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  accessDeniedTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  accessDeniedText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
});
