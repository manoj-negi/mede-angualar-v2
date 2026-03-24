export interface ApiFeature {
  app_id: number;
  app_name: string;
  app_description: string;
  app_banner_image: string;
  is_active: number;
  sort_order: number;
}

export interface Feature extends Omit<ApiFeature, 'is_active'> {
  is_active: boolean;
}

export interface ApiResponse {
  status_code: number;
  message: string;
  data: ApiFeature[];
}

export interface FeatureByIdResponse {
  status_code: number;
  message: string;
  data: Array<{
    id: number;
    app_id: number;
    company_app_name: string;
    company_app_description: string | null;
    company_app_banner_image: string;
    language_id: number;
  }>;
}