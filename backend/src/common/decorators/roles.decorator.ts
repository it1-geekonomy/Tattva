import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../enums/user-role.enum';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: (UserRole | string)[]) =>
  SetMetadata(ROLES_KEY, roles);

export const CONTENT_MANAGER_ROLES: UserRole[] = [
  UserRole.ADMIN,
  UserRole.CONTENT_MANAGER,
];

/**
 * Grants access to Admin and Content Manager roles across CMS and lead endpoints.
 */
export const CmsRoles = () => Roles(...CONTENT_MANAGER_ROLES);
