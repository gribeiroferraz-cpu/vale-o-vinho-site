import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors, BorderRadius, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function PurchaseLinksScreen() {
  const { wineId, wineName } = useLocalSearchParams<{ wineId: string; wineName?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === "admin";

  const [isAdding, setIsAdding] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState("");
  const [observation, setObservation] = useState("");

  const { data: links, isLoading, refetch } = trpc.purchaseLinks.list.useQuery(
    { wineId: parseInt(wineId || "0", 10) },
    { enabled: !!wineId }
  );

  const createMutation = trpc.purchaseLinks.create.useMutation();
  const deleteMutation = trpc.purchaseLinks.delete.useMutation();

  const handleAdd = async () => {
    if (!storeName.trim() || !url.trim()) {
      Alert.alert("Erro", "Nome da loja e URL são obrigatórios");
      return;
    }

    try {
      await createMutation.mutateAsync({
        wineId: parseInt(wineId!, 10),
        storeName: storeName.trim(),
        url: url.trim(),
        price: price.trim() || null,
        observation: observation.trim() || null,
      });

      setStoreName("");
      setUrl("");
      setPrice("");
      setObservation("");
      setIsAdding(false);
      refetch();
      Alert.alert("Sucesso", "Link adicionado com sucesso!");
    } catch (error) {
      console.error("Error creating link:", error);
      Alert.alert("Erro", "Falha ao adicionar link");
    }
  };

  const handleDelete = useCallback((linkId: number, linkStoreName: string) => {
    Alert.alert(
      "Confirmar Exclusão",
      `Deseja excluir o link de ${linkStoreName}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync({ id: linkId });
              refetch();
              Alert.alert("Sucesso", "Link excluído");
            } catch (error) {
              console.error("Error deleting link:", error);
              Alert.alert("Erro", "Falha ao excluir link");
            }
          },
        },
      ]
    );
  }, [deleteMutation, refetch]);

  const renderLink = useCallback(({ item }: { item: NonNullable<typeof links>[0] }) => {
    return (
      <View style={[styles.linkItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.linkInfo}>
          <ThemedText style={styles.linkStore} numberOfLines={1}>
            {item.storeName}
          </ThemedText>
          {item.price && (
            <ThemedText style={[styles.linkPrice, { color: colors.tint }]}>
              R$ {parseFloat(item.price).toFixed(2)}
            </ThemedText>
          )}
          <ThemedText style={[styles.linkUrl, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.url}
          </ThemedText>
          {item.observation && (
            <ThemedText style={[styles.linkObs, { color: colors.textDisabled }]} numberOfLines={2}>
              {item.observation}
            </ThemedText>
          )}
        </View>
        <Pressable
          onPress={() => handleDelete(item.id, item.storeName)}
          style={[styles.deleteButton, { backgroundColor: colors.elevated }]}
        >
          <IconSymbol name="trash.fill" size={18} color="#FF3B30" />
        </Pressable>
      </View>
    );
  }, [colors, handleDelete]);

  if (!isAdmin) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen options={{ title: "Acesso Negado" }} />
        <View style={styles.accessDenied}>
          <IconSymbol name="exclamationmark.triangle.fill" size={64} color={colors.warning} />
          <ThemedText type="subtitle">Acesso Restrito</ThemedText>
          <ThemedText style={{ color: colors.textSecondary }}>
            Apenas administradores podem gerenciar links
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: "Links de Compra",
          headerBackTitle: "Voltar",
        }} 
      />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + Spacing.lg }
          ]}
        >
          {wineName && (
            <ThemedText type="subtitle" style={styles.wineName}>
              {wineName}
            </ThemedText>
          )}

          {/* Add Link Form */}
          {!isAdding ? (
            <Pressable
              style={[styles.addButton, { backgroundColor: colors.tint }]}
              onPress={() => setIsAdding(true)}
            >
              <IconSymbol name="plus" size={20} color="#FFFFFF" />
              <ThemedText style={styles.addButtonText}>Adicionar Link</ThemedText>
            </Pressable>
          ) : (
            <View style={[styles.addForm, { backgroundColor: colors.card }]}>
              <ThemedText type="subtitle" style={styles.formTitle}>Novo Link</ThemedText>
              
              <View style={styles.inputGroup}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Nome da Loja *
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={storeName}
                  onChangeText={setStoreName}
                  placeholder="Ex: Evino, Wine.com.br"
                  placeholderTextColor={colors.textDisabled}
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  URL *
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={url}
                  onChangeText={setUrl}
                  placeholder="https://..."
                  placeholderTextColor={colors.textDisabled}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Preço (R$)
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={price}
                  onChangeText={setPrice}
                  placeholder="179.00"
                  placeholderTextColor={colors.textDisabled}
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Observações
                </ThemedText>
                <TextInput
                  style={[styles.textArea, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={observation}
                  onChangeText={setObservation}
                  placeholder="Ex: Frete grátis acima de R$ 200"
                  placeholderTextColor={colors.textDisabled}
                  multiline
                  numberOfLines={2}
                />
              </View>

              <View style={styles.formButtons}>
                <Pressable
                  style={[styles.cancelButton, { backgroundColor: colors.elevated }]}
                  onPress={() => {
                    setIsAdding(false);
                    setStoreName("");
                    setUrl("");
                    setPrice("");
                    setObservation("");
                  }}
                >
                  <ThemedText style={{ color: colors.text }}>Cancelar</ThemedText>
                </Pressable>
                <Pressable
                  style={[styles.saveButton, { backgroundColor: colors.tint }]}
                  onPress={handleAdd}
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <ThemedText style={styles.saveButtonText}>Salvar</ThemedText>
                  )}
                </Pressable>
              </View>
            </View>
          )}

          {/* Links List */}
          <View style={styles.linksSection}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Links Cadastrados ({links?.length || 0})
            </ThemedText>

            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.tint} />
              </View>
            ) : links && links.length > 0 ? (
              <FlatList
                data={links}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderLink}
                scrollEnabled={false}
              />
            ) : (
              <View style={styles.emptyContainer}>
                <IconSymbol name="cart" size={48} color={colors.textDisabled} />
                <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
                  Nenhum link cadastrado
                </ThemedText>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  accessDenied: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.lg,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  wineName: {
    marginBottom: Spacing.lg,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  addForm: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  formTitle: {
    marginBottom: Spacing.md,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  textInput: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 16,
    lineHeight: 22,
  },
  textArea: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 16,
    lineHeight: 22,
    minHeight: 60,
    textAlignVertical: "top",
  },
  formButtons: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  saveButton: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  linksSection: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  loadingContainer: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  linkItem: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
  },
  linkInfo: {
    flex: 1,
  },
  linkStore: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    lineHeight: 22,
  },
  linkPrice: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  linkUrl: {
    fontSize: 12,
    marginBottom: Spacing.xs,
    lineHeight: 16,
  },
  linkObs: {
    fontSize: 12,
    lineHeight: 16,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    padding: Spacing.xl,
    alignItems: "center",
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
