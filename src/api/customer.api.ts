
import apiClient from "@/lib/apiClient";
import { ApiResponse, CreatePaymentPayload, CreatePaymentResponse, CreateServiceRequestPayload } from "@/types";

export function getMyServiceRequests() {
  return apiClient("/service-requests/my-requests");
}

export function cancelMyServiceRequest(requestId: string) {
  return apiClient(`/service-requests/${requestId}/cancel`, {
    method: "PATCH",
  });
}

export function getMyBookings() {
  return apiClient("/bookings/my-bookings");
}

export function createCustomerBooking(payload: {
  serviceRequestId: string;
  scheduledAt: string;
}) {
  return apiClient("/bookings", {
    method: "POST",
    body: payload,
  });
}

export function getMyEstimates() {
  return apiClient("/estimates/customer");
}

export function approveCustomerEstimate(estimateId: string) {
  return apiClient(`/estimates/${estimateId}/approve`, {
    method: "PATCH",
  });
}

export function rejectCustomerEstimate(estimateId: string) {
  return apiClient(`/estimates/${estimateId}/reject`, {
    method: "PATCH",
  });
}

export function getMyPayments() {
  return apiClient("/payments/my-payments");
}

export function createCustomerPayment(payload: CreatePaymentPayload) {
  return apiClient<ApiResponse<CreatePaymentResponse>>("/payments", {
    method: "POST",
    body: payload,
  });
}

export function getMyReviews() {
  return apiClient("/reviews/my-reviews");
}

export function createCustomerReview(payload: {
  bookingId: string;
  rating: number;
  comment?: string;
}) {
  return apiClient("/reviews", {
    method: "POST",
    body: payload,
  });
}

export function getMyProfile() {
  return apiClient("/auth/me");
}

export function updateMyProfile(payload: {
  name?: string;
  phone?: string;
  imageUrl?: string;
}) {
  return apiClient("/auth/me", {
    method: "PATCH",
    body: payload,
  });
}

export function uploadMyProfileImage(file: File) {
  const formData = new FormData();

  formData.append("profileImage", file);

  return apiClient("/user/profile-image", {
    method: "PATCH",
    body: formData,
  });
}

export async function createServiceRequest(
  payload: CreateServiceRequestPayload,
) {
  return apiClient("/service-requests", {
    method: "POST",
    body: payload,
  });
}