import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading, isError } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // If there's an error (401), treat it as not authenticated but not loading
  const actuallyLoading = isLoading && !isError;

  return {
    user,
    isLoading: actuallyLoading,
    isAuthenticated: !!user,
  };
}
