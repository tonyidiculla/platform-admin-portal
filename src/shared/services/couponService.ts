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
        coupon_data: couponData
      });

      if (error) {
        console.error('Create coupon error:', error);
        return { success: false, error: error.message };
      }

      if (data?.error) {
        return { success: false, error: data.error };
      }

      return { success: true, data: data?.data };
    } catch (error) {
      console.error('Create coupon exception:', error);
      return { success: false, error: 'Failed to create coupon' };
    }
  }

  /**
   * Get all coupons with optional filters
   */
  static async getCoupons(filters?: CouponFilters): Promise<{ success: boolean; data?: Coupon[]; error?: string }> {
    try {
      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'read',
        filters: filters || {}
      });

      if (error) {
        console.error('Get coupons error:', error);
        return { success: false, error: error.message };
      }

      if (data?.error) {
        return { success: false, error: data.error };
      }

      return { success: true, data: data?.data || [] };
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
        action: 'read',
        coupon_id: couponId
      });

      if (error) {
        console.error('Get coupon by ID error:', error);
        return { success: false, error: error.message };
      }

      if (data?.error) {
        return { success: false, error: data.error };
      }

      const coupons = data?.data || [];
      return { success: true, data: coupons[0] || null };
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
        coupon_id: couponId,
        coupon_data: couponData
      });

      if (error) {
        console.error('Update coupon error:', error);
        return { success: false, error: error.message };
      }

      if (data?.error) {
        return { success: false, error: data.error };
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
        coupon_id: couponId
      });

      if (error) {
        console.error('Delete coupon error:', error);
        return { success: false, error: error.message };
      }

      if (data?.error) {
        return { success: false, error: data.error };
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
  static async validateCoupon(code: string): Promise<CouponValidationResult> {
    try {
      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'validate',
        coupon_data: { code }
      });

      if (error) {
        console.error('Validate coupon error:', error);
        return { valid: false, error_message: error.message };
      }

      if (data?.error) {
        return { valid: false, error_message: data.error };
      }

      return {
        valid: data?.valid || false,
        coupon: data?.coupon,
        discount_amount: data?.discount_amount,
        error_message: data?.error_message,
        warnings: data?.warnings
      };
    } catch (error) {
      console.error('Validate coupon exception:', error);
      return { valid: false, error_message: 'Failed to validate coupon' };
    }
  }

  /**
   * Apply a coupon (increment usage count)
   */
  static async applyCoupon(code: string, orderAmount?: number): Promise<ApplyCouponResult> {
    try {
      const couponData: any = { code };
      if (orderAmount !== undefined) {
        couponData.order_amount = orderAmount;
      }

      const { data, error } = await supabase.rpc('crud_coupons', {
        action: 'apply',
        coupon_data: couponData
      });

      if (error) {
        console.error('Apply coupon error:', error);
        return { success: false, error_message: error.message };
      }

      if (data?.error) {
        return { success: false, error_message: data.error };
      }

      return {
        success: data?.success || false,
        coupon_id: data?.coupon_id,
        discount_amount: data?.discount_amount,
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
        action: 'stats'
      });

      if (error) {
        console.error('Get coupon stats error:', error);
        return { success: false, error: error.message };
      }

      if (data?.error) {
        return { success: false, error: data.error };
      }

      return { success: true, data: data?.data };
    } catch (error) {
      console.error('Get coupon stats exception:', error);
      return { success: false, error: 'Failed to fetch coupon statistics' };
    }
  }
}