import * as ReactNative from "react-native";

const env = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? "",
};

export const API_BASE_URL = env.apiBaseUrl;

/**
 * Get the API base URL.
 * Priority: EXPO_PUBLIC_API_BASE_URL env var → hardcoded production URL
 */
export function getApiBaseUrl(): string {
  // If API_BASE_URL is set via env var, use it
  if (API_BASE_URL) {
    return API_BASE_URL.replace(/\/$/, "");
  }

  // Fallback hardcoded for production deployment
  if (ReactNative.Platform.OS === "web") {
    return "https://serene-tranquility-production-2085.up.railway.app";
  }

  // On native dev, derive from current hostname by replacing port 8081 with 3000
  if (typeof window !== "undefined" && window.location) {
    const { protocol, hostname } = window.location;
    const apiHostname = hostname.replace(/^8081-/, "3000-");
    if (apiHostname !== hostname) {
      return `${protocol}//${apiHostname}`;
    }
  }

  return "";
}

export const SESSION_TOKEN_KEY = "app_session_token";
export const USER_INFO_KEY = "manus-runtime-user-info";

/**
 * Get the Google OAuth login URL.
 * Redirects to the backend which handles the Google OAuth flow.
 */
export const getLoginUrl = () => {
  const baseUrl = getApiBaseUrl();
  return `${baseUrl}/api/oauth/google`;
};
