import type { ChatService } from '@/types';
import type {
  Conversation,
  CreateConversationRequest,
  UpdateConversationRequest,
  Message,
  SendMessageRequest,
  ExpertProfile,
  ExpertQueue,
  ExpertAssignment,
  UpdateExpertProfileRequest,
} from '@/types';
import TokenManager from '@/services/TokenManager';

interface ApiChatServiceConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
}

/**
 * API implementation of ChatService for production use
 * Uses fetch for HTTP requests
 */
export class ApiChatService implements ChatService {
  private baseUrl: string;
  private tokenManager: TokenManager;

  constructor(config: ApiChatServiceConfig) {
    this.baseUrl = config.baseUrl;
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

  // Conversations
  async getConversations(): Promise<Conversation[]> {
    // Implement getConversations method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<Conversation[]>('/conversations');
    // 2. Return the array of conversations
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }

  async getConversation(_id: string): Promise<Conversation> {
    // Implement getConversation method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<Conversation>(`/conversations/${_id}`);
    // 2. Return the conversation object
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }

  async createConversation(
    request: CreateConversationRequest
  ): Promise<Conversation> {
    // Implement createConversation method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<Conversation>(`/conversations`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
    // 2. Return the created conversation object
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }

  async updateConversation(
    id: string,
    request: UpdateConversationRequest
  ): Promise<Conversation> {
    // SKIP, not currently used by application

    throw new Error('updateConversation method not implemented');
  }

  async deleteConversation(id: string): Promise<void> {
    // SKIP, not currently used by application

    throw new Error('deleteConversation method not implemented');
  }

  // Messages
  async getMessages(conversationId: string): Promise<Message[]> {
    // Implement getMessages method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<Message[]>(`/conversations/${conversationId}/messages`);
    // 2. Return the array of messages
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }

  async sendMessage(request: SendMessageRequest): Promise<Message> {
    // Implement sendMessage method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<Message>(`/messages`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
    // 2. Return the created message object
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    // SKIP, not currently used by application

    throw new Error('markMessageAsRead method not implemented');
  }

  // Expert-specific operations
  async getExpertQueue(): Promise<ExpertQueue> {
    // Implement getExpertQueue method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<ExpertQueue>(`/expert/queue`);
    // 2. Return the expert queue object with waitingConversations and assignedConversations
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }

  async claimConversation(conversationId: string): Promise<void> {
    // Implement claimConversation method
    // This should:
    // 1. Make a request to the appropriate endpoint
    await this.makeRequest<void>(`/expert/conversations/${conversationId}/claim`, {
      method: 'POST',
    });
    // 2. Return void (no response body expected)
    // See API_SPECIFICATION.md for endpoint details
  }

  async unclaimConversation(conversationId: string): Promise<void> {
    // Implement unclaimConversation method
    // This should:
    // 1. Make a request to the appropriate endpoint
    await this.makeRequest<void>(`/expert/conversations/${conversationId}/unclaim`, {
      method: 'POST',
    });
    // 2. Return void (no response body expected)
    // See API_SPECIFICATION.md for endpoint details
  }

  async getExpertProfile(): Promise<ExpertProfile> {
    // Implement getExpertProfile method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<ExpertProfile>(`/expert/profile`);
    // 2. Return the expert profile object
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }

  async updateExpertProfile(
    request: UpdateExpertProfileRequest
  ): Promise<ExpertProfile> {
    // Implement updateExpertProfile method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<ExpertProfile>(`/expert/profile`, {
      method: 'PUT',
      body: JSON.stringify(request),
    });
    // 2. Return the updated expert profile object
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }

  async getExpertAssignmentHistory(): Promise<ExpertAssignment[]> {
    // Implement getExpertAssignmentHistory method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<ExpertAssignment[]>(`/expert/assignments/history`);
    // 2. Return the array of expert assignments
    return response;
    // See API_SPECIFICATION.md for endpoint details
  }
}
