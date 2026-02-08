export type Role = "admin" | "trainer" | "student";

export type OrgRole = "org_admin" | "manager" | "member";

export type EnrollmentSource = "purchase" | "code" | "seat" | "admin_grant";

export type ContentStatus = "draft" | "review" | "published" | "archived";

export type NotificationType =
  | "discussion_reply"
  | "reminder"
  | "recert_due"
  | "system";

export type CertificateState = "active" | "expired" | "superseded";

export type LessonType = "video" | "text" | "quiz" | "download";

export type PurchaseStatus = "open" | "paid" | "failed" | "refunded";

export type EnrollmentStatus = "pending" | "active" | "revoked";

export interface Profile {
  id: string;
  full_name: string | null;
  member_code: string;
  role: Role;
  organization_id: string | null;
  two_factor_enabled: boolean;
}

export interface AuthContext {
  userId: string;
  email: string | null;
  profile: Profile;
}

export interface CertificateEligibility {
  isComplete: boolean;
  quizPassed: boolean;
  eligibleAt: string | null;
}

export interface ApiKeyContext {
  id: string;
  organizationId: string | null;
  scopes: string[];
}
