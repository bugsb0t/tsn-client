export interface ReportReading {
  id: string;

  userId: string;
  fullName: string;
  accountNumber: string;

  meterId: string;
  serialNumber: string | null;
  serviceType: string;

  readingValue: number;

  readingDate: string; // ISO
  createdAt: string;
}