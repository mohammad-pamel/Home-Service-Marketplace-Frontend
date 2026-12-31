
import apiClient from "@/lib/apiClient";
import { Availability, Booking, CreateAvailabilityPayload, CreateEstimatePayload, CreateWorkLogPayload, Estimate, PaginatedResponse, Payment, Review, Service, UpdateAvailabilityPayload, UpdateEstimatePayload, UpdateWorkLogPayload, WorkLog } from "@/types";
import type {
    Assignment,
  CreateProviderServicePayload,
  ProviderProfile,
  ProviderProfilePayload,
  ProviderService,
  UpdateProviderServicePayload,
} from "@/types/provider.type";

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const getMyProviderProfile = async (): Promise<ProviderProfile> => {
  const response = await apiClient<ApiResponse<ProviderProfile>>(
    "/providers/profile",
    {
      method: "GET",
    },
  );

  return response.data;
};

export const createProviderProfile = async (
  payload: ProviderProfilePayload,
): Promise<ProviderProfile> => {
  const response = await apiClient<ApiResponse<ProviderProfile>>(
    "/providers/profile",
    {
      method: "POST",
      body: payload,
    },
  );

  return response.data;
};

export const updateProviderProfile = async (
  payload: ProviderProfilePayload,
): Promise<ProviderProfile> => {
  const response = await apiClient<ApiResponse<ProviderProfile>>(
    "/providers/profile",
    {
      method: "PATCH",
      body: payload,
    },
  );

  return response.data;
};

export function getMyAssignments() {
  return apiClient<ApiResponse<Assignment[]>>(
    "/assignments/my-assignments",
  );
}

export function updateMyAssignmentStatus(
  assignmentId: string,
  status: "ACCEPTED" | "REJECTED",
) {
  return apiClient<ApiResponse<Assignment>>(
    `/assignments/${assignmentId}/status`,
    {
      method: "PATCH",
      body: { status },
    },
  );
}

export function getMyProviderServices() {
  return apiClient<ApiResponse<ProviderService[]>>(
    "/provider-services/my-services",
  );
}

export function addProviderService(
  payload: CreateProviderServicePayload,
) {
  return apiClient<ApiResponse<ProviderService>>(
    "/provider-services",
    {
      method: "POST",
      body: payload,
    },
  );
}

export function updateProviderService(
  serviceId: string,
  payload: UpdateProviderServicePayload,
) {
  return apiClient<ApiResponse<ProviderService>>(
    `/provider-services/${serviceId}`,
    {
      method: "PATCH",
      body: payload,
    },
  );
}

export function removeProviderService(serviceId: string) {
  return apiClient<ApiResponse<null>>(
    `/provider-services/${serviceId}`,
    {
      method: "DELETE",
    },
  );
}

export function getAvailableServices() {
  return apiClient<ApiResponse<PaginatedResponse<Service>>>(
    "/services?status=active&limit=100",
  );
}

export function getMyAvailability() {
  return apiClient<ApiResponse<Availability[]>>(
    "/availability/my-availability",
    {
      method: "GET",
    },
  );
}

export function createMyAvailability(
  payload: CreateAvailabilityPayload,
) {
  return apiClient<ApiResponse<Availability>>("/availability", {
    method: "POST",
    body: payload,
  });
}

export function updateMyAvailability(
  id: string,
  payload: UpdateAvailabilityPayload,
) {
  return apiClient<ApiResponse<Availability>>(`/availability/${id}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteMyAvailability(id: string) {
  return apiClient<ApiResponse<null>>(`/availability/${id}`, {
    method: "DELETE",
  });
}

export function getMyBookings() {
  return apiClient<ApiResponse<Booking[]>>(
    "/bookings/my-bookings",
    {
      method: "GET",
    },
  );
}

export function getBookingDetails(id: string) {
  return apiClient<ApiResponse<Booking>>(`/bookings/${id}`, {
    method: "GET",
  });
}

export function getMyEstimates() {
  return apiClient<ApiResponse<Estimate[]>>("/estimates/provider", {
    method: "GET",
  });
}

export function getEstimateDetails(id: string) {
  return apiClient<ApiResponse<Estimate>>(`/estimates/${id}`, {
    method: "GET",
  });
}

export function createEstimate(payload: CreateEstimatePayload) {
  return apiClient<ApiResponse<Estimate>>("/estimates", {
    method: "POST",
    body: payload,
  });
}

export function updateEstimate(
  id: string,
  payload: UpdateEstimatePayload,
) {
  return apiClient<ApiResponse<Estimate>>(`/estimates/${id}`, {
    method: "PATCH",
    body: payload,
  });
}

export function getMyWorkLogs() {
  return apiClient<ApiResponse<WorkLog[]>>(
    "/work-logs/my-logs",
    {
      method: "GET",
    }
  );
}

export function getWorkLogsByBooking(bookingId: string) {
  return apiClient<ApiResponse<WorkLog[]>>(
    `/work-logs/booking/${bookingId}`,
    {
      method: "GET",
    }
  );
}

export function createWorkLog(payload: CreateWorkLogPayload) {
  return apiClient<ApiResponse<WorkLog>>(
    "/work-logs",
    {
      method: "POST",
      body: payload,
    }
  );
}

export function updateWorkLog(
  id: string,
  payload: UpdateWorkLogPayload
) {
  return apiClient<ApiResponse<WorkLog>>(
    `/work-logs/${id}`,
    {
      method: "PATCH",
      body: payload,
    }
  );
}

export function deleteWorkLog(id: string) {
  return apiClient<ApiResponse<null>>(
    `/work-logs/${id}`,
    {
      method: "DELETE",
    }
  );
}

export function completeWorkLog(id: string) {
  return apiClient<ApiResponse<WorkLog>>(
    `/work-logs/${id}/complete`,
    {
      method: "PATCH",
    }
  );
}

export function getProviderReviews(providerId: string) {
  return apiClient<ApiResponse<Review[]>>(
    `/reviews/provider/${providerId}`,
    {
      method: "GET",
    }
  );
}

export function getMyProviderPayments() {
  return apiClient<ApiResponse<Payment[]>>(
    "/payments/provider/my-payments",
    {
      method: "GET",
    }
  );
}