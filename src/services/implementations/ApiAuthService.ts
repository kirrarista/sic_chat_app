import type {
  AuthService,
  RegisterRequest,
  User,
  AuthServiceConfig,
} from '@/types';
import TokenManager from '@/services/TokenManager';

/**
 * API-based implementation of AuthService
 * Uses fetch for HTTP requests
 */
export class ApiAuthService implements AuthService {
  private baseUrl: string;
  private tokenManager: TokenManager;

  constructor(config: AuthServiceConfig) {
    this.baseUrl = config.baseUrl || 'http://localhost:3000';
    this.tokenManager = TokenManager.getInstance();
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // Implement the makeRequest helper method
    // This should:
    // 1. Construct the full URL using this.baseUrl and endpoint
    const url = `${this.baseUrl}${endpoint}`;
    // 2. Get the token using this.tokenManager.getToken()
    const token = this.tokenManager.getToken();
    // 3. Set up default headers including 'Content-Type': 'application/json'
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    // 4. Add Authorization header with Bearer token if token exists
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    // 5. Make the fetch request with the provided options
    const response = await fetch(url, {
      method: options.method ?? 'GET',
      headers: {
        ...headers,
        ...(options.headers ?? {})
      },
      credentials: 'include',
      body: options.body ?? null,
    });
    // 6. Handle non-ok responses by throwing an error with status and message
    if (!response.ok) {
      const errorData = await response.json();
      const errorMessage = errorData.error || errorData.errors?.[0] || response.statusText;
      throw new Error(`Request failed: ${response.status}. ${errorMessage}`);
    }
    // 7. Return the parsed JSON response
    const data = await response.json();
    return data as T;
  }

  async login(username: string, password: string): Promise<User> {
    // Implement login method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<{ token: string, user: User }>(`/auth/login`, {
      method: 'POST',
      body: JSON.stringify({
        username,
        password,
      }),
    });
    // 2. Store the token using this.tokenManager.setToken(response.token)
    this.tokenManager.setToken(response.token)
    // 3. Return the user object
    return response.user;
    // See API_SPECIFICATION.md for endpoint details
  }

  async register(userData: RegisterRequest): Promise<User> {
    // Implement register method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<{ token: string, user: User }>(`/auth/register`, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    // 2. Store the token using this.tokenManager.setToken(response.token)
    this.tokenManager.setToken(response.token);
    // 3. Return the user object
    return response.user;
    // See API_SPECIFICATION.md for endpoint details
  }

  async logout(): Promise<void> {
    // Implement logout method
    // This should:
    // 1. Make a request to the appropriate endpoint
    try {
      await this.makeRequest<void>(`/auth/logout`, {
        method: 'POST',
      });
    } catch {
      // Left intentionally empty
    }
    // 2. Handle errors gracefully (continue with logout even if API call fails)
    // 3. Clear the token using this.tokenManager.clearToken()
    this.tokenManager.clearToken();
    // See API_SPECIFICATION.md for endpoint details
  }

  async refreshToken(): Promise<User> {
    // Implement refreshToken method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<{ token: string, user: User }>(`/auth/refresh`, {
      method: 'POST',
    });
    // 3. Update the stored token using this.tokenManager.setToken(response.token)
    this.tokenManager.setToken(response.token)
    // 4. Return the user object
    return response.user;
    // See API_SPECIFICATION.md for endpoint details
  }

  async getCurrentUser(): Promise<User | null> {
    // Implement getCurrentUser method
    // This should:
    try {
      // 1. Make a request to the appropriate endpoint
      const response = await this.makeRequest<User | null>(`/auth/me`);
      // 2. Return the user object if successful
      if (response) {
        return response;
      }
    } catch {
      // Left intentionally empty
    }
    // 3. If the request fails (e.g., session invalid), clear the token and return null
    this.tokenManager.clearToken();
    return null;
    // See API_SPECIFICATION.md for endpoint details
  }
}
