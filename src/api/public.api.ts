import apiClient from "@/lib/apiClient";
import type { ChatApiResponse, SendChatMessagePayload } from "@/types";

export function getPublicCategories() {
  return apiClient("/categories");
}

export function getPublicServices(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: "active";
}) {
  return apiClient("/services", {
    query: params,
  });
}

export function getPublicServiceDetails(serviceId: string) {
  return apiClient(`/services/${serviceId}`);
}

export function sendChatMessage(payload: SendChatMessagePayload) {
  return apiClient<ChatApiResponse>("/chat", {
    method: "POST",
    body: payload,
    retry: false,
    timeout: 90_000,
  });
}