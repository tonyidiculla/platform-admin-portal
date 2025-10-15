#!/usr/bin/env node
// Test basic CRUD operations step by step

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🧪 Testing CRUD operations step by step\n');

async function testOperations() {
    try {
        // Test 1: READ operation
        console.log('1️⃣ Testing READ operation...');
        const readResult = await supabase.rpc('crud_entity_master_l01', {
            operation: 'READ',
            limit_count: 1
        });
        
        if (readResult.error) {
            console.log('❌ READ failed:', readResult.error.message);
            return;
        } else if (readResult.data?.success) {
            console.log('✅ READ successful');
            const entity = readResult.data.data[0];
            console.log(`   Found entity: ${entity.entity_name} (${entity.entity_id})`);
            
            // Test 2: Simple UPDATE with only entity_name
            console.log('\n2️⃣ Testing simple UPDATE (entity_name only)...');
            const simpleUpdateResult = await supabase.rpc('crud_entity_master_l01', {
                operation: 'UPDATE',
                p_entity_id: entity.entity_id,
                p_entity_name: entity.entity_name + ' (Simple Test)'
            });
            
            if (simpleUpdateResult.error) {
                console.log('❌ Simple UPDATE failed:', simpleUpdateResult.error.message);
                return;
            } else if (simpleUpdateResult.data?.success) {
                console.log('✅ Simple UPDATE successful');
                
                // Test 3: UPDATE with business fields
                console.log('\n3️⃣ Testing business fields UPDATE...');
                const businessUpdateResult = await supabase.rpc('crud_entity_master_l01', {
                    operation: 'UPDATE',
                    p_entity_id: entity.entity_id,
                    p_entity_name: entity.entity_name + ' (Business Test)',
                    p_billing_email: 'business-test@example.com',
                    p_vat_gst_number: 'BUSINESS-VAT-123',
                    p_display_name: 'Business Test Display',
                    p_description: 'Business test description'
                });
                
                if (businessUpdateResult.error) {
                    console.log('❌ Business UPDATE failed:', businessUpdateResult.error.message);
                    return;
                } else if (businessUpdateResult.data?.success) {
                    console.log('✅ Business UPDATE successful');
                    console.log(`   Updated billing_email: ${businessUpdateResult.data.data.billing_email}`);
                    console.log(`   Updated vat_gst_number: ${businessUpdateResult.data.data.vat_gst_number}`);
                    
                    // Test 4: CREATE operation
                    console.log('\n4️⃣ Testing CREATE operation...');
                    const createResult = await supabase.rpc('crud_entity_master_l01', {
                        operation: 'CREATE',
                        p_entity_name: 'Test Created Entity',
                        p_entity_type: 'organization',
                        p_billing_email: 'created@example.com',
                        p_vat_gst_number: 'CREATE-VAT-456'
                    });
                    
                    if (createResult.error) {
                        console.log('❌ CREATE failed:', createResult.error.message);
                    } else if (createResult.data?.success) {
                        console.log('✅ CREATE successful');
                        console.log(`   Created entity: ${createResult.data.data.entity_name} (${createResult.data.data.entity_id})`);
                        
                        // Test 5: DELETE operation (soft delete)
                        console.log('\n5️⃣ Testing DELETE operation...');
                        const deleteResult = await supabase.rpc('crud_entity_master_l01', {
                            operation: 'DELETE',
                            p_entity_id: createResult.data.data.entity_id,
                            p_deletion_reason: 'Test deletion'
                        });
                        
                        if (deleteResult.error) {
                            console.log('❌ DELETE failed:', deleteResult.error.message);
                        } else if (deleteResult.data?.success) {
                            console.log('✅ DELETE successful');
                            console.log(`   Deleted entity at: ${deleteResult.data.data.deleted_at}`);
                        }
                    }
                }
            }
        }
        
    } catch (error) {
        console.log('❌ Exception:', error.message);
    }
}

await testOperations();
console.log('\n🎉 CRUD function testing complete!');
process.exit(0);