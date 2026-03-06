import * as WebBrowser from "expo-web-browser";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors, BorderRadius, Spacing } from "@/constants/theme";
import { getLoginUrl } from "@/constants/oauth";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@/hooks/use-auth";
import { apiCall } from "@/lib/api";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<"none" | "active" | "canceled" | "past_due">("none");

  // Load subscription status
  useState(() => {
    if (isAuthenticated) {
      apiCall<{ status: string }>("/api/stripe/subscription")
        .then((res) => setSubscriptionStatus(res.status as any))
        .catch(() => {});
    }
  });

  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      const loginUrl = getLoginUrl();

      if (Platform.OS === "web") {
        window.location.href = loginUrl;
        return;
      }

      const result = await WebBrowser.openAuthSessionAsync(
        loginUrl,
        undefined,
        {
          preferEphemeralSession: false,
          showInRecents: true,
        }
      );

      if (result.type === "success" && result.url) {
        let url: URL;
        if (result.url.startsWith("exp://") || result.url.startsWith("exps://")) {
          const urlStr = result.url.replace(/^exp(s)?:\/\//, "http://");
          url = new URL(urlStr);
        } else {
          url = new URL(result.url);
        }

        const code = url.searchParams.get("code");
        const state = url.searchParams.get("state");

        if (code && state) {
          router.push({
            pathname: "/oauth/callback" as any,
            params: { code, state },
          });
        }
      }
    } catch (error) {
      console.error("[Auth] Login error:", error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { 
            paddingTop: Math.max(insets.top, Spacing.lg),
            paddingBottom: insets.bottom + Spacing.xl 
          }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText type="title" style={styles.headerTitle}>Perfil</ThemedText>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.tint} />
          </View>
        ) : isAuthenticated && user ? (
          <>
            {/* User Info Card */}
            <View style={[styles.userCard, { backgroundColor: colors.card }]}>
              <View style={[styles.avatarContainer, { backgroundColor: colors.tint }]}>
                <ThemedText style={styles.avatarText}>
                  {(user.name || user.email || "U").charAt(0).toUpperCase()}
                </ThemedText>
              </View>
              
              <ThemedText type="subtitle" style={styles.userName}>
                {user.name || "Usuário"}
              </ThemedText>
              
              {user.email && (
                <ThemedText style={[styles.userEmail, { color: colors.textSecondary }]}>
                  {user.email}
                </ThemedText>
              )}

              {user.role === "admin" && (
                <View style={[styles.adminBadge, { backgroundColor: colors.tint + "20" }]}>
                  <IconSymbol name="star.fill" size={14} color={colors.tint} />
                  <ThemedText style={[styles.adminBadgeText, { color: colors.tint }]}>
                    Curador
                  </ThemedText>
                </View>
              )}
            </View>

            {/* Subscription Card */}
            {user.role !== "admin" && (
              <Pressable
                style={[
                  styles.subscriptionCard,
                  { backgroundColor: subscriptionStatus === "active" ? colors.success + "15" : colors.tint + "10", borderColor: subscriptionStatus === "active" ? colors.success : colors.tint }
                ]}
                onPress={() => router.push("/subscription" as any)}
              >
                <View style={styles.subscriptionHeader}>
                  <IconSymbol
                    name={subscriptionStatus === "active" ? "checkmark.seal.fill" : "star.fill"}
                    size={20}
                    color={subscriptionStatus === "active" ? colors.success : colors.tint}
                  />
                  <ThemedText style={[styles.subscriptionTitle, { color: subscriptionStatus === "active" ? colors.success : colors.tint }]}>
                    {subscriptionStatus === "active" ? "Premium Ativo" : "Seja Premium"}
                  </ThemedText>
                </View>
                <ThemedText style={[styles.subscriptionText, { color: colors.textSecondary }]}>
                  {subscriptionStatus === "active"
                    ? "Você tem acesso completo ao Vale o Vinho Premium."
                    : "Acesse notas detalhadas, receitas exclusivas e muito mais."}
                </ThemedText>
                {subscriptionStatus !== "active" && (
                  <ThemedText style={[styles.subscriptionCta, { color: colors.tint }]}>
                    A partir de R$ 19,90/mês →
                  </ThemedText>
                )}
              </Pressable>
            )}

            {/* Admin Info */}
            {user.role === "admin" && (
              <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
                <View style={styles.infoHeader}>
                  <IconSymbol name="info.circle.fill" size={20} color={colors.tint} />
                  <ThemedText style={styles.infoTitle}>Área do Curador</ThemedText>
                </View>
                <ThemedText style={[styles.infoText, { color: colors.textSecondary }]}>
                  Como curador, você pode adicionar, editar e remover vinhos do catálogo através da aba "Admin".
                </ThemedText>
              </View>
            )}

            {/* Test Subscription (Admin only) */}
            {user.role === "admin" && (
              <Pressable
                style={[styles.subscriptionCard, { backgroundColor: colors.tint + "10", borderColor: colors.tint }]}
                onPress={() => router.push("/subscription" as any)}
              >
                <View style={styles.subscriptionHeader}>
                  <IconSymbol name="creditcard.fill" size={20} color={colors.tint} />
                  <ThemedText style={[styles.subscriptionTitle, { color: colors.tint }]}>
                    Testar Assinatura Premium
                  </ThemedText>
                </View>
                <ThemedText style={[styles.subscriptionText, { color: colors.textSecondary }]}>
                  Acesse a tela de planos para testar o fluxo de pagamento Stripe.
                </ThemedText>
                <ThemedText style={[styles.subscriptionCta, { color: colors.tint }]}>
                  Ver planos →
                </ThemedText>
              </Pressable>
            )}

            {/* App Info */}
            <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
              <View style={styles.infoHeader}>
                <IconSymbol name="wineglass.fill" size={20} color={colors.tint} />
                <ThemedText style={styles.infoTitle}>Sobre o Vale o Vinho</ThemedText>
              </View>
              <ThemedText style={[styles.infoText, { color: colors.textSecondary }]}>
                O Vale o Vinho é um guia de vinhos com curadoria exclusiva. Todas as avaliações são feitas por nosso curador especializado, ajudando você a economizar tempo e dinheiro comprando apenas vinhos que valem a pena.
              </ThemedText>
            </View>

            {/* Logout Button */}
            <Pressable
              style={[styles.logoutButton, { borderColor: colors.error }]}
              onPress={logout}
            >
              <ThemedText style={[styles.logoutButtonText, { color: colors.error }]}>
                Sair da conta
              </ThemedText>
            </Pressable>
          </>
        ) : (
          <>
            {/* Login Prompt */}
            <View style={[styles.loginCard, { backgroundColor: colors.card }]}>
              <IconSymbol name="person.fill" size={64} color={colors.textDisabled} />
              
              <ThemedText type="subtitle" style={styles.loginTitle}>
                Faça login
              </ThemedText>
              
              <ThemedText style={[styles.loginDescription, { color: colors.textSecondary }]}>
                Faça login para acessar recursos exclusivos como a área de curadoria.
              </ThemedText>

              <Pressable
                style={[styles.loginButton, { backgroundColor: colors.tint }]}
                onPress={handleLogin}
                disabled={isLoggingIn}
              >
                {isLoggingIn ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <ThemedText style={styles.loginButtonText}>Entrar</ThemedText>
                )}
              </Pressable>
            </View>

            {/* App Info */}
            <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
              <View style={styles.infoHeader}>
                <IconSymbol name="wineglass.fill" size={20} color={colors.tint} />
                <ThemedText style={styles.infoTitle}>Sobre o Vale o Vinho</ThemedText>
              </View>
              <ThemedText style={[styles.infoText, { color: colors.textSecondary }]}>
                O Vale o Vinho é um guia de vinhos com curadoria exclusiva. Todas as avaliações são feitas por nosso curador especializado, ajudando você a economizar tempo e dinheiro comprando apenas vinhos que valem a pena.
              </ThemedText>
            </View>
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
  headerTitle: {
    marginBottom: Spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing.xxl,
  },
  userCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    marginBottom: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 40,
  },
  userName: {
    marginBottom: Spacing.xs,
  },
  userEmail: {
    fontSize: 14,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  adminBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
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
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
  },
  logoutButton: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    marginTop: Spacing.md,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
  loginCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    marginBottom: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  loginTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  loginDescription: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: Spacing.lg,
    lineHeight: 22,
  },
  loginButton: {
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    minWidth: 120,
    alignItems: "center",
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    lineHeight: 24,
  },
  subscriptionCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1.5,
    marginBottom: Spacing.md,
  },
  subscriptionHeader: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  subscriptionTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    lineHeight: 22,
  },
  subscriptionText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.xs,
  },
  subscriptionCta: {
    fontSize: 14,
    fontWeight: "600" as const,
    marginTop: Spacing.xs,
  },
});
