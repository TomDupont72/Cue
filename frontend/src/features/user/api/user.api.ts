import type { UserDashboardSummaryGetResponse } from "@/features/user/types/user.types";

import { ApiClient } from "@/api/client";

export function userDashboardSummaryGet(): Promise<UserDashboardSummaryGetResponse> {
  return ApiClient("/user/dashboard/summary");
}
