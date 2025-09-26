// Shared Entity interface supporting all 6 entity types
export interface Entity {
  id: string;
  name: string;
  type: 'hospital' | 'store' | 'estore' | 'physical_store' | 'organization' | 'channel_partner' | 'platform_management';
  display_id?: string;
  platform_id?: string;
  currency?: string;
  language?: string;
  country?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  manager_email?: string;
  address?: string;
  pincode?: string;
  organization?: {
    name: string;
    display_id?: string;
    subscription_tier?: string;
  };
  // Entity-specific fields
  store_type?: string; // for stores
  partner_tier?: string; // for channel partners
  entity_type?: string; // for platform management
}