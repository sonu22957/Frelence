export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

export interface AuthApiResponse<T = AdminUser> {
  success: boolean;
  message?: string;
  data?: T;
}
