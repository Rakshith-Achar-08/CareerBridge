// Centralised API configuration and token handling prepared for future Spring Boot integration.
// In Phase 1 (frontend mock mode), components consume mock services matching these DTO contracts.

export const API_BASE_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL ||
  'http://localhost:8080/api/v1';

const TOKEN_STORAGE_KEY = 'cb_auth_token';

export const tokenStorage = {
  getToken(): string | null {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  },
  setToken(token: string): void {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  },
  clearToken(): void {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  },
};

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = tokenStorage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}
