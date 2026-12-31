export interface SendChatMessagePayload {
  message: string;
  sessionId?: string;
}

export interface ChatProvider {
  id: string;
  name: string;
  bio: string | null;
  experienceYears: number;
  serviceArea: string | null;
  services: string[];
  todaysAvailability: string[];
}

export interface ChatReplyData {
  sessionId: string;
  answer: string;
  providers: ChatProvider[];
}

export interface ChatApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: ChatReplyData;
}
