export type ChequeStatus = "EN_COURS" | "PAYE" | "IMPAYE" | "TRANSMIS";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface Bank {
  id: string;
  name: string;
  swift?: string;
  city?: string;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
}

export interface Attachment {
  id: string;
  filename: string;
  url: string;
  uploadedAt: string;
}

export interface Cheque {
  id: string;
  number: string;
  clientId: string;
  bankId: string;
  amount: number;
  issueDate: string;
  dueDate: string;
  status: ChequeStatus;
  unpaidReason?: string;
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardKpis {
  totalInProgress: number;
  totalAmountInProgress: number;
  unpaidRate: number;
  statusBreakdown: Record<ChequeStatus, number>;
}

export interface DashboardAlerts {
  overdue: Cheque[];
  dueSoon: Cheque[];
}
