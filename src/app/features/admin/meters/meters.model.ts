export interface Meter  {
  id: string;
  serialNumber?: string;  
  userId: string;
  accountNumber: string;
  serviceTypeId: string;
  serviceType: string; 
  installationDate: string;
  nextVerificationDate?: string;
  active: boolean;
}

export type ModalMode = 'create' | 'edit' | null;

export interface MeterServiceType {
  id: string;
  name: string;
}