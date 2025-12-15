import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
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

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const { data: wines, isLoading } = trpc.wines.list.useQuery(
    { search: debouncedQuery },
    { enabled: debouncedQuery.length >= 2 }
  );

  const handleSearch = useCallback((text: string) => {
    setSearchQuery(text);
    // Simple debounce
    setTimeout(() => {
      setDebouncedQuery(text);
    }, 300);
  }, []);

  const handleWinePress = useCallback((wineId: number) => {
    router.push({ pathname: "/wine/[id]", params: { id: wineId.toString() } } as any);
  }, [router]);

  const renderWineItem = useCallback(({ item }: { item: NonNullable<typeof wines>[0] }) => {
    const { label: scoreLabel, colorKey } = getScoreClassification(item.finalScore);
    const scoreColor = colors[colorKey];

    return (
      <Pressable
        style={[styles.wineItem, { backgroundColor: colors.card, borderColor: colors.border }]}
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
              <IconSymbol name="wineglass.fill" size={24} color={colors.textDisabled} />
            </View>
          )}
        </View>

        <View style={styles.wineInfo}>
          <ThemedText style={styles.wineName} numberOfLines={2}>
            {item.name}
          </ThemedText>
          <ThemedText style={[styles.wineProducer, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.producer}
          </ThemedText>
          <View style={styles.wineMetaRow}>
            <View style={[styles.scoreBadgeSmall, { borderColor: scoreColor }]}>
              <ThemedText style={[styles.scoreText, { color: scoreColor }]}>
                {item.finalScore}
              </ThemedText>
            </View>
            <ThemedText style={[styles.scoreLabel, { color: scoreColor }]}>
              {scoreLabel}
            </ThemedText>
          </View>
        </View>

        <IconSymbol name="chevron.right" size={20} color={colors.textDisabled} />
      </Pressable>
    );
  }, [colors, handleWinePress]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, Spacing.lg) }]}>
        <ThemedText type="title" style={styles.headerTitle}>Buscar</ThemedText>
        
        <View style={[styles.searchContainer, { backgroundColor: colors.elevated }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Buscar vinhos..."
            placeholderTextColor={colors.textDisabled}
            value={searchQuery}
            onChangeText={handleSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => { setSearchQuery(""); setDebouncedQuery(""); }}>
              <IconSymbol name="xmark" size={18} color={colors.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      {debouncedQuery.length < 2 ? (
        <View style={styles.emptyContainer}>
          <IconSymbol name="magnifyingglass" size={64} color={colors.textDisabled} />
          <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
            Digite pelo menos 2 caracteres
          </ThemedText>
          <ThemedText style={[styles.emptySubtext, { color: colors.textDisabled }]}>
            Busque por nome do vinho ou produtor
          </ThemedText>
        </View>
      ) : isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : wines && wines.length > 0 ? (
        <FlatList
          data={wines}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderWineItem}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + Spacing.lg }
          ]}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <IconSymbol name="wineglass" size={64} color={colors.textDisabled} />
          <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
            Nenhum vinho encontrado
          </ThemedText>
          <ThemedText style={[styles.emptySubtext, { color: colors.textDisabled }]}>
            Tente buscar por outro termo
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
    marginBottom: Spacing.md,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.xs,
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
    width: 60,
    height: 80,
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
  scoreLabel: {
    fontSize: 12,
    fontWeight: "500",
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
