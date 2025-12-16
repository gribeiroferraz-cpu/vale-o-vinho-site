import { Image } from "expo-image";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useCallback } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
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

export default function WineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: wine, isLoading } = trpc.wines.get.useQuery(
    { id: parseInt(id || "0", 10) },
    { enabled: !!id }
  );

  const handleOpenLink = useCallback((url: string) => {
    Linking.openURL(url);
  }, []);

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <Stack.Screen options={{ title: "Carregando..." }} />
        <ActivityIndicator size="large" color={colors.tint} />
      </ThemedView>
    );
  }

  if (!wine) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <Stack.Screen options={{ title: "Vinho não encontrado" }} />
        <IconSymbol name="wineglass" size={64} color={colors.textDisabled} />
        <ThemedText style={[styles.errorText, { color: colors.textSecondary }]}>
          Vinho não encontrado
        </ThemedText>
        <Pressable
          style={[styles.backButton, { backgroundColor: colors.tint }]}
          onPress={() => router.back()}
        >
          <ThemedText style={styles.backButtonText}>Voltar</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const { label: scoreLabel, colorKey } = getScoreClassification(wine.finalScore);
  const scoreColor = colors[colorKey];

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: wine.name,
          headerBackTitle: "Voltar",
        }} 
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.xl }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          {wine.isBestBuy && (
            <View style={[styles.bestBuyBadge, { backgroundColor: colors.gold }]}>
              <IconSymbol name="star.fill" size={14} color="#FFFFFF" />
              <ThemedText style={styles.bestBuyText}>Melhor Compra</ThemedText>
            </View>
          )}
          
          {wine.imageUrl ? (
            <Image
              source={{ uri: wine.imageUrl }}
              style={styles.heroImage}
              contentFit="contain"
            />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.elevated }]}>
              <IconSymbol name="wineglass.fill" size={80} color={colors.textDisabled} />
            </View>
          )}
        </View>

        {/* Score Section */}
        <View style={styles.scoreSection}>
          <View style={[styles.scoreBadgeLarge, { borderColor: scoreColor }]}>
            <ThemedText style={[styles.scoreNumberLarge, { color: scoreColor }]}>
              {wine.finalScore}
            </ThemedText>
          </View>
          <ThemedText style={[styles.scoreLabelLarge, { color: scoreColor }]}>
            {scoreLabel}
          </ThemedText>
          
          {/* Cost Benefit */}
          <View style={styles.costBenefitSection}>
            <ThemedText style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              Custo-Benefício
            </ThemedText>
            <View style={styles.costBenefitRow}>
              {[1, 2, 3, 4, 5].map((i) => (
                <IconSymbol
                  key={i}
                  name={i <= wine.costBenefit ? "star.fill" : "star"}
                  size={24}
                  color={i <= wine.costBenefit ? colors.gold : colors.textDisabled}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Wine Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <ThemedText type="subtitle" style={styles.wineName}>{wine.name}</ThemedText>
          <ThemedText style={[styles.wineProducer, { color: colors.textSecondary }]}>
            {wine.producer} {wine.vintage && `• ${wine.vintage}`}
          </ThemedText>
          
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>País</ThemedText>
              <ThemedText style={styles.infoValue}>{wine.country}</ThemedText>
            </View>
            {wine.region && (
              <View style={styles.infoItem}>
                <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>Região</ThemedText>
                <ThemedText style={styles.infoValue}>{wine.region}</ThemedText>
              </View>
            )}
          </View>
          
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>Estilo</ThemedText>
              <ThemedText style={styles.infoValue}>{WineStyleLabels[wine.style] || wine.style}</ThemedText>
            </View>
            {wine.grapes && (
              <View style={styles.infoItem}>
                <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>Uvas</ThemedText>
                <ThemedText style={styles.infoValue}>{wine.grapes}</ThemedText>
              </View>
            )}
          </View>

          {wine.referencePrice && (
            <View style={styles.priceRow}>
              <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>
                Preço de Referência
              </ThemedText>
              <ThemedText style={[styles.priceValue, { color: colors.tint }]}>
                R$ {parseFloat(wine.referencePrice).toFixed(2)}
              </ThemedText>
            </View>
          )}
        </View>

        {/* Why It's Worth It */}
        {wine.shortComment && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <View style={styles.cardHeader}>
              <IconSymbol name="checkmark.circle.fill" size={20} color={colors.success} />
              <ThemedText type="subtitle" style={styles.cardTitle}>Por que vale a pena</ThemedText>
            </View>
            <ThemedText style={styles.commentText}>{wine.shortComment}</ThemedText>
          </View>
        )}

        {/* Occasions */}
        {wine.occasions && wine.occasions.length > 0 && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <View style={styles.cardHeader}>
              <IconSymbol name="calendar" size={20} color={colors.tint} />
              <ThemedText type="subtitle" style={styles.cardTitle}>Ocasiões Ideais</ThemedText>
            </View>
            <View style={styles.pairingsContainer}>
              {wine.occasions.map((occasion, index) => (
                <View key={index} style={[styles.pairingChip, { backgroundColor: colors.elevated }]}>
                  <ThemedText style={styles.pairingText}>{occasion}</ThemedText>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Pairings */}
        {wine.pairings && wine.pairings.length > 0 && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <View style={styles.cardHeader}>
              <IconSymbol name="fork.knife" size={20} color={colors.tint} />
              <ThemedText type="subtitle" style={styles.cardTitle}>Harmonizações</ThemedText>
            </View>
            <View style={styles.pairingsContainer}>
              {wine.pairings.map((pairing, index) => (
                <View key={index} style={[styles.pairingChip, { backgroundColor: colors.elevated }]}>
                  <ThemedText style={styles.pairingText}>{pairing}</ThemedText>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* When to Drink */}
        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <View style={styles.cardHeader}>
            <IconSymbol name="clock.fill" size={20} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.cardTitle}>Quando beber</ThemedText>
          </View>
          <View style={styles.drinkTimingRow}>
            {wine.drinkNow && (
              <View style={[styles.timingBadge, { backgroundColor: colors.success + "20" }]}>
                <IconSymbol name="checkmark" size={16} color={colors.success} />
                <ThemedText style={[styles.timingText, { color: colors.success }]}>
                  Pronto para beber
                </ThemedText>
              </View>
            )}
            {wine.canAge && (
              <View style={[styles.timingBadge, { backgroundColor: colors.tint + "20" }]}>
                <IconSymbol name="calendar" size={16} color={colors.tint} />
                <ThemedText style={[styles.timingText, { color: colors.tint }]}>
                  Pode guardar
                </ThemedText>
              </View>
            )}
          </View>
        </View>

        {/* Purchase Links */}
        {wine.purchaseLinks && wine.purchaseLinks.length > 0 && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <View style={styles.cardHeader}>
              <IconSymbol name="cart.fill" size={20} color={colors.tint} />
              <ThemedText type="subtitle" style={styles.cardTitle}>Onde Comprar</ThemedText>
            </View>
            {wine.purchaseLinks.map((link) => (
              <Pressable
                key={link.id}
                style={[styles.purchaseLink, { borderColor: colors.border }]}
                onPress={() => handleOpenLink(link.url)}
              >
                <View style={styles.purchaseLinkContent}>
                  <ThemedText style={styles.storeName}>{link.storeName}</ThemedText>
                  {link.price && (
                    <ThemedText style={[styles.storePrice, { color: colors.tint }]}>
                      R$ {parseFloat(link.price).toFixed(2)}
                    </ThemedText>
                  )}
                  {link.observation && (
                    <ThemedText style={[styles.storeObservation, { color: colors.textSecondary }]}>
                      {link.observation}
                    </ThemedText>
                  )}
                </View>
                <IconSymbol name="arrow.up.right" size={20} color={colors.tint} />
              </Pressable>
            ))}
          </View>
        )}

        {/* Long Comment */}
        {wine.longComment && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <View style={styles.cardHeader}>
              <IconSymbol name="info.circle.fill" size={20} color={colors.tint} />
              <ThemedText type="subtitle" style={styles.cardTitle}>Notas de Degustação</ThemedText>
            </View>
            <ThemedText style={styles.commentText}>{wine.longComment}</ThemedText>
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
    gap: Spacing.lg,
  },
  errorText: {
    fontSize: 16,
    lineHeight: 24,
  },
  backButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  heroContainer: {
    width: "100%",
    aspectRatio: 1,
    marginBottom: Spacing.lg,
    position: "relative",
  },
  bestBuyBadge: {
    position: "absolute",
    top: Spacing.md,
    left: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
    zIndex: 1,
  },
  bestBuyText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 16,
  },
  heroImage: {
    width: "100%",
    height: "100%",
    borderRadius: BorderRadius.lg,
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  scoreSection: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  scoreBadgeLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  scoreNumberLarge: {
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 34,
  },
  scoreLabelLarge: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: Spacing.md,
    lineHeight: 24,
  },
  costBenefitSection: {
    alignItems: "center",
  },
  sectionLabel: {
    fontSize: 12,
    marginBottom: Spacing.xs,
    lineHeight: 16,
  },
  costBenefitRow: {
    flexDirection: "row",
    gap: Spacing.xs,
  },
  infoCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  wineName: {
    marginBottom: Spacing.xs,
  },
  wineProducer: {
    fontSize: 14,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 2,
    lineHeight: 16,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
  },
  priceValue: {
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 22,
  },
  pairingsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  pairingChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  pairingText: {
    fontSize: 14,
    lineHeight: 20,
  },
  drinkTimingRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  timingBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  timingText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  purchaseLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  purchaseLinkContent: {
    flex: 1,
  },
  storeName: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  storePrice: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 2,
    lineHeight: 22,
  },
  storeObservation: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
});
