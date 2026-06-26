export type ContractStatus = "ACTIVE" | "EXPIRING" | "INACTIVE";

export interface Document {
  name: string;
  type: string;
  signedDate: string;
}

export interface Contract {
  id: number;
  type: string;
  meterCount: number;
  amendments: number;
  status: ContractStatus;
  startDate: string;
  endDate: string;
  documents: Document[];
}
``