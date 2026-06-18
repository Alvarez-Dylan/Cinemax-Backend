import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'role';

// Uso: @Roles('admin') o @Roles('cliente')
export const Roles = (role: string) => SetMetadata(ROLES_KEY, role);
