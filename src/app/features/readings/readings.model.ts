export interface Reading {
  id: string;
  readingValue: number;
  consumption: number | null;
  readingDate: string;
  meterId: string;
  serialNumber: string;
  serviceType: string;
  createdAt: Date
}

export interface CreateReadingDto {
  meterId: string;
  readingValue: number;
  readingDate: Date;  
}

export interface ReadingsMeter {
  id: string;
  serialNumber: string;
  serviceType: string; 
  startDay: number;
  endDay: number;
}