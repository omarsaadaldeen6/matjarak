import type { Permission, StoreRole } from "./permissions";

export type PlatformRole = "USER" | "SUPER_ADMIN";
export type UserLocale = "ar" | "en";

export interface UserDto {
  id: string;
  email: string;
  fullName: string;
  emailVerifiedAt: string | null;
  platformRole: PlatformRole;
  locale: UserLocale;
  createdAt: string;
}

export interface StoreSummaryDto {
  id: string;
  name: string;
  slug: string;
  currency: string;
  timezone: string;
  status: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
  createdAt: string;
}

export interface StoreDto extends StoreSummaryDto {
  phone: string | null;
  address: string | null;
  invoicePrefix: string;
  lowStockThreshold: number;
  language: UserLocale;
  memberCount: number;
}

export interface MembershipDto {
  id: string;
  storeId: string;
  role: StoreRole;
  grants: string[];
  effectivePermissions: Permission[];
  isActive: boolean;
  joinedAt: string;
  store: StoreSummaryDto;
}

export interface SessionResponseDto {
  accessToken: string;
  refreshToken: string;
  user: UserDto;
  memberships: MembershipDto[];
}

export interface MeResponseDto {
  user: UserDto;
  memberships: MembershipDto[];
}

export interface MemberDto {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  role: StoreRole;
  grants: Permission[];
  effectivePermissions: Permission[];
  isActive: boolean;
  joinedAt: string;
}

export interface InvitationDto {
  id: string;
  email: string;
  role: StoreRole;
  permissions: Permission[];
  expiresAt: string;
  acceptedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface StoreOverviewDto {
  store: StoreDto;
  stats: {
    members: number;
    products: number;
    customers: number;
    ordersToday: number;
  };
  setup: {
    storeCreated: boolean;
    emailVerified: boolean;
    hasTeam: boolean;
  };
}

export interface AuditActivityDto {
  id: string;
  action: string;
  actorName: string | null;
  actorRole: string | null;
  createdAt: string;
}

export interface CategoryDto {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOverviewDto {
  counts: {
    users: number;
    stores: number;
    verifiedUsers: number;
    activeSessions: number;
  };
  recentStores: { id: string; name: string; slug: string; createdAt: string; ownerName: string | null }[];
  recentUsers: { id: string; fullName: string; email: string; createdAt: string }[];
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    requestId?: string;
    details?: { field: string; message: string }[];
  };
}