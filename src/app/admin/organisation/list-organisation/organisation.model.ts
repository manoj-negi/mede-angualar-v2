export interface Department {
  department_id: number;
  business_unit_id: number;
  business_unit_name: string;
  department_name: string;
  department_description: string;
  is_active: number;
}

export interface BusinessUnit {
  company_id: number;
  company_name: string;
  business_unit_id: number;
  business_unit_name: string;
  business_unit_description: string;
  is_active: number;
  departments: Department[];
}

export interface BusinessUnitApiResponse {
  status_code: number;
  message: string;
  data: BusinessUnit[];
}

export interface BusinessDepartmentApiResponse {
  status_code: number;
  message: string;
  data: Department[];
}
