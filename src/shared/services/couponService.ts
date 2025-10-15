import { supabase } from '@/integrations/supabase/client';
import type { 
  Coupon, 
  CreateCouponData, 
  UpdateCouponData, 
  CouponFilters, 
  CouponValidationResult,
  ApplyCouponResult,
  CouponStats 
} from '@/shared/types/coupon';

export class CouponService {
  /**
   * Create a new coupon
   */
  static async createCoupon(couponData: CreateCouponData): Promise<{ success: boolean; data?: Coupon; error?: string }> {
    try {
      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'create',
        coupon_data: couponData,
        p_coupon_id: null,
        filters: null
      });

      if (error) {
        console.error('Create coupon error:', error);
        return { success: false, error: error.message };
      }

      if (data?.status === 'error') {
        return { success: false, error: data.message || data.error };
      }

      return { success: true, data: data?.data };
    } catch (error) {
      console.error('Create coupon exception:', error);
      return { success: false, error: 'Failed to create coupon' };
    }
  }

  /**
   * Get all coupons with optional filters and pagination
   */
  static async getCoupons(
    filters?: CouponFilters, 
    options?: { limit?: number; offset?: number }
  ): Promise<{ success: boolean; data?: Coupon[]; total?: number; error?: string }> {
    try {
      // Transform filters to match database structure
      const dbFilters: any = {};
      
      if (filters?.search) {
        dbFilters.code = filters.search;
      }
      
      if (filters?.status) {
        if (filters.status === 'active') {
          dbFilters.is_active = true;
          dbFilters.valid_on = new Date().toISOString();
        } else if (filters.status === 'inactive') {
          dbFilters.is_active = false;
        }
      }
      
      if (filters?.coupon_type) {
        dbFilters.coupon_type = filters.coupon_type;
      }

      // Add pagination options to filters
      if (options?.limit) {
        dbFilters.limit = options.limit;
      }
      if (options?.offset) {
        dbFilters.offset = options.offset;
      }

      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'read',
        coupon_data: null,
        p_coupon_id: null,
        filters: dbFilters
      });

      if (error) {
        console.error('Get coupons error:', error);
        return { success: false, error: error.message };
      }

      if (data?.status === 'error') {
        return { success: false, error: data.message || data.error };
      }

      return { 
        success: true, 
        data: data?.data || [], 
        total: data?.total 
      };
    } catch (error) {
      console.error('Get coupons exception:', error);
      return { success: false, error: 'Failed to fetch coupons' };
    }
  }

  /**
   * Get a single coupon by ID
   */
  static async getCouponById(couponId: string): Promise<{ success: boolean; data?: Coupon; error?: string }> {
    try {
      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'get',
        coupon_data: null,
        p_coupon_id: couponId,
        filters: null
      });

      if (error) {
        console.error('Get coupon by ID error:', error);
        return { success: false, error: error.message };
      }

      if (data?.status === 'error') {
        return { success: false, error: data.message || data.error };
      }

      return { success: true, data: data?.data };
    } catch (error) {
      console.error('Get coupon by ID exception:', error);
      return { success: false, error: 'Failed to fetch coupon' };
    }
  }

  /**
   * Update an existing coupon
   */
  static async updateCoupon(couponId: string, couponData: UpdateCouponData): Promise<{ success: boolean; data?: Coupon; error?: string }> {
    try {
      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'update',
        coupon_data: couponData,
        p_coupon_id: couponId,
        filters: null
      });

      if (error) {
        console.error('Update coupon error:', error);
        return { success: false, error: error.message };
      }

      if (data?.status === 'error') {
        return { success: false, error: data.message || data.error };
      }

      return { success: true, data: data?.data };
    } catch (error) {
      console.error('Update coupon exception:', error);
      return { success: false, error: 'Failed to update coupon' };
    }
  }

  /**
   * Delete a coupon
   */
  static async deleteCoupon(couponId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'delete',
        coupon_data: null,
        p_coupon_id: couponId,
        filters: null
      });

      if (error) {
        console.error('Delete coupon error:', error);
        return { success: false, error: error.message };
      }

      if (data?.status === 'error') {
        return { success: false, error: data.message || data.error };
      }

      return { success: true };
    } catch (error) {
      console.error('Delete coupon exception:', error);
      return { success: false, error: 'Failed to delete coupon' };
    }
  }

  /**
   * Validate a coupon by code
   */
  static async validateCoupon(
    code: string, 
    orderAmount?: number, 
    currency: string = 'USD'
  ): Promise<CouponValidationResult> {
    try {
      const couponData: any = { code, currency };
      if (orderAmount !== undefined) {
        couponData.order_amount = orderAmount;
      }

      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'validate',
        coupon_data: couponData,
        p_coupon_id: null,
        filters: null
      });

      if (error) {
        console.error('Validate coupon error:', error);
        return { valid: false, error_message: error.message };
      }

      if (data?.status === 'error') {
        return { valid: false, error_message: data.message || data.error };
      }

      return {
        valid: data?.valid || false,
        coupon: data?.coupon,
        discount_amount: data?.discount_amount,
        error_message: data?.reason || data?.error_message
      };
    } catch (error) {
      console.error('Validate coupon exception:', error);
      return { valid: false, error_message: 'Failed to validate coupon' };
    }
  }

  /**
   * Apply a coupon (increment usage count)
   */
  static async applyCoupon(
    code: string, 
    orderAmount: number, 
    currency: string = 'USD'
  ): Promise<ApplyCouponResult> {
    try {
      const couponData = { 
        code, 
        order_amount: orderAmount,
        currency 
      };

      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'apply',
        coupon_data: couponData,
        p_coupon_id: null,
        filters: null
      });

      if (error) {
        console.error('Apply coupon error:', error);
        return { success: false, error_message: error.message };
      }

      if (data?.status === 'error') {
        return { success: false, error_message: data.message || data.error };
      }

      return {
        success: data?.status === 'success',
        coupon_id: data?.coupon?.id,
        discount_amount: data?.discount_applied,
        final_amount: data?.final_amount,
        error_message: data?.error_message
      };
    } catch (error) {
      console.error('Apply coupon exception:', error);
      return { success: false, error_message: 'Failed to apply coupon' };
    }
  }

  /**
   * Get coupon statistics
   */
  static async getCouponStats(): Promise<{ success: boolean; data?: CouponStats; error?: string }> {
    try {
      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'stats',
        coupon_data: null,
        p_coupon_id: null,
        filters: null
      });

      if (error) {
        console.error('Get coupon stats error:', error);
        return { success: false, error: error.message };
      }

      if (data?.status === 'error') {
        return { success: false, error: data.message || data.error };
      }

      // Transform the stats data to match the expected interface
      const statsData = data?.data;
      const transformedStats: CouponStats = {
        total: statsData?.total_coupons || 0,
        active: statsData?.active_coupons || 0,
        expired: 0, // Calculate this if needed based on valid_until
        inactive: (statsData?.total_coupons || 0) - (statsData?.active_coupons || 0),
        totalUsage: statsData?.total_usage || 0
      };

      return { success: true, data: transformedStats };
    } catch (error) {
      console.error('Get coupon stats exception:', error);
      return { success: false, error: 'Failed to fetch coupon statistics' };
    }
  }
}