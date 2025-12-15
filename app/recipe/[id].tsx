import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback } from "react";
import {
  ActivityIndicator,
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

const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  facil: { label: "Fácil", color: "#34C759" },
  medio: { label: "Médio", color: "#FF9500" },
  dificil: { label: "Difícil", color: "#FF3B30" },
};

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: recipe, isLoading } = trpc.recipes.get.useQuery(
    { id: parseInt(id || "0") },
    { enabled: !!id }
  );

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  const handleWinePress = useCallback((wineId: number) => {
    router.push(`/wine/${wineId}` as any);
  }, [router]);

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.tint} />
      </ThemedView>
    );
  }

  if (!recipe) {
    return (
      <ThemedView style={styles.errorContainer}>
        <IconSymbol name="exclamationmark.triangle.fill" size={48} color={colors.error} />
        <ThemedText style={styles.errorText}>Receita não encontrada</ThemedText>
        <Pressable style={[styles.backButton, { backgroundColor: colors.tint }]} onPress={() => router.back()}>
          <ThemedText style={styles.backButtonText}>Voltar</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const totalTime = recipe.prepTime + recipe.cookTime;
  const difficultyInfo = DIFFICULTY_LABELS[recipe.difficulty] || DIFFICULTY_LABELS.medio;

  return (
    <ThemedView style={styles.container}>
      {/* Header Image */}
      <View style={styles.imageContainer}>
        {recipe.imageUrl ? (
          <Image
            source={{ uri: recipe.imageUrl }}
            style={styles.heroImage}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.heroPlaceholder, { backgroundColor: colors.elevated }]}>
            <IconSymbol name="fork.knife" size={64} color={colors.textDisabled} />
          </View>
        )}
        
        {/* Back Button */}
        <Pressable
          style={[styles.headerBackButton, { backgroundColor: colors.card + "E6" }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        {/* Title and Meta */}
        <View style={styles.titleSection}>
          <ThemedText type="title" style={styles.recipeName}>
            {recipe.name}
          </ThemedText>
          
          {recipe.description && (
            <ThemedText style={[styles.description, { color: colors.textSecondary }]}>
              {recipe.description}
            </ThemedText>
          )}

          {/* Meta Info */}
          <View style={styles.metaContainer}>
            <View style={[styles.metaCard, { backgroundColor: colors.elevated }]}>
              <IconSymbol name="timer" size={20} color={colors.tint} />
              <ThemedText style={[styles.metaValue, { color: colors.text }]}>
                {formatTime(totalTime)}
              </ThemedText>
              <ThemedText style={[styles.metaLabel, { color: colors.textSecondary }]}>
                Tempo Total
              </ThemedText>
            </View>
            
            <View style={[styles.metaCard, { backgroundColor: colors.elevated }]}>
              <View style={[styles.difficultyDot, { backgroundColor: difficultyInfo.color }]} />
              <ThemedText style={[styles.metaValue, { color: colors.text }]}>
                {difficultyInfo.label}
              </ThemedText>
              <ThemedText style={[styles.metaLabel, { color: colors.textSecondary }]}>
                Dificuldade
              </ThemedText>
            </View>
            
            <View style={[styles.metaCard, { backgroundColor: colors.elevated }]}>
              <IconSymbol name="person.2.fill" size={20} color={colors.tint} />
              <ThemedText style={[styles.metaValue, { color: colors.text }]}>
                {recipe.servings}
              </ThemedText>
              <ThemedText style={[styles.metaLabel, { color: colors.textSecondary }]}>
                Porções
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Ingredients */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Ingredientes
          </ThemedText>
          <View style={[styles.ingredientsList, { backgroundColor: colors.elevated }]}>
            {recipe.ingredients?.map((ingredient: string, index: number) => (
              <View key={index} style={styles.ingredientItem}>
                <View style={[styles.bulletPoint, { backgroundColor: colors.tint }]} />
                <ThemedText style={styles.ingredientText}>{ingredient}</ThemedText>
              </View>
            ))}
          </View>
        </View>

        {/* Steps */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Modo de Preparo
          </ThemedText>
          {recipe.steps?.map((step: string, index: number) => (
            <View key={index} style={styles.stepItem}>
              <View style={[styles.stepNumber, { backgroundColor: colors.tint }]}>
                <ThemedText style={styles.stepNumberText}>{index + 1}</ThemedText>
              </View>
              <ThemedText style={styles.stepText}>{step}</ThemedText>
            </View>
          ))}
        </View>

        {/* Tips */}
        {recipe.tips && (
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Dicas
            </ThemedText>
            <View style={[styles.tipsCard, { backgroundColor: colors.gold + "20", borderColor: colors.gold }]}>
              <IconSymbol name="info.circle.fill" size={20} color={colors.gold} />
              <ThemedText style={styles.tipsText}>{recipe.tips}</ThemedText>
            </View>
          </View>
        )}

        {/* Recommended Wines */}
        {recipe.recommendedWines && recipe.recommendedWines.length > 0 && (
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Vinhos que funcionam
            </ThemedText>
            
            {/* Pairing Comment */}
            {recipe.pairingComment && (
              <View style={[styles.pairingCommentCard, { backgroundColor: colors.tint + "15", borderColor: colors.tint }]}>
                <IconSymbol name="info.circle.fill" size={18} color={colors.tint} />
                <ThemedText style={[styles.pairingCommentText, { color: colors.text }]}>
                  {recipe.pairingComment}
                </ThemedText>
              </View>
            )}
            
            {recipe.recommendedWines.map((wine: any) => {
              const { label: scoreLabel, colorKey } = getScoreClassification(wine.finalScore);
              const scoreColor = colors[colorKey];
              
              return (
                <Pressable
                  key={wine.id}
                  style={[styles.wineCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => handleWinePress(wine.id)}
                >
                  <View style={styles.wineImageContainer}>
                    {wine.imageUrl ? (
                      <Image
                        source={{ uri: wine.imageUrl }}
                        style={styles.wineImage}
                        contentFit="contain"
                      />
                    ) : (
                      <View style={[styles.winePlaceholder, { backgroundColor: colors.elevated }]}>
                        <IconSymbol name="wineglass.fill" size={24} color={colors.textDisabled} />
                      </View>
                    )}
                  </View>
                  
                  <View style={styles.wineInfo}>
                    <View style={styles.wineHeader}>
                      <View style={[styles.scoreBadge, { borderColor: scoreColor }]}>
                        <ThemedText style={[styles.scoreText, { color: scoreColor }]}>
                          {wine.finalScore}
                        </ThemedText>
                      </View>
                      {wine.isBestBuy && (
                        <View style={[styles.bestBuyTag, { backgroundColor: colors.gold }]}>
                          <ThemedText style={styles.bestBuyText}>Vale!</ThemedText>
                        </View>
                      )}
                    </View>
                    <ThemedText style={styles.wineName} numberOfLines={2}>
                      {wine.name}
                    </ThemedText>
                    <ThemedText style={[styles.wineProducer, { color: colors.textSecondary }]} numberOfLines={1}>
                      {wine.producer}
                    </ThemedText>
                    {wine.pairingNote && (
                      <ThemedText style={[styles.pairingNote, { color: colors.tint }]} numberOfLines={2}>
                        {wine.pairingNote}
                      </ThemedText>
                    )}
                  </View>
                  
                  <IconSymbol name="chevron.right" size={20} color={colors.textDisabled} />
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  errorText: {
    fontSize: 18,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  backButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  imageContainer: {
    width: "100%",
    height: 280,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  headerBackButton: {
    position: "absolute",
    top: 48,
    left: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    marginTop: -20,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
  },
  titleSection: {
    padding: Spacing.lg,
  },
  recipeName: {
    fontSize: 26,
    lineHeight: 32,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: Spacing.sm,
  },
  metaContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  metaCard: {
    flex: 1,
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  metaValue: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
    marginTop: Spacing.xs,
  },
  metaLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  difficultyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 20,
    lineHeight: 26,
    marginBottom: Spacing.md,
  },
  ingredientsList: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  ingredientItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: Spacing.sm,
  },
  ingredientText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  stepItem: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  stepNumberText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  tipsCard: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  tipsText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  wineIntro: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  wineCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  wineImageContainer: {
    width: 60,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
  },
  wineImage: {
    width: 50,
    height: 70,
  },
  winePlaceholder: {
    width: 50,
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.sm,
  },
  wineInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  wineHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: 4,
  },
  scoreBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  scoreText: {
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 16,
  },
  bestBuyTag: {
    paddingHorizontal: Spacing.xs,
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
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 18,
  },
  wineProducer: {
    fontSize: 12,
    lineHeight: 16,
  },
  pairingNote: {
    fontSize: 12,
    lineHeight: 16,
    fontStyle: "italic",
    marginTop: 4,
  },
  pairingCommentCard: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  pairingCommentText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontStyle: "italic",
  },
});
