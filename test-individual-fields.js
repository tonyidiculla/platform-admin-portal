#!/usr/bin/env node
// Test each field individually to find the UUID/TEXT type mismatch

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Testing each parameter individually to find type mismatch\n');

const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6';

// Test each parameter from the comprehensive function one by one
const fieldsToTest = [
    { name: 'entity_name', value: 'Test Entity Name' },
    { name: 'billing_email', value: 'test@example.com' },
    { name: 'vat_gst_number', value: 'VAT123' },
    { name: 'display_name', value: 'Test Display' },
    { name: 'description', value: 'Test Description' },
    { name: 'address', value: 'Test Address' },
    { name: 'city', value: 'Test City' },
    { name: 'state', value: 'Test State' },
    { name: 'postal_code', value: '12345' },
    { name: 'country', value: 'IN' },
    { name: 'phone', value: '+91-123-456-7890' },
    { name: 'email', value: 'email@example.com' },
    { name: 'website', value: 'https://example.com' },
    { name: 'contact_person', value: 'Test Contact' },
    { name: 'business_registration_number', value: 'REG123' },
    { name: 'currency', value: 'INR' },
    { name: 'language', value: 'English' },
    { name: 'notes', value: 'Test Notes' },
    { name: 'manager_name', value: 'Test Manager' },
    { name: 'organization_platform_id', value: 'ORG123' },
    { name: 'assigned_manager_contact', value: 'Manager Contact' },
    { name: 'primary_color', value: '#ff0000' },
    { name: 'secondary_color', value: '#00ff00' },
    { name: 'accent_color', value: '#0000ff' },
    { name: 'brand_name', value: 'Test Brand' },
    { name: 'entity_type', value: 'organization' },
    { name: 'entity_platform_id', value: 'ENT123' },
    { name: 'emergency_contact_number', value: '+91-987-654-3210' },
    { name: 'certificate_of_incorporation_url', value: 'https://cert.example.com' },
    { name: 'is_active', value: 'active' }
];

for (const field of fieldsToTest) {
    try {
        console.log(`Testing field: ${field.name}`);
        
        const params = {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            [`p_${field.name}`]: field.value
        };
        
        const result = await supabase.rpc('crud_entity_master_l01', params);
        
        if (result.error) {
            console.log(`❌ ${field.name} FAILED:`, result.error.message);
            
            if (result.error.message.includes('COALESCE types text and uuid cannot be matched')) {
                console.log(`🚨 FOUND THE PROBLEM: ${field.name} is likely UUID in database but TEXT in function!`);
                break;
            }
        } else if (result.data?.success) {
            console.log(`✅ ${field.name} SUCCESS`);
        } else {
            console.log(`⚠️ ${field.name} UNEXPECTED:`, result.data?.message);
        }
        
    } catch (error) {
        console.log(`❌ ${field.name} EXCEPTION:`, error.message);
        break;
    }
}

process.exit(0);