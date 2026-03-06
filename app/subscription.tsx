import * as WebBrowser from "expo-web-browser";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors, BorderRadius, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@/hooks/use-auth";
import { apiCall } from "@/lib/api";

type BillingPeriod = "monthly" | "yearly";

interface SubscriptionStatus {
  status: "none" | "active" | "canceled" | "past_due";
  plan: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

const FEATURES = [
  { icon: "star.fill", text: "Notas detalhadas de degustação" },
  { icon: "chart.bar.fill", text: "Subcritérios de avaliação completos" },
  { icon: "fork.knife", text: "Receitas exclusivas com harmonização" },
  { icon: "bell.fill", text: "Novos vinhos em primeira mão" },
  { icon: "tag.fill", text: "Alertas de promoções e melhores compras" },
];

export default function SubscriptionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const params = useLocalSearchParams();

  const { user, isAuthenticated } = useAuth();
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("yearly");
  const [loading, setLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  // Check if returned from successful payment
  useEffect(() => {
    if (params.subscription === "success") {
      Alert.alert(
        "🎉 Assinatura ativada!",
        "Bem-vindo ao Vale o Vinho Premium! Aproveite todos os recursos exclusivos.",
        [{ text: "Ótimo!", onPress: () => router.replace("/(tabs)/profile" as any) }]
      );
    } else if (params.subscription === "canceled") {
      Alert.alert(
        "Pagamento cancelado",
        "Você cancelou o processo de pagamento. Pode assinar a qualquer momento.",
        [{ text: "OK" }]
      );
    }
  }, [params.subscription]);

  // Load subscription status
  useEffect(() => {
    if (isAuthenticated) {
      loadSubscriptionStatus();
    } else {
      setLoadingStatus(false);
    }
  }, [isAuthenticated]);

  const loadSubscriptionStatus = async () => {
    try {
      setLoadingStatus(true);
      const status = await apiCall<SubscriptionStatus>("/api/stripe/subscription");
      setSubscriptionStatus(status);
    } catch (error) {
      console.error("[Subscription] Failed to load status:", error);
    } finally {
      setLoadingStatus(false);
    }
  };

  const handleSubscribe = async () => {
    if (!isAuthenticated) {
      Alert.alert(
        "Login necessário",
        "Faça login para assinar o Vale o Vinho Premium.",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Fazer login", onPress: () => router.push("/(tabs)/profile" as any) },
        ]
      );
      return;
    }

    try {
      setLoading(true);
      const result = await apiCall<{ url: string }>("/api/stripe/checkout", {
        method: "POST",
        body: JSON.stringify({ billingPeriod }),
      });

      if (result.url) {
        if (Platform.OS === "web") {
          window.location.href = result.url;
        } else {
          const browserResult = await WebBrowser.openBrowserAsync(result.url, {
            presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
          });
          // Reload status after browser closes
          await loadSubscriptionStatus();
        }
      }
    } catch (error: any) {
      console.error("[Subscription] Checkout error:", error);
      Alert.alert("Erro", error.message || "Não foi possível iniciar o pagamento. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    try {
      setLoading(true);
      const result = await apiCall<{ url: string }>("/api/stripe/portal", {
        method: "POST",
      });

      if (result.url) {
        if (Platform.OS === "web") {
          window.location.href = result.url;
        } else {
          await WebBrowser.openBrowserAsync(result.url, {
            presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
          });
          await loadSubscriptionStatus();
        }
      }
    } catch (error: any) {
      console.error("[Subscription] Portal error:", error);
      Alert.alert("Erro", "Não foi possível abrir o portal de gerenciamento.");
    } finally {
      setLoading(false);
    }
  };

  const isActive = subscriptionStatus?.status === "active";
  const monthlyPrice = "R$ 19,90";
  const yearlyPrice = "R$ 199,00";
  const yearlyMonthly = "R$ 16,58";
  const yearlySavings = "17%";

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, Spacing.lg),
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={20} color={colors.tint} />
          <ThemedText style={[styles.backText, { color: colors.tint }]}>Voltar</ThemedText>
        </Pressable>

        {/* Hero */}
        <View style={styles.heroContainer}>
          <View style={[styles.iconContainer, { backgroundColor: colors.tint + "15" }]}>
            <IconSymbol name="wineglass.fill" size={48} color={colors.tint} />
          </View>
          <ThemedText type="title" style={styles.heroTitle}>
            Vale o Vinho Premium
          </ThemedText>
          <ThemedText style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
            Acesso completo à curadoria exclusiva de vinhos
          </ThemedText>
        </View>

        {/* Active subscription */}
        {loadingStatus ? (
          <ActivityIndicator color={colors.tint} style={{ marginVertical: Spacing.lg }} />
        ) : isActive ? (
          <View style={[styles.activeCard, { backgroundColor: colors.success + "15", borderColor: colors.success }]}>
            <View style={styles.activeHeader}>
              <IconSymbol name="checkmark.seal.fill" size={24} color={colors.success} />
              <ThemedText style={[styles.activeTitle, { color: colors.success }]}>
                Assinatura Ativa
              </ThemedText>
            </View>
            <ThemedText style={[styles.activeText, { color: colors.textSecondary }]}>
              Plano: {subscriptionStatus?.plan ?? "Premium"}
            </ThemedText>
            {subscriptionStatus?.currentPeriodEnd && (
              <ThemedText style={[styles.activeText, { color: colors.textSecondary }]}>
                Renova em: {new Date(subscriptionStatus.currentPeriodEnd).toLocaleDateString("pt-BR")}
              </ThemedText>
            )}
            {subscriptionStatus?.cancelAtPeriodEnd && (
              <ThemedText style={[styles.cancelText, { color: colors.error }]}>
                Cancelamento agendado ao final do período
              </ThemedText>
            )}
            <Pressable
              style={[styles.manageButton, { borderColor: colors.tint }]}
              onPress={handleManageSubscription}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.tint} size="small" />
              ) : (
                <ThemedText style={[styles.manageButtonText, { color: colors.tint }]}>
                  Gerenciar assinatura
                </ThemedText>
              )}
            </Pressable>
          </View>
        ) : (
          <>
            {/* Features */}
            <View style={[styles.featuresCard, { backgroundColor: colors.card }]}>
              <ThemedText style={styles.featuresTitle}>O que está incluído:</ThemedText>
              {FEATURES.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: colors.tint + "15" }]}>
                    <IconSymbol name={feature.icon as any} size={16} color={colors.tint} />
                  </View>
                  <ThemedText style={[styles.featureText, { color: colors.text }]}>
                    {feature.text}
                  </ThemedText>
                </View>
              ))}
            </View>

            {/* Billing Toggle */}
            <View style={[styles.toggleContainer, { backgroundColor: colors.card }]}>
              <Pressable
                style={[
                  styles.toggleOption,
                  billingPeriod === "monthly" && { backgroundColor: colors.tint },
                ]}
                onPress={() => setBillingPeriod("monthly")}
              >
                <ThemedText
                  style={[
                    styles.toggleText,
                    billingPeriod === "monthly" ? styles.toggleTextActive : { color: colors.textSecondary },
                  ]}
                >
                  Mensal
                </ThemedText>
              </Pressable>
              <Pressable
                style={[
                  styles.toggleOption,
                  billingPeriod === "yearly" && { backgroundColor: colors.tint },
                ]}
                onPress={() => setBillingPeriod("yearly")}
              >
                <ThemedText
                  style={[
                    styles.toggleText,
                    billingPeriod === "yearly" ? styles.toggleTextActive : { color: colors.textSecondary },
                  ]}
                >
                  Anual
                </ThemedText>
                {billingPeriod !== "yearly" && (
                  <View style={[styles.savingsBadge, { backgroundColor: colors.success }]}>
                    <ThemedText style={styles.savingsText}>-{yearlySavings}</ThemedText>
                  </View>
                )}
              </Pressable>
            </View>

            {/* Price Card */}
            <View style={[styles.priceCard, { backgroundColor: colors.tint + "10", borderColor: colors.tint }]}>
              {billingPeriod === "yearly" ? (
                <>
                  <ThemedText style={[styles.priceMain, { color: colors.tint }]}>
                    {yearlyPrice}
                    <ThemedText style={[styles.pricePeriod, { color: colors.textSecondary }]}>
                      {" "}/ano
                    </ThemedText>
                  </ThemedText>
                  <ThemedText style={[styles.priceMonthly, { color: colors.textSecondary }]}>
                    {yearlyMonthly}/mês • Economize {yearlySavings}
                  </ThemedText>
                </>
              ) : (
                <ThemedText style={[styles.priceMain, { color: colors.tint }]}>
                  {monthlyPrice}
                  <ThemedText style={[styles.pricePeriod, { color: colors.textSecondary }]}>
                    {" "}/mês
                  </ThemedText>
                </ThemedText>
              )}
            </View>

            {/* Subscribe Button */}
            <Pressable
              style={[styles.subscribeButton, { backgroundColor: colors.tint }, loading && styles.buttonDisabled]}
              onPress={handleSubscribe}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <ThemedText style={styles.subscribeButtonText}>
                  Assinar agora
                </ThemedText>
              )}
            </Pressable>

            <ThemedText style={[styles.disclaimer, { color: colors.textDisabled }]}>
              Cancele a qualquer momento. Pagamento processado com segurança pelo Stripe.
            </ThemedText>
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  backText: {
    fontSize: 16,
    fontWeight: "500",
  },
  heroContainer: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  heroTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
  },
  activeCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  activeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  activeTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  activeText: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: Spacing.xs,
  },
  cancelText: {
    fontSize: 13,
    marginTop: Spacing.xs,
    fontStyle: "italic",
  },
  manageButton: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    marginTop: Spacing.md,
  },
  manageButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  featuresCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  toggleContainer: {
    flexDirection: "row",
    borderRadius: BorderRadius.md,
    padding: 4,
    marginBottom: Spacing.md,
  },
  toggleOption: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.xs,
  },
  toggleText: {
    fontSize: 15,
    fontWeight: "600",
  },
  toggleTextActive: {
    color: "#FFFFFF",
  },
  savingsBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  savingsText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  priceCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1.5,
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  priceMain: {
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 40,
  },
  pricePeriod: {
    fontSize: 18,
    fontWeight: "400",
  },
  priceMonthly: {
    fontSize: 13,
    marginTop: Spacing.xs,
  },
  subscribeButton: {
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    marginBottom: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  subscribeButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 26,
  },
  disclaimer: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
});
