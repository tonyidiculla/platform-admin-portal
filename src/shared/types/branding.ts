export interface HospitalBranding {
  id: string;
  hospital_id: string;
  logo_url: string | null;
  logo_file_path: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  brand_name: string | null;
  created_at: string;
  updated_at: string;
}