export interface AdminUser {
  id: string;
  username: string;
  displayName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdminUserRequest {
  username: string;
  password: string;
  displayName: string;
}

export interface UpdateAdminUserRequest {
  username?: string;
  password?: string;
  displayName?: string;
  isActive?: boolean;
}
