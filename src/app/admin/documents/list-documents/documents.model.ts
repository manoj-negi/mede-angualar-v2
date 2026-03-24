import { formatDate } from '@angular/common';

export class Document {
  document_id: number;
  document_title: string;
  document_description: string;
  document_file_name: string;
  document_file_path: string;
  creation_datetime: string;
  updation_datetime: string;
  created_by: number;
  updated_by: number;
  company_id: number;
  is_generic: number;
  is_active: number;
  is_company_specific: number;
  is_delete: number;
  document_type: number;
  is_signed: number;
  document_tags: any[]; // Replace with a specific type if you have it
  document_departments: DocumentDepartment[];
  user_roles: any[]; // Replace with a specific type if you have it

  constructor(document: Partial<Document> = {}) {
    this.document_id = document.document_id ?? this.getRandomID();
    this.document_title = document.document_title ?? '';
    this.document_description = document.document_description ?? '';
    this.document_file_name = document.document_file_name ?? '';
    this.document_file_path = document.document_file_path ?? '';
    this.creation_datetime =
      document.creation_datetime ?? formatDate(new Date(), 'yyyy-MM-ddTHH:mm:ss', 'en');
    this.updation_datetime =
      document.updation_datetime ?? formatDate(new Date(), 'yyyy-MM-ddTHH:mm:ss', 'en');
    this.created_by = document.created_by ?? 0;
    this.updated_by = document.updated_by ?? 0;
    this.company_id = document.company_id ?? 0;
    this.is_generic = document.is_generic ?? 0;
    this.is_active = document.is_active ?? 1;
    this.is_company_specific = document.is_company_specific ?? 0;
    this.is_delete = document.is_delete ?? 0;
    this.document_type = document.document_type ?? 1;
    this.is_signed = document.is_signed ?? 0;
    this.document_tags = document.document_tags ?? [];
    this.document_departments = document.document_departments ?? [];
    this.user_roles = document.user_roles ?? [];
  }

  private getRandomID(): number {
    const S4 = () => ((1 + Math.random()) * 0x10000) | 0;
    return S4() + S4();
  }
}
export interface DocumentDepartment {
  document_id: number;
  department_id: number;
  department_name: string;
}
// API response shape
export interface DocumentResponse {
  status_code: number;
  message: string;
  data: Document[];
}
