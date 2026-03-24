export interface Document {
  id: string;
  title: string;
  description: string;
  fileType: string;
  fileName: string;
  status: string;
  tags: string[];
  department: string;
  role: string;
  isActive: boolean;
}
