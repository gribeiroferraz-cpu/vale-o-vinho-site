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
import { Colors, BorderRadius, Spacing, WineStyleLabels } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

type WineStyle = "tinto" | "branco" | "rose" | "espumante";

interface Subcriteria {
  appearance: { clarity: number; color: number; visualAspect: number };
  aromas: { intensity: number; complexity: number; quality: number };
  palate: { attack: number; structure: number; intensity: number; persistence: number };
  harmony: { balance: number; elegance: number; integration: number };
  potential: { typicity: number; agingPotential: number };
}

const defaultSubcriteria: Subcriteria = {
  appearance: { clarity: 0, color: 0, visualAspect: 0 },
  aromas: { intensity: 0, complexity: 0, quality: 0 },
  palate: { attack: 0, structure: 0, intensity: 0, persistence: 0 },
  harmony: { balance: 0, elegance: 0, integration: 0 },
  potential: { typicity: 0, agingPotential: 0 },
};

export default function WineFormScreen() {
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
  const [producer, setProducer] = useState("");
  const [vintage, setVintage] = useState("");
  const [country, setCountry] = useState("");
  const [region, setRegion] = useState("");
  const [grapes, setGrapes] = useState("");
  const [style, setStyle] = useState<WineStyle>("tinto");
  const [imageUrl, setImageUrl] = useState("");
  const [referencePrice, setReferencePrice] = useState("");
  const [subcriteria, setSubcriteria] = useState<Subcriteria>(defaultSubcriteria);
  const [costBenefit, setCostBenefit] = useState(3);
  const [shortComment, setShortComment] = useState("");
  const [longComment, setLongComment] = useState("");
  const [pairings, setPairings] = useState("");
  const [occasions, setOccasions] = useState("");
  const [drinkNow, setDrinkNow] = useState(true);
  const [canAge, setCanAge] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Fetch existing wine data if editing
  const { data: existingWine, isLoading } = trpc.wines.get.useQuery(
    { id: parseInt(id || "0", 10) },
    { enabled: isEditing }
  );

  const createMutation = trpc.wines.create.useMutation();
  const updateMutation = trpc.wines.update.useMutation();
  const uploadImageMutation = trpc.upload.image.useMutation();

  // Function to pick and upload image
  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permissão necessária", "Precisamos de permissão para acessar suas fotos.");
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploadingImage(true);
        const asset = result.assets[0];

        // Convert image to base64
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const reader = new FileReader();

        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(",")[1];

          try {
            // Upload to server
            const uploadResult = await uploadImageMutation.mutateAsync({
              base64,
              filename: asset.fileName || "wine.jpg",
              contentType: "image/jpeg",
            });

            // Set the URL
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

  // Function to take photo with camera
  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permissão necessária", "Precisamos de permissão para usar a câmera.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [3, 4],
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
              filename: "wine_photo.jpg",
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

  // Show action sheet for image selection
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
    if (existingWine) {
      setName(existingWine.name);
      setProducer(existingWine.producer);
      setVintage(existingWine.vintage?.toString() || "");
      setCountry(existingWine.country);
      setRegion(existingWine.region || "");
      setGrapes(existingWine.grapes || "");
      setStyle(existingWine.style);
      setImageUrl(existingWine.imageUrl || "");
      setReferencePrice(existingWine.referencePrice || "");
      if (existingWine.subcriteria) {
        setSubcriteria(existingWine.subcriteria as Subcriteria);
      }
      setCostBenefit(existingWine.costBenefit);
      setShortComment(existingWine.shortComment || "");
      setLongComment(existingWine.longComment || "");
      setPairings(existingWine.pairings?.join(", ") || "");
      setOccasions(existingWine.occasions?.join(", ") || "");
      setDrinkNow(existingWine.drinkNow);
      setCanAge(existingWine.canAge);
    }
  }, [existingWine]);

  // Calculate scores
  const appearanceScore = subcriteria.appearance.clarity + subcriteria.appearance.color + subcriteria.appearance.visualAspect;
  const aromasScore = subcriteria.aromas.intensity + subcriteria.aromas.complexity + subcriteria.aromas.quality;
  const palateScore = subcriteria.palate.attack + subcriteria.palate.structure + subcriteria.palate.intensity + subcriteria.palate.persistence;
  const harmonyScore = subcriteria.harmony.balance + subcriteria.harmony.elegance + subcriteria.harmony.integration;
  const potentialScore = subcriteria.potential.typicity + subcriteria.potential.agingPotential;
  const finalScore = appearanceScore + aromasScore + palateScore + harmonyScore + potentialScore;

  const handleSave = async () => {
    if (!name.trim() || !producer.trim() || !country.trim()) {
      Alert.alert("Erro", "Preencha os campos obrigatórios: Nome, Produtor e País.");
      return;
    }

    setIsSaving(true);
    try {
      const wineData = {
        name: name.trim(),
        producer: producer.trim(),
        vintage: vintage ? parseInt(vintage, 10) : null,
        country: country.trim(),
        region: region.trim() || null,
        grapes: grapes.trim() || null,
        style,
        imageUrl: imageUrl.trim() || null,
        referencePrice: referencePrice.trim() || null,
        subcriteria,
        costBenefit,
        shortComment: shortComment.trim() || null,
        longComment: longComment.trim() || null,
        pairings: pairings.trim() ? pairings.split(",").map(p => p.trim()).filter(Boolean) : null,
        occasions: occasions.trim() ? occasions.split(",").map(o => o.trim()).filter(Boolean) : null,
        drinkNow,
        canAge,
      };

      if (isEditing) {
        await updateMutation.mutateAsync({ id: parseInt(id!, 10), data: wineData });
      } else {
        await createMutation.mutateAsync(wineData);
      }

      router.back();
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Não foi possível salvar o vinho.");
    } finally {
      setIsSaving(false);
    }
  };

  const updateSubcriteria = (
    category: keyof Subcriteria,
    field: string,
    value: number,
    max: number
  ) => {
    const clampedValue = Math.max(0, Math.min(value, max));
    setSubcriteria(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: clampedValue,
      },
    }));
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
          title: isEditing ? "Editar Vinho" : "Novo Vinho",
          headerBackTitle: "Voltar",
        }} 
      />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + Spacing.xl }
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Basic Info Section */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Informações Básicas</ThemedText>
            
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Nome do Vinho *
              </ThemedText>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                value={name}
                onChangeText={setName}
                placeholder="Ex: Château Margaux 2015"
                placeholderTextColor={colors.textDisabled}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Produtor *
              </ThemedText>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                value={producer}
                onChangeText={setProducer}
                placeholder="Ex: Château Margaux"
                placeholderTextColor={colors.textDisabled}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Safra
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={vintage}
                  onChangeText={setVintage}
                  placeholder="2020"
                  placeholderTextColor={colors.textDisabled}
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  País *
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={country}
                  onChangeText={setCountry}
                  placeholder="França"
                  placeholderTextColor={colors.textDisabled}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Região
              </ThemedText>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                value={region}
                onChangeText={setRegion}
                placeholder="Bordeaux, Margaux"
                placeholderTextColor={colors.textDisabled}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Uvas
              </ThemedText>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                value={grapes}
                onChangeText={setGrapes}
                placeholder="Cabernet Sauvignon, Merlot"
                placeholderTextColor={colors.textDisabled}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Estilo
              </ThemedText>
              <View style={styles.styleChips}>
                {(["tinto", "branco", "rose", "espumante"] as WineStyle[]).map((s) => (
                  <Pressable
                    key={s}
                    style={[
                      styles.styleChip,
                      {
                        backgroundColor: style === s ? colors.tint : colors.elevated,
                        borderColor: style === s ? colors.tint : colors.border,
                      }
                    ]}
                    onPress={() => setStyle(s)}
                  >
                    <ThemedText
                      style={[
                        styles.styleChipText,
                        { color: style === s ? "#FFFFFF" : colors.text }
                      ]}
                    >
                      {WineStyleLabels[s]}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Foto do Vinho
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
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Preço (R$)
                </ThemedText>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                  value={referencePrice}
                  onChangeText={setReferencePrice}
                  placeholder="150.00"
                  placeholderTextColor={colors.textDisabled}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
          </View>

          {/* Scoring Section */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>Avaliação</ThemedText>
              <View style={[styles.totalScoreBadge, { backgroundColor: colors.tint }]}>
                <ThemedText style={styles.totalScoreText}>{finalScore}/100</ThemedText>
              </View>
            </View>

            {/* Aparência */}
            <View style={styles.criteriaGroup}>
              <View style={styles.criteriaHeader}>
                <ThemedText style={styles.criteriaTitle}>Aparência</ThemedText>
                <ThemedText style={[styles.criteriaScore, { color: colors.tint }]}>
                  {appearanceScore}/5
                </ThemedText>
              </View>
              <SubcriteriaInput
                label="Limpidez e brilho"
                value={subcriteria.appearance.clarity}
                max={2}
                onChange={(v) => updateSubcriteria("appearance", "clarity", v, 2)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Cor (intensidade e adequação)"
                value={subcriteria.appearance.color}
                max={2}
                onChange={(v) => updateSubcriteria("appearance", "color", v, 2)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Aspecto visual geral"
                value={subcriteria.appearance.visualAspect}
                max={1}
                onChange={(v) => updateSubcriteria("appearance", "visualAspect", v, 1)}
                colors={colors}
              />
            </View>

            {/* Aromas */}
            <View style={styles.criteriaGroup}>
              <View style={styles.criteriaHeader}>
                <ThemedText style={styles.criteriaTitle}>Aromas (Nariz)</ThemedText>
                <ThemedText style={[styles.criteriaScore, { color: colors.tint }]}>
                  {aromasScore}/25
                </ThemedText>
              </View>
              <SubcriteriaInput
                label="Intensidade aromática"
                value={subcriteria.aromas.intensity}
                max={8}
                onChange={(v) => updateSubcriteria("aromas", "intensity", v, 8)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Complexidade aromática"
                value={subcriteria.aromas.complexity}
                max={10}
                onChange={(v) => updateSubcriteria("aromas", "complexity", v, 10)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Qualidade e precisão"
                value={subcriteria.aromas.quality}
                max={7}
                onChange={(v) => updateSubcriteria("aromas", "quality", v, 7)}
                colors={colors}
              />
            </View>

            {/* Paladar */}
            <View style={styles.criteriaGroup}>
              <View style={styles.criteriaHeader}>
                <ThemedText style={styles.criteriaTitle}>Paladar (Boca)</ThemedText>
                <ThemedText style={[styles.criteriaScore, { color: colors.tint }]}>
                  {palateScore}/40
                </ThemedText>
              </View>
              <SubcriteriaInput
                label="Ataque e equilíbrio inicial"
                value={subcriteria.palate.attack}
                max={8}
                onChange={(v) => updateSubcriteria("palate", "attack", v, 8)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Estrutura (acidez, taninos, álcool)"
                value={subcriteria.palate.structure}
                max={12}
                onChange={(v) => updateSubcriteria("palate", "structure", v, 12)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Intensidade e definição"
                value={subcriteria.palate.intensity}
                max={10}
                onChange={(v) => updateSubcriteria("palate", "intensity", v, 10)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Persistência (final de boca)"
                value={subcriteria.palate.persistence}
                max={10}
                onChange={(v) => updateSubcriteria("palate", "persistence", v, 10)}
                colors={colors}
              />
            </View>

            {/* Harmonia */}
            <View style={styles.criteriaGroup}>
              <View style={styles.criteriaHeader}>
                <ThemedText style={styles.criteriaTitle}>Qualidade e Harmonia</ThemedText>
                <ThemedText style={[styles.criteriaScore, { color: colors.tint }]}>
                  {harmonyScore}/20
                </ThemedText>
              </View>
              <SubcriteriaInput
                label="Equilíbrio geral"
                value={subcriteria.harmony.balance}
                max={8}
                onChange={(v) => updateSubcriteria("harmony", "balance", v, 8)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Elegância e textura"
                value={subcriteria.harmony.elegance}
                max={6}
                onChange={(v) => updateSubcriteria("harmony", "elegance", v, 6)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Integração dos elementos"
                value={subcriteria.harmony.integration}
                max={6}
                onChange={(v) => updateSubcriteria("harmony", "integration", v, 6)}
                colors={colors}
              />
            </View>

            {/* Potencial */}
            <View style={styles.criteriaGroup}>
              <View style={styles.criteriaHeader}>
                <ThemedText style={styles.criteriaTitle}>Potencial e Tipicidade</ThemedText>
                <ThemedText style={[styles.criteriaScore, { color: colors.tint }]}>
                  {potentialScore}/10
                </ThemedText>
              </View>
              <SubcriteriaInput
                label="Fidelidade ao estilo/região"
                value={subcriteria.potential.typicity}
                max={5}
                onChange={(v) => updateSubcriteria("potential", "typicity", v, 5)}
                colors={colors}
              />
              <SubcriteriaInput
                label="Potencial de guarda"
                value={subcriteria.potential.agingPotential}
                max={5}
                onChange={(v) => updateSubcriteria("potential", "agingPotential", v, 5)}
                colors={colors}
              />
            </View>

            {/* Cost Benefit */}
            <View style={styles.criteriaGroup}>
              <View style={styles.criteriaHeader}>
                <ThemedText style={styles.criteriaTitle}>Custo-Benefício</ThemedText>
                <ThemedText style={[styles.criteriaScore, { color: colors.gold }]}>
                  {costBenefit}/5
                </ThemedText>
              </View>
              <View style={styles.costBenefitRow}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Pressable
                    key={i}
                    style={[
                      styles.costBenefitButton,
                      {
                        backgroundColor: i <= costBenefit ? colors.gold : colors.elevated,
                      }
                    ]}
                    onPress={() => setCostBenefit(i)}
                  >
                    <IconSymbol
                      name="star.fill"
                      size={20}
                      color={i <= costBenefit ? "#FFFFFF" : colors.textDisabled}
                    />
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Comments Section */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Comentários</ThemedText>
            
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Por que vale a pena (2-3 linhas)
              </ThemedText>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.elevated, color: colors.text }]}
                value={shortComment}
                onChangeText={setShortComment}
                placeholder="Resumo curto para o usuário leigo..."
                placeholderTextColor={colors.textDisabled}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Notas de Degustação (detalhado)
              </ThemedText>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.elevated, color: colors.text, minHeight: 100 }]}
                value={longComment}
                onChangeText={setLongComment}
                placeholder="Descrição completa do vinho..."
                placeholderTextColor={colors.textDisabled}
                multiline
                numberOfLines={5}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Harmonizações (separadas por vírgula)
              </ThemedText>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                value={pairings}
                onChangeText={setPairings}
                placeholder="Carnes vermelhas, Queijos, Massas"
                placeholderTextColor={colors.textDisabled}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Ocasiões (separadas por vírgula)
              </ThemedText>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.elevated, color: colors.text }]}
                value={occasions}
                onChangeText={setOccasions}
                placeholder="Jantar entre amigos, Churrasco, Levar para jantar"
                placeholderTextColor={colors.textDisabled}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: colors.textSecondary }]}>
                Quando beber
              </ThemedText>
              <View style={styles.checkboxRow}>
                <Pressable
                  style={styles.checkbox}
                  onPress={() => setDrinkNow(!drinkNow)}
                >
                  <View style={[
                    styles.checkboxBox,
                    { 
                      backgroundColor: drinkNow ? colors.tint : colors.elevated,
                      borderColor: drinkNow ? colors.tint : colors.border,
                    }
                  ]}>
                    {drinkNow && <IconSymbol name="checkmark" size={14} color="#FFFFFF" />}
                  </View>
                  <ThemedText style={styles.checkboxLabel}>Pronto para beber</ThemedText>
                </Pressable>
                <Pressable
                  style={styles.checkbox}
                  onPress={() => setCanAge(!canAge)}
                >
                  <View style={[
                    styles.checkboxBox,
                    { 
                      backgroundColor: canAge ? colors.tint : colors.elevated,
                      borderColor: canAge ? colors.tint : colors.border,
                    }
                  ]}>
                    {canAge && <IconSymbol name="checkmark" size={14} color="#FFFFFF" />}
                  </View>
                  <ThemedText style={styles.checkboxLabel}>Pode guardar</ThemedText>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Purchase Links Button (only when editing) */}
          {isEditing && (
            <Pressable
              style={[styles.linksButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push({
                pathname: "/admin/purchase-links" as any,
                params: { wineId: id, wineName: name },
              })}
            >
              <IconSymbol name="cart" size={20} color={colors.tint} />
              <ThemedText style={[styles.linksButtonText, { color: colors.tint }]}>
                Gerenciar Links de Compra
              </ThemedText>
              <IconSymbol name="chevron.right" size={16} color={colors.textDisabled} />
            </Pressable>
          )}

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
                {isEditing ? "Salvar Alterações" : "Cadastrar Vinho"}
              </ThemedText>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

// Subcriteria Input Component
function SubcriteriaInput({
  label,
  value,
  max,
  onChange,
  colors,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
  colors: typeof Colors.light;
}) {
  return (
    <View style={styles.subcriteriaRow}>
      <ThemedText style={[styles.subcriteriaLabel, { color: colors.textSecondary }]}>
        {label}
      </ThemedText>
      <View style={styles.subcriteriaControls}>
        <Pressable
          style={[styles.subcriteriaButton, { backgroundColor: colors.elevated }]}
          onPress={() => onChange(value - 1)}
        >
          <ThemedText style={[styles.subcriteriaButtonText, { color: colors.text }]}>−</ThemedText>
        </Pressable>
        <View style={[styles.subcriteriaValue, { backgroundColor: colors.elevated }]}>
          <ThemedText style={styles.subcriteriaValueText}>{value}/{max}</ThemedText>
        </View>
        <Pressable
          style={[styles.subcriteriaButton, { backgroundColor: colors.elevated }]}
          onPress={() => onChange(value + 1)}
        >
          <ThemedText style={[styles.subcriteriaButtonText, { color: colors.text }]}>+</ThemedText>
        </Pressable>
      </View>
    </View>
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
  section: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  totalScoreBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  totalScoreText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: 12,
    marginBottom: Spacing.xs,
    lineHeight: 16,
  },
  textInput: {
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
  },
  textArea: {
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  styleChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  styleChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  styleChipText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  criteriaGroup: {
    marginBottom: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  criteriaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  criteriaTitle: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  criteriaScore: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
  subcriteriaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  subcriteriaLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  subcriteriaControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  subcriteriaButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  subcriteriaButtonText: {
    fontSize: 18,
    fontWeight: "600",
    lineHeight: 22,
  },
  subcriteriaValue: {
    minWidth: 50,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  subcriteriaValueText: {
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  costBenefitRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  costBenefitButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxRow: {
    flexDirection: "row",
    gap: Spacing.xl,
  },
  checkbox: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxLabel: {
    fontSize: 14,
    lineHeight: 20,
  },
  linksButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  linksButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  saveButton: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    marginTop: Spacing.md,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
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
