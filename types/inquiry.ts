export type InquiryStatus =
  | "New"
  | "Contacted"
  | "In Progress"
  | "Completed"
  | "Rejected";

export interface InquiryItem {
  _id: string;
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  projectType: string;
  description: string;
  technologies: string[];
  budget?: string;
  deadline?: string;
  status: InquiryStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface InquiryFormInput {
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  projectType: string;
  description: string;
  technologies?: string[];
  budget?: string;
  deadline?: string;
}

export interface InquiriesApiResponse {
  success: boolean;
  total?: number;
  message?: string;
  data: InquiryItem[];
}
