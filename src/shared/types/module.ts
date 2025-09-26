// Shared module and pricing types

export interface ModulePlan {
  id: string;
  module_name: string;
  display_name: string;
  description: string;
  module_base_price: number;
  pricing_model: string;
  solution_type: string[];
  is_active: boolean;
  currency_markups?: Record<string, number> | null;
  ppp_divisors?: Record<string, number> | null;
  market_markup?: number;
  created_at?: string;
  updated_at?: string;
  sort_order?: number;
  is_core_module?: boolean;
  entity_types?: string[];
}

export interface EntitySubscription {
  id: string;
  subscription_status: 'trial' | 'active' | 'past_due' | 'canceled' | 'incomplete';
  subscription_tier?: string;
  current_period_end?: string;
  trial_end?: string;
  vet_count?: number;
  active_modules?: {
    module_name: string;
    display_name: string;
    module_base_price: number;
    pricing_model: string;
  }[];
}

export interface PricingOptions {
  vetCount?: number;
  currency?: string;
  entityType?: 'hospital' | 'store';
  billingCycle?: 'monthly' | 'quarterly' | 'annual';
}