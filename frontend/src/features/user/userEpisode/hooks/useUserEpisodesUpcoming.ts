import { useQuery } from "@tanstack/react-query";

import { userEpisodesUpcomingGet } from "@/features/user/userEpisode/api/userEpisode.api";
import { queryKeys } from "@/lib/queryKeys";

export function useUserEpisodesUpcoming() {
  return useQuery({
    queryKey: queryKeys.userEpisodes.upcoming(),
    queryFn: () => userEpisodesUpcomingGet(),
    staleTime: 5 * 60 * 1000
  });
}
