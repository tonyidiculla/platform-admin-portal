export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: number;
  currency: string;
  valid_from: string;
  valid_until: string | null;
  usage_limit: number | null;
  usage_count: number;
  is_active: boolean;
  applicable_solution_types: string[] | null;
  coupon_type: 'promo' | 'partner' | 'referral';
  partner_id: string | null;
  target_user_id: string | null;
  auto_apply_rules: any | null;
  campaign_name: string | null;
  referral_tracking: any | null;
  minimum_order_value: number | null;
  maximum_discount_amount: number | null;
  first_time_user_only: boolean | null;
  stackable: boolean | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCouponData {
  code: string;
  description?: string;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: number;
  currency?: string;
  valid_from: string;
  valid_until?: string;
  usage_limit?: number;
  applicable_solution_types?: string[];
  coupon_type?: 'promo' | 'partner' | 'referral';
  minimum_order_value?: number;
  maximum_discount_amount?: number;
  first_time_user_only?: boolean;
  stackable?: boolean;
  campaign_name?: string;
  is_active?: boolean;
}

export interface UpdateCouponData {
  description?: string;
  discount_type?: 'percentage' | 'fixed_amount';
  discount_value?: number;
  currency?: string;
  valid_from?: string;
  valid_until?: string;
  usage_limit?: number;
  applicable_solution_types?: string[];
  coupon_type?: 'promo' | 'partner' | 'referral';
  minimum_order_value?: number;
  maximum_discount_amount?: number;
  first_time_user_only?: boolean;
  stackable?: boolean;
  campaign_name?: string;
  is_active?: boolean;
}

export interface CouponFilters {
  search?: string;
  status?: 'all' | 'active' | 'expired' | 'inactive';
  coupon_type?: 'promo' | 'partner' | 'referral';
  applicable_solution_types?: string[];
}

export interface CouponValidationResult {
  valid: boolean;
  coupon?: Coupon;
  discount_amount?: number;
  error_message?: string;
  warnings?: string[];
}

export interface ApplyCouponResult {
  success: boolean;
  coupon_id?: string;
  discount_amount?: number;
  final_amount?: number;
  error_message?: string;
}

export interface CouponStats {
  total: number;
  active: number;
  expired: number;
  inactive: number;
  totalUsage: number;
}