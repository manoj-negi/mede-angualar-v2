export interface CountryGuestCount {
  id: number;
  dashboard_resort_id: number;
  country_code: string;
  guest_count: number;
  country_logo: string;
  country_id: number;
  country_name: string;
}

export interface DashboardResort {
  dashboard_resort_id: number;
  checking_guest_count: number;
  checkout_guest_count: number;
  total_guest_count: number;
  checking_datetime: string;
  checkout_datetime: string;
  company_id: number;
  company_logo: string;
  country_guest_count: CountryGuestCount[];
}

export interface DashboardResortResponse {
  status_code: number;
  message: string;
  data: DashboardResort[];
}
