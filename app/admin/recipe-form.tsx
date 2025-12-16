import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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

type Difficulty = "facil" | "medio" | "dificil";

const DIFFICULTY_OPTIONS: { key: Difficulty; label: string }[] = [
  { key: "facil", label: "Fácil" },
  { key: "medio", label: "Médio" },
  { key: "dificil", label: "Difícil" },
];

const CATEGORY_OPTIONS = [
  { key: "carnes", label: "Carnes" },
  { key: "aves", label: "Aves" },
  { key: "peixes", label: "Peixes" },
  { key: "massas", label: "Massas" },
  { key: "vegetariano", label: "Vegetariano" },
  { key: "sobremesas", label: "Sobremesas" },
];

export default function RecipeFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === "admin";
  const isEditing = !!id;

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [cookTime, setCookTime] = useState("");
  const [servings, setServings] = useState("4");
  const [difficulty, setDifficulty] = useState<Difficulty>("medio");
  const [category, setCategory] = useState("carnes");
  const [ingredients, setIngredients] = useState("");
  const [steps, setSteps] = useState("");
  const [tips, setTips] = useState("");
  const [recommendedWineIds, setRecommendedWineIds] = useState("");
  const [mainIngredient, setMainIngredient] = useState("");
  const [pairingComment, setPairingComment] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Fetch existing recipe data if editing
  const { data: existingRecipe, isLoading } = trpc.recipes.get.useQuery(
    { id: parseInt(id || "0", 10) },
    { enabled: isEditing }
  );

  const createMutation = trpc.recipes.create.useMutation();
  const updateMutation = trpc.recipes.update.useMutation();
  const uploadImageMutation = trpc.upload.image.useMutation();

  // Function to pick and upload image
  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permissão necessária", "Precisamos de permissão para acessar suas fotos.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploadingImage(true);
        const asset = result.assets[0];

        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const reader = new FileReader();

        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(",")[1];

          try {
            const uploadResult = await uploadImageMutation.mutateAsync({
              base64,
              filename: asset.fileName || "recipe.jpg",
              contentType: "image/jpeg",
            });

            setImageUrl(uploadResult.url);
            Alert.alert("Sucesso", "Foto enviada com sucesso!");
          } catch (error) {
            console.error("Upload error:", error);
            Alert.alert("Erro", "Falha ao enviar foto. Tente novamente.");
          } finally {
            setIsUploadingImage(false);
          }
        };

        reader.readAsDataURL(blob);
      }
    } catch (error) {
      console.error("Image picker error:", error);
      Alert.alert("Erro", "Falha ao selecionar foto.");
      setIsUploadingImage(false);
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permissão necessária", "Precisamos de permissão para usar a câmera.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploadingImage(true);
        const asset = result.assets[0];

        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const reader = new FileReader();

        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(",")[1];

          try {
            const uploadResult = await uploadImageMutation.mutateAsync({
              base64,
              filename: "recipe_photo.jpg",
              contentType: "image/jpeg",
            });

            setImageUrl(uploadResult.url);
            Alert.alert("Sucesso", "Foto enviada com sucesso!");
          } catch (error) {
            console.error("Upload error:", error);
            Alert.alert("Erro", "Falha ao enviar foto. Tente novamente.");
          } finally {
            setIsUploadingImage(false);
          }
        };

        reader.readAsDataURL(blob);
      }
    } catch (error) {
      console.error("Camera error:", error);
      Alert.alert("Erro", "Falha ao tirar foto.");
      setIsUploadingImage(false);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      "Adicionar Foto",
      "Escolha uma opção",
      [
        { text: "Tirar Foto", onPress: takePhoto },
        { text: "Escolher da Galeria", onPress: pickImage },
        { text: "Cancelar", style: "cancel" },
      ],
      { cancelable: true }
    );
  };

  // Populate form when editing
  useEffect(() => {
    if (existingRecipe) {
      setName(existingRecipe.name);
      setDescription(existingRecipe.description || "");
      setImageUrl(existingRecipe.imageUrl || "");
      setPrepTime(existingRecipe.prepTime?.toString() || "");
      setCookTime(existingRecipe.cookTime?.toString() || "");
      setServings(existingRecipe.servings?.toString() || "4");
      setDifficulty(existingRecipe.difficulty as Difficulty);
      setCategory(existingRecipe.category);
      setIngredients(existingRecipe.ingredients?.join("\n") || "");
      setSteps(existingRecipe.steps?.join("\n\n") || "");
      setTips(existingRecipe.tips || "");
      setPairingComment(existingRecipe.pairingComment || "");
      setRecommendedWineIds(existingRecipe.recommendedWines?.map(w => w.id).join(", ") || "");
      setMainIngredient(existingRecipe.mainIngredient || "");
    }
  }, [existingRecipe]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Erro", "Preencha o nome da receita.");
      return;
    }

    setIsSaving(true);
    try {
      const recipeData = {
        name: name.trim(),
        description: description.trim() || null,
        imageUrl: imageUrl.trim() || null,
        prepTime: prepTime ? parseInt(prepTime, 10) : 0,
        cookTime: cookTime ? parseInt(cookTime, 10) : 0,
        servings: servings ? parseInt(servings, 10) : 4,
        difficulty,
        category,
        ingredients: ingredients.trim() ? ingredients.split("\n").map(i => i.trim()).filter(Boolean) : [],
        steps: steps.trim() ? steps.split("\n\n").map(s => s.trim()).filter(Boolean) : [],
        tips: tips.trim() || null,
        pairingComment: pairingComment.trim() || null,
        recommendedWineIds: recommendedWineIds.trim() 
          ? recommendedWineIds.split(",").map(id => parseInt(id.trim(), 10)).filter(n => !isNaN(n))
          : [],
        mainIngredient: mainIngredient.trim() || category,
      };

      if (isEditing) {
        await updateMutation.mutateAsync({ id: parseInt(id!, 10), data: recipeData });
      } else {
        await createMutation.mutateAsync(recipeData);
      }

      router.back();
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Não foi possível salvar a receita.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen options={{ title: "Acesso Negado" }} />
        <View style={styles.accessDenied}>
          <IconSymbol name="exclamationmark.triangle.fill" size={64} color={colors.warning} />
          <ThemedText type="subtitle">Acesso Restrito</ThemedText>
        </View>
      </ThemedView>
    );
  }

  if (isEditing && isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <Stack.Screen options={{ title: "Carregando..." }} />
        <ActivityIndicator size="large" color={colors.tint} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: isEditing ? "Editar Receita" : "Nova Receita",
          headerBackTitle: "Voltar",
        }} 
      />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Basic Info */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Informações Básicas</ThemedText>
            
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Nome da Receita *
              </ThemedText>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                value={name}
                onChangeText={setName}
                placeholder="Ex: Risoto de Funghi"
                placeholderTextColor={colors.textDisabled}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Descrição
              </ThemedText>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.elevated, color: colors.text }]}
                value={description}
                onChangeText={setDescription}
                placeholder="Uma breve descrição da receita..."
                placeholderTextColor={colors.textDisabled}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Foto da Receita
              </ThemedText>
              <Pressable
                onPress={showImageOptions}
                disabled={isUploadingImage}
                style={[
                  styles.imageButton,
                  { backgroundColor: colors.tint },
                  isUploadingImage && { opacity: 0.6 },
                ]}
              >
                {isUploadingImage ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText style={{ color: "#fff", fontSize: 14, fontWeight: "600" }}>
                    {imageUrl ? "📷 Trocar Foto" : "📷 Adicionar Foto"}
                  </ThemedText>
                )}
              </Pressable>
              {imageUrl && (
                <ThemedText
                  style={[
                    styles.imageUrlPreview,
                    { color: colors.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  ✓ Foto carregada
                </ThemedText>
              )}
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Preparo (min)
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={prepTime}
                  onChangeText={setPrepTime}
                  placeholder="15"
                  placeholderTextColor={colors.textDisabled}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Cozimento (min)
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={cookTime}
                  onChangeText={setCookTime}
                  placeholder="30"
                  placeholderTextColor={colors.textDisabled}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Porções
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={servings}
                  onChangeText={setServings}
                  placeholder="4"
                  placeholderTextColor={colors.textDisabled}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Category and Difficulty */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Categoria e Dificuldade</ThemedText>
            
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Categoria
              </ThemedText>
              <View style={styles.chipRow}>
                {CATEGORY_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.key}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: category === opt.key ? colors.tint : colors.elevated,
                        borderColor: category === opt.key ? colors.tint : colors.border,
                      }
                    ]}
                    onPress={() => setCategory(opt.key)}
                  >
                    <ThemedText style={[
                      styles.chipText,
                      { color: category === opt.key ? "#FFFFFF" : colors.text }
                    ]}>
                      {opt.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Dificuldade
              </ThemedText>
              <View style={styles.chipRow}>
                {DIFFICULTY_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.key}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: difficulty === opt.key ? colors.tint : colors.elevated,
                        borderColor: difficulty === opt.key ? colors.tint : colors.border,
                      }
                    ]}
                    onPress={() => setDifficulty(opt.key)}
                  >
                    <ThemedText style={[
                      styles.chipText,
                      { color: difficulty === opt.key ? "#FFFFFF" : colors.text }
                    ]}>
                      {opt.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Ingredients */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Ingredientes</ThemedText>
            <ThemedText style={[styles.hint, { color: colors.textSecondary }]}>
              Um ingrediente por linha
            </ThemedText>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.elevated, color: colors.text, minHeight: 150 }]}
              value={ingredients}
              onChangeText={setIngredients}
              placeholder={"500g de arroz arbóreo\n200g de funghi secos\n1 cebola picada\n100ml de vinho branco"}
              placeholderTextColor={colors.textDisabled}
              multiline
              numberOfLines={8}
            />
          </View>

          {/* Steps */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Modo de Preparo</ThemedText>
            <ThemedText style={[styles.hint, { color: colors.textSecondary }]}>
              Separe cada passo com uma linha em branco
            </ThemedText>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.elevated, color: colors.text, minHeight: 200 }]}
              value={steps}
              onChangeText={setSteps}
              placeholder={"Hidrate os funghi em água morna por 30 minutos.\n\nRefogue a cebola no azeite até dourar.\n\nAdicione o arroz e mexa por 2 minutos.\n\nAdicione o vinho e deixe evaporar."}
              placeholderTextColor={colors.textDisabled}
              multiline
              numberOfLines={10}
            />
          </View>

          {/* Tips and Wine */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Dicas e Harmonização</ThemedText>
            
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Dicas (opcional)
              </ThemedText>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.elevated, color: colors.text }]}
                value={tips}
                onChangeText={setTips}
                placeholder="Dicas para deixar a receita ainda melhor..."
                placeholderTextColor={colors.textDisabled}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                IDs dos Vinhos Recomendados (separados por vírgula)
              </ThemedText>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                value={recommendedWineIds}
                onChangeText={setRecommendedWineIds}
                placeholder="1, 5, 12"
                placeholderTextColor={colors.textDisabled}
                keyboardType="numeric"
              />
              <ThemedText style={[styles.hint, { color: colors.textDisabled }]}>
                Consulte os IDs dos vinhos na lista do painel Admin
              </ThemedText>
            </View>
            
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Por que esses vinhos funcionam? *
              </ThemedText>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.elevated, color: colors.text }]}
                value={pairingComment}
                onChangeText={setPairingComment}
                placeholder="Explique brevemente por que a harmonização funciona (ex: A acidez do vinho corta a gordura da carne, enquanto os taninos complementam o sabor defumado)"
                placeholderTextColor={colors.textDisabled}
                multiline
                numberOfLines={4}
              />
              <ThemedText style={[styles.hint, { color: colors.textDisabled }]}>
                Este comentário será exibido junto aos vinhos recomendados
              </ThemedText>
            </View>
          </View>

          {/* Save Button */}
          <Pressable
            style={[styles.saveButton, { backgroundColor: colors.tint }]}
            onPress={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <ThemedText style={styles.saveButtonText}>
                {isEditing ? "Salvar Alterações" : "Cadastrar Receita"}
              </ThemedText>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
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
  accessDenied: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  section: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  sectionTitle: {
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
    textAlignVertical: "top",
    minHeight: 80,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  hint: {
    fontSize: 12,
    marginBottom: Spacing.sm,
    lineHeight: 16,
  },
  saveButton: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  imageButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  imageUrlPreview: {
    fontSize: 12,
    marginTop: Spacing.xs,
    lineHeight: 16,
  },
});
