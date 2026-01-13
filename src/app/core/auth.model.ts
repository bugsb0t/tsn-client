export interface LoginRequest {
  accountNumber: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  id: string;
  fullName: string;
  accountNumber: string;
  address:  string;
  email: string | null;
  phone:  string | null;
  isAdmin: boolean;
}