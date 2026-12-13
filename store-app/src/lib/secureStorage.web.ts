const memoryTokens = new Map<string, string>();

const ACCESS_TOKEN_KEY = "snidel_access_token";
const REFRESH_TOKEN_KEY = "snidel_refresh_token";

/**
 * Web storage keeps tokens strictly in memory (never localStorage/sessionStorage)
 * to avoid exposing credentials across browser scripts.
 */
export const secureStorage = {
  async getAccessToken(): Promise<string | null> {
    return memoryTokens.get(ACCESS_TOKEN_KEY) ?? null;
  },

  async setAccessToken(token: string): Promise<void> {
    memoryTokens.set(ACCESS_TOKEN_KEY, token);
  },

  async getRefreshToken(): Promise<string | null> {
    return memoryTokens.get(REFRESH_TOKEN_KEY) ?? null;
  },

  async setRefreshToken(token: string): Promise<void> {
    memoryTokens.set(REFRESH_TOKEN_KEY, token);
  },

  async clearTokens(): Promise<void> {
    memoryTokens.delete(ACCESS_TOKEN_KEY);
    memoryTokens.delete(REFRESH_TOKEN_KEY);
  },
};
