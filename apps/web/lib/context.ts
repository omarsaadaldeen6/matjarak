import { cache } from "react";
import type { MeResponseDto, MembershipDto, StoreOverviewDto, UserDto } from "@matjarak/shared";
import { apiFetch } from "./api";
import { getActiveStoreId } from "./session";

export const getMe = cache(async (): Promise<MeResponseDto> => {
  return apiFetch<MeResponseDto>("/auth/me");
});

export interface DashboardContext {
  me: MeResponseDto;
  user: UserDto;
  membership: MembershipDto | null;
  memberships: MembershipDto[];
}

export const getDashboardContext = cache(async (): Promise<DashboardContext> => {
  const me = await getMe();
  const preferred = await getActiveStoreId();
  const membership =
    me.memberships.find((item) => item.storeId === preferred) ?? me.memberships[0] ?? null;
  return { me, user: me.user, membership, memberships: me.memberships };
});

export const getStoreOverview = cache(async (storeId: string): Promise<StoreOverviewDto> => {
  return apiFetch<StoreOverviewDto>(`/stores/${storeId}/overview`);
});
