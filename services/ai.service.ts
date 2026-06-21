import { apiClient } from './api.client';

interface ChatResponse {
  status: string;
  statusCode: number;
  message: string;
  data: {
    reply: string; // La respuesta generada por el LLM / Vector DB
  };
}

export const sendChatMessage = async (message: string): Promise<ChatResponse> => {
  const response = await apiClient.post<ChatResponse>('/module/ai/chat-rag', {
    message, // Campo requerido por tu backend
  });
  return response.data;
};