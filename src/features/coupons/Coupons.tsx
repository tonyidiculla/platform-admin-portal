import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { CouponService } from '@/shared/services/couponService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { Trash2, Edit, Plus } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
interface CurrencyLanguageData {
  currency_code: string;
  currency_name: string;
  currency_symbol: string;
  country_name: string;
}
interface CouponData {
  id?: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: number;
  currency: string;
  valid_from: string;
  valid_until?: string;
  usage_limit?: number;
  usage_count?: number;
  is_active: boolean;
  applicable_solution_types?: string[];
  coupon_type: 'promo' | 'partner' | 'referral';
  minimum_order_value?: number;
  maximum_discount_amount?: number;
  first_time_user_only?: boolean;
  stackable?: boolean;
  campaign_name?: string;
  created_at?: string;
  updated_at?: string;
}
const Coupons = () => {
  const [currencyLanguageData, setCurrencyLanguageData] = useState<CurrencyLanguageData[]>([]);
  const [coupons, setCoupons] = useState<CouponData[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<CouponData>({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 0,
    currency: 'USD',
    valid_from: new Date().toISOString().split('T')[0],
    valid_until: '',
    usage_limit: 0,
    is_active: true,
    coupon_type: 'promo',
    minimum_order_value: 0,
    maximum_discount_amount: 0,
    first_time_user_only: false,
    stackable: false,
    campaign_name: '',
    applicable_solution_types: []
  });
  const {
    toast
  } = useToast();
  const fetchCurrencyLanguageData = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from('global_location_currency_master_l01').select('currency_code, currency_name, currency_symbol, country_name').eq('is_active', true).order('sort_order');
      if (error) throw error;
      setCurrencyLanguageData(data || []);
    } catch (error) {
      console.error('Error fetching currency data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load currency data',
        variant: 'destructive'
      });
    }
  };
  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const result = await CouponService.getCoupons();
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch coupons');
      }
      setCoupons(result.data || []);
    } catch (error) {
      console.error('Error fetching coupons:', error);
      toast({
        title: 'Error',
        description: 'Failed to load coupons',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchCurrencyLanguageData();
    fetchCoupons();
  }, []);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing && formData.id) {
        // Update existing coupon
        const result = await CouponService.updateCoupon(formData.id, {
          description: formData.description,
          discount_type: formData.discount_type,
          discount_value: formData.discount_value,
          currency: formData.currency,
          valid_from: formData.valid_from,
          valid_until: formData.valid_until || undefined,
          usage_limit: formData.usage_limit || undefined,
          is_active: formData.is_active,
          coupon_type: formData.coupon_type,
          minimum_order_value: formData.minimum_order_value || undefined,
          maximum_discount_amount: formData.maximum_discount_amount || undefined,
          first_time_user_only: formData.first_time_user_only || false,
          stackable: formData.stackable || false,
          campaign_name: formData.campaign_name || undefined,
          applicable_solution_types: formData.applicable_solution_types || undefined
        });
        
        if (!result.success) {
          throw new Error(result.error || 'Failed to update coupon');
        }
        
        toast({
          title: 'Success',
          description: 'Coupon updated successfully'
        });
      } else {
        // Create new coupon
        const result = await CouponService.createCoupon({
          code: formData.code,
          description: formData.description,
          discount_type: formData.discount_type,
          discount_value: formData.discount_value,
          currency: formData.currency,
          valid_from: formData.valid_from,
          valid_until: formData.valid_until || undefined,
          usage_limit: formData.usage_limit || undefined,
          is_active: formData.is_active,
          coupon_type: formData.coupon_type,
          minimum_order_value: formData.minimum_order_value || undefined,
          maximum_discount_amount: formData.maximum_discount_amount || undefined,
          first_time_user_only: formData.first_time_user_only || false,
          stackable: formData.stackable || false,
          campaign_name: formData.campaign_name || undefined,
          applicable_solution_types: formData.applicable_solution_types || undefined
        });
        
        if (!result.success) {
          throw new Error(result.error || 'Failed to create coupon');
        }
        
        toast({
          title: 'Success',
          description: 'Coupon created successfully'
        });
      }
      setIsModalOpen(false);
      resetForm();
      fetchCoupons();
    } catch (error: any) {
      console.error('Error saving coupon:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save coupon',
        variant: 'destructive'
      });
    }
  };
  const handleEdit = (coupon: CouponData) => {
    setFormData({
      ...coupon,
      valid_until: coupon.valid_until ? coupon.valid_until.split('T')[0] : '',
      valid_from: coupon.valid_from.split('T')[0]
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };
  const handleDelete = async (couponId: string) => {
    try {
      const result = await CouponService.deleteCoupon(couponId);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to delete coupon');
      }
      
      toast({
        title: 'Success',
        description: 'Coupon deleted successfully'
      });
      fetchCoupons();
    } catch (error: any) {
      console.error('Error deleting coupon:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete coupon',
        variant: 'destructive'
      });
    }
  };
  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discount_type: 'percentage',
      discount_value: 0,
      currency: 'USD',
      valid_from: new Date().toISOString().split('T')[0],
      valid_until: '',
      usage_limit: 0,
      is_active: true,
      coupon_type: 'promo',
      minimum_order_value: 0,
      maximum_discount_amount: 0,
      first_time_user_only: false,
      stackable: false,
      campaign_name: '',
      applicable_solution_types: []
    });
    setIsEditing(false);
  };
  const uniqueCurrencies = currencyLanguageData.reduce((acc: CurrencyLanguageData[], current) => {
    const exists = acc.find(item => item.currency_code === current.currency_code);
    if (!exists) {
      acc.push(current);
    }
    return acc;
  }, []);
  return <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Global Coupon Management</h1>
            <p className="text-muted-foreground">Manage discount coupons</p>
          </div>
          <Button onClick={() => {
          resetForm();
          setIsModalOpen(true);
        }} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Coupon
          </Button>
        </div>

        {loading ? <div className="text-center py-8">Loading coupons...</div> : coupons.length === 0 ? <Card>
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">No coupons found. Create your first coupon to get started.</p>
            </CardContent>
          </Card> : <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Usage</TableHead>
                    <TableHead>Valid Until</TableHead>
                    <TableHead>Campaign</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coupons.map(coupon => <TableRow key={coupon.id}>
                      <TableCell className="font-medium">
                        {coupon.code}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {coupon.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {coupon.coupon_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `${coupon.discount_value}`}
                      </TableCell>
                      <TableCell>{coupon.currency}</TableCell>
                      <TableCell>
                        <Badge variant={coupon.is_active ? 'default' : 'destructive'}>
                          {coupon.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {coupon.usage_count || 0} / {coupon.usage_limit || '∞'}
                      </TableCell>
                      <TableCell>
                        {coupon.valid_until ? new Date(coupon.valid_until).toLocaleDateString() : 'No expiry'}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {coupon.campaign_name || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(coupon)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(coupon.id!)} className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>)}
                </TableBody>
              </Table>
            </CardContent>
          </Card>}

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {isEditing ? 'Edit Coupon' : 'Create New Coupon'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="code">Coupon Code *</Label>
                  <Input id="code" value={formData.code} onChange={e => setFormData({
                  ...formData,
                  code: e.target.value
                })} placeholder="Enter coupon code" required />
                </div>
                
                <div>
                  <Label htmlFor="currency">Currency *</Label>
                  <Select value={formData.currency} onValueChange={value => setFormData({
                  ...formData,
                  currency: value
                })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {uniqueCurrencies.map(curr => <SelectItem key={curr.currency_code} value={curr.currency_code}>
                          {curr.currency_code} - {curr.currency_name} ({curr.currency_symbol})
                        </SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={formData.description} onChange={e => setFormData({
                ...formData,
                description: e.target.value
              })} placeholder="Enter coupon description" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="discount_type">Discount Type *</Label>
                  <Select value={formData.discount_type} onValueChange={(value: 'percentage' | 'fixed_amount') => setFormData({
                  ...formData,
                  discount_type: value
                })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="discount_value">Discount Value *</Label>
                  <Input id="discount_value" type="number" min="0" step="0.01" value={formData.discount_value} onChange={e => setFormData({
                  ...formData,
                  discount_value: parseFloat(e.target.value) || 0
                })} placeholder="Enter discount value" required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="valid_from">Valid From *</Label>
                  <Input id="valid_from" type="date" value={formData.valid_from} onChange={e => setFormData({
                  ...formData,
                  valid_from: e.target.value
                })} required />
                </div>
                
                <div>
                  <Label htmlFor="valid_until">Valid Until</Label>
                  <Input id="valid_until" type="date" value={formData.valid_until} onChange={e => setFormData({
                  ...formData,
                  valid_until: e.target.value
                })} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="usage_limit">Usage Limit</Label>
                  <Input id="usage_limit" type="number" min="0" value={formData.usage_limit || ''} onChange={e => setFormData({
                  ...formData,
                  usage_limit: parseInt(e.target.value) || undefined
                })} placeholder="Leave empty for unlimited" />
                </div>
                
                <div>
                  <Label htmlFor="coupon_type">Coupon Type</Label>
                  <Select value={formData.coupon_type} onValueChange={(value: 'promo' | 'partner' | 'referral') => setFormData({
                  ...formData,
                  coupon_type: value
                })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="promo">Promotional</SelectItem>
                      <SelectItem value="partner">Partner</SelectItem>
                      <SelectItem value="referral">Referral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minimum_order_value">Minimum Order Value</Label>
                  <Input id="minimum_order_value" type="number" min="0" step="0.01" value={formData.minimum_order_value || ''} onChange={e => setFormData({
                  ...formData,
                  minimum_order_value: parseFloat(e.target.value) || undefined
                })} placeholder="0.00" />
                </div>
                
                <div>
                  <Label htmlFor="maximum_discount_amount">Maximum Discount Amount</Label>
                  <Input id="maximum_discount_amount" type="number" min="0" step="0.01" value={formData.maximum_discount_amount || ''} onChange={e => setFormData({
                  ...formData,
                  maximum_discount_amount: parseFloat(e.target.value) || undefined
                })} placeholder="0.00" />
                </div>
              </div>

              <div>
                <Label htmlFor="campaign_name">Campaign Name</Label>
                <Input id="campaign_name" value={formData.campaign_name || ''} onChange={e => setFormData({
                ...formData,
                campaign_name: e.target.value
              })} placeholder="Enter campaign name" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="is_active" checked={formData.is_active} onCheckedChange={checked => setFormData({
                  ...formData,
                  is_active: !!checked
                })} />
                  <Label htmlFor="is_active">Active</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox id="first_time_user_only" checked={formData.first_time_user_only || false} onCheckedChange={checked => setFormData({
                  ...formData,
                  first_time_user_only: !!checked
                })} />
                  <Label htmlFor="first_time_user_only">First-time users only</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox id="stackable" checked={formData.stackable || false} onCheckedChange={checked => setFormData({
                  ...formData,
                  stackable: !!checked
                })} />
                  <Label htmlFor="stackable">Stackable with other coupons</Label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {isEditing ? 'Update Coupon' : 'Create Coupon'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>;
};
export default Coupons;