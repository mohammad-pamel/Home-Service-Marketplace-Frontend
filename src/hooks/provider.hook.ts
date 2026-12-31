
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
    addProviderService,
  completeWorkLog,
  createEstimate,
  createMyAvailability,
  createProviderProfile,
  createWorkLog,
  deleteMyAvailability,
  deleteWorkLog,
  getAvailableServices,
  getBookingDetails,
  getEstimateDetails,
  getMyAssignments,
  getMyAvailability,
  getMyBookings,
  getMyEstimates,
  getMyProviderPayments,
  getMyProviderProfile,
  getMyProviderServices,
  getMyWorkLogs,
  getProviderReviews,
  getWorkLogsByBooking,
  removeProviderService,
  updateEstimate,
  updateMyAssignmentStatus,
  updateMyAvailability,
  updateProviderProfile,
  updateProviderService,
  updateWorkLog,
} from "@/api/provider.api";

import type { CreateProviderServicePayload, ProviderProfilePayload, UpdateProviderServicePayload } from "@/types/provider.type";
import { CreateAvailabilityPayload, CreateEstimatePayload, UpdateAvailabilityPayload, UpdateEstimatePayload, UpdateWorkLogPayload } from "@/types";
import { uploadMyProfileImage } from "@/api";

const PROVIDER_PROFILE_KEY = ["provider-profile"];

export const useMyProviderProfile = () => {
  return useQuery({
    queryKey: PROVIDER_PROFILE_KEY,
    queryFn: getMyProviderProfile,
    retry: false,
  });
};

export const useCreateProviderProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProviderProfilePayload) =>
      createProviderProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PROVIDER_PROFILE_KEY,
      });
    },
  });
};

export const useUpdateProviderProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProviderProfilePayload) =>
      updateProviderProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PROVIDER_PROFILE_KEY,
      });
    },
  });
};

export function useUploadProviderProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadMyProfileImage,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["provider-profile"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["customer-profile"],
        }),
      ]);
    },
  });
}

export const useMyAssignments = () => {
  return useQuery({
    queryKey: ["provider-assignments"],
    queryFn: getMyAssignments,
    retry: 1,
    refetchOnMount: "always",
  });
};

export const useUpdateMyAssignmentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assignmentId,
      status,
    }: {
      assignmentId: string;
      status: "ACCEPTED" | "REJECTED";
    }) => updateMyAssignmentStatus(assignmentId, status),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-assignments"],
      });
    },
  });
};

const PROVIDER_SERVICES_KEY = ["provider-services"];

export const useMyProviderServices = () => {
  return useQuery({
    queryKey: PROVIDER_SERVICES_KEY,
    queryFn: getMyProviderServices,
    retry: false,
  });
};

export const useAddProviderService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProviderServicePayload) =>
      addProviderService(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PROVIDER_SERVICES_KEY,
      });
    },
  });
};

export const useUpdateProviderService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      serviceId,
      payload,
    }: {
      serviceId: string;
      payload: UpdateProviderServicePayload;
    }) => updateProviderService(serviceId, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PROVIDER_SERVICES_KEY,
      });
    },
  });
};

export const useRemoveProviderService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (serviceId: string) =>
      removeProviderService(serviceId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PROVIDER_SERVICES_KEY,
      });
    },
  });
};

export const useAvailableServices = () => {
  return useQuery({
    queryKey: ["available-services"],
    queryFn: getAvailableServices,
    retry: false,
  });
};

export const useMyAvailability = () => {
  return useQuery({
    queryKey: ["provider-availability"],
    queryFn: getMyAvailability,
    retry: false,
  });
};

export const useCreateAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAvailabilityPayload) =>
      createMyAvailability(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-availability"],
      });
    },
  });
};

export const useUpdateAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAvailabilityPayload;
    }) => updateMyAvailability(id, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-availability"],
      });
    },
  });
};

export const useDeleteAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteMyAvailability(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-availability"],
      });
    },
  });
};

export const useMyBookings = () => {
  return useQuery({
    queryKey: ["provider-bookings"],
    queryFn: getMyBookings,
    retry: false,
  });
};

export const useBookingDetails = (id: string) => {
  return useQuery({
    queryKey: ["provider-booking", id],
    queryFn: () => getBookingDetails(id),
    enabled: !!id,
    retry: false,
  });
};

export const useMyEstimates = () => {
  return useQuery({
    queryKey: ["provider-estimates"],
    queryFn: getMyEstimates,
    retry: false,
  });
};

export const useEstimateDetails = (id: string) => {
  return useQuery({
    queryKey: ["provider-estimate", id],
    queryFn: () => getEstimateDetails(id),
    enabled: !!id,
    retry: false,
  });
};

export const useCreateEstimate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateEstimatePayload) =>
      createEstimate(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-estimates"],
      });
    },
  });
};

export const useUpdateEstimate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateEstimatePayload;
    }) => updateEstimate(id, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["provider-estimates"],
      });

      queryClient.invalidateQueries({
        queryKey: ["provider-estimate", variables.id],
      });
    },
  });
};

export function useMyWorkLogs() {
  return useQuery({
    queryKey: ["provider-work-logs"],
    queryFn: getMyWorkLogs,
  });
}

export function useWorkLogsByBooking(bookingId: string) {
  return useQuery({
    queryKey: ["provider-work-logs", bookingId],
    queryFn: () => getWorkLogsByBooking(bookingId),
    enabled: !!bookingId,
  });
}

export function useCreateWorkLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createWorkLog,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-work-logs"],
      });
      queryClient.invalidateQueries({
        queryKey: ["provider-bookings"],
      });
    },
  });
}

export function useUpdateWorkLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateWorkLogPayload;
    }) => updateWorkLog(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-work-logs"],
      });
    },
  });
}

export function useDeleteWorkLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteWorkLog,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-work-logs"],
      });
    },
  });
}

export function useCompleteWorkLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeWorkLog,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["provider-work-logs"],
      });
      queryClient.invalidateQueries({
        queryKey: ["provider-bookings"],
      });
    },
  });
}

export function useProviderReviews(providerId: string) {
  return useQuery({
    queryKey: ["provider-reviews", providerId],
    queryFn: () => getProviderReviews(providerId),
    enabled: !!providerId,
  });
}

export function useMyProviderPayments() {
  return useQuery({
    queryKey: ["provider-payments"],
    queryFn: getMyProviderPayments,
  });
}