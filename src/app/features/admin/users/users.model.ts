export interface User {
  id: string;
  accountNumber: string;
  fullName: string;
  address: string;  
  email: string | null;
  phone: string | null;
  isAdmin: boolean;
}

export interface AdminUser extends User {
  isActive: boolean;
  createdAt: string;
}

export type ModalMode = 'create' | 'edit' | null;