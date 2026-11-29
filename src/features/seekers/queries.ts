import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import type { SeekerProfileInput } from "./schema";
import { getMyProfile, listCandidatePool, saveMyProfile } from "./server";

export const seekersKeys = {
  all: ["seekers"] as const,
  mine: () => [...seekersKeys.all, "mine"] as const,
  pool: () => [...seekersKeys.all, "pool"] as const,
};

export function myProfileQuery() {
  return queryOptions({
    queryKey: seekersKeys.mine(),
    queryFn: () => getMyProfile(),
  });
}

export function candidatePoolQuery() {
  return queryOptions({
    queryKey: seekersKeys.pool(),
    queryFn: () => listCandidatePool(),
  });
}

export function useSaveMyProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SeekerProfileInput) => saveMyProfile({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seekersKeys.all });
      toastSuccess("Profile saved — your matches are updated");
    },
    onError: (err) => toastError(err, "Failed to save profile"),
  });
}
