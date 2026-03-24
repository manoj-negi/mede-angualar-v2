export interface Portal {
  portal_id: number;
  portal_name: string;
  portal_icon: string;
  portal_description: string | null;
  portal_type: number;
  app_store_packagename: string | null;
  play_store_packagename: string | null;
  android_bundle: string | null;
  ios_bundle: string | null;
  website_link: string;
  is_generic: number;
  is_active: number;
  company_id: number;
  is_company_specific: number;
  is_delete: number;
  creation_datetime: string;
  created_by: number;
  company_portal_departments: any[];
  company_portal_user_roles: any[];
}

export interface PortalResponse {
  status_code: number;
  message: string;
  data: Portal[];
}
