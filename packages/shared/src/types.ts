export type AccessRequestStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'expired';

export type JanusMaterialization =
  | {
      type: 'bind_resource';
      janusTenantId: string;
      resourceType: string;
      resourceId: string;
      roleSlugs: string[];
    }
  | {
      type: 'add_member_role';
      janusTenantId: string;
      email: string;
      roleSlug: string;
    }
  | { type: 'none' };

export interface AccessRequestDto {
  id: string;
  tenantId: string;
  requesterUserId: string;
  requesterEmail: string;
  resourceType: string;
  resourceId: string;
  action: string;
  reason: string | null;
  status: AccessRequestStatus;
  approverUserId: string | null;
  approverEmail: string | null;
  decidedAt: string | null;
  expiresAt: string | null;
  janusMaterialization: JanusMaterialization | null;
  janusAppliedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccessRequestParams {
  tenantId: string;
  resourceType: string;
  resourceId: string;
  action?: string;
  reason?: string;
  expiresAt?: string;
  janusMaterialization?: JanusMaterialization;
}
