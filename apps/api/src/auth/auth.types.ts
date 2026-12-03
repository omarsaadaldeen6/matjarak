import type { PlatformRole } from "@matjarak/shared";

export interface AuthContext {
  userId: string;
  sessionId: string;
  email: string;
  fullName: string;
  platformRole: PlatformRole;
  emailVerified: boolean;
}

export interface StoreAccessContext {
  storeId: string;
  role: string;
  grants: string[];
  permissions: string[];
  storeName: string;
}