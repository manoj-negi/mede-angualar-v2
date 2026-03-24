export class Expertise {
  company_id: number;
  company_name: string;
  expertise_id: number;
  expertise_name: string;
  expertise_description: string;
  is_active: number;
  creation_datetime: string;
  updation_datetime: string;
  created_by: number;
  updated_by: number;
  is_generic: number;

  constructor(expertise: Partial<Expertise> = {}) {
    this.company_id = expertise.company_id ?? 0;
    this.company_name = expertise.company_name ?? '';
    this.expertise_id = expertise.expertise_id ?? 0;
    this.expertise_name = expertise.expertise_name ?? '';
    this.expertise_description = expertise.expertise_description ?? '';
    this.is_active = expertise.is_active ?? 0;
    this.creation_datetime = expertise.creation_datetime ?? '';
    this.updation_datetime = expertise.updation_datetime ?? '';
    this.created_by = expertise.created_by ?? 0;
    this.updated_by = expertise.updated_by ?? 0;
    this.is_generic = expertise.is_generic ?? 0;
  }

  isActive(): boolean {
    return this.is_active === 1;
  }
}

export class Qualification {
  company_id: number;
  company_name: string;
  qualification_id: number;
  qualification_name: string;
  qualification_description: string;
  is_active: number;
  creation_datetime: string;
  updation_datetime: string;
  created_by: number;
  updated_by: number;
  is_generic: number;

  constructor(qualification: Partial<Qualification> = {}) {
    this.company_id = qualification.company_id ?? 0;
    this.company_name = qualification.company_name ?? '';
    this.qualification_id = qualification.qualification_id ?? 0;
    this.qualification_name = qualification.qualification_name ?? '';
    this.qualification_description = qualification.qualification_description ?? '';
    this.is_active = qualification.is_active ?? 0;
    this.creation_datetime = qualification.creation_datetime ?? '';
    this.updation_datetime = qualification.updation_datetime ?? '';
    this.created_by = qualification.created_by ?? 0;
    this.updated_by = qualification.updated_by ?? 0;
    this.is_generic = qualification.is_generic ?? 0;
  }

  isActive(): boolean {
    return this.is_active === 1;
  }
}

export class Certification {
  company_id: number;
  company_name: string;
  certification_id: number;
  certification_name: string;
  certification_description: string;
  is_active: number;
  creation_datetime: string;
  updation_datetime: string;
  created_by: number;
  updated_by: number;
  is_generic: number;

  constructor(certification: Partial<Certification> = {}) {
    this.company_id = certification.company_id ?? 0;
    this.company_name = certification.company_name ?? '';
    // Map from API field name (certificate_id) to model field name (certification_id)
    this.certification_id = certification.certification_id ?? (certification as any).certificate_id ?? 0;
    // Map from API field names (certificate_name) to model field names (certification_name)
    this.certification_name = certification.certification_name ?? (certification as any).certificate_name ?? '';
    this.certification_description = certification.certification_description ?? (certification as any).certificate_description ?? '';
    this.is_active = certification.is_active ?? 0;
    this.creation_datetime = certification.creation_datetime ?? '';
    this.updation_datetime = certification.updation_datetime ?? '';
    this.created_by = certification.created_by ?? 0;
    this.updated_by = certification.updated_by ?? 0;
    this.is_generic = certification.is_generic ?? 0;
  }

  isActive(): boolean {
    return this.is_active === 1;
  }
}

export interface ExpertiseResponse {
  status_code: number;
  message: string;
  data: Expertise[];
}

export interface QualificationResponse {
  status_code: number;
  message: string;
  data: Qualification[];
}

export interface CertificationResponse {
  status_code: number;
  message: string;
  data: Certification[];
}

