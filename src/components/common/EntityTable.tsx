import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Building2, Store, Handshake, Users, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";

interface Entity {
  id: string;
  name: string;
  platform_id: string;
  type: string;
  category: string;
  organization?: string;
  status: string;
  created_at: string;
}

const getEntityTypeIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'hospital':
      return <Building2 className="h-4 w-4" />;
    case 'store':
    case 'estore':
    case 'physical store':
      return <Store className="h-4 w-4" />;
    case 'channel partner':
      return <Handshake className="h-4 w-4" />;
    case 'platform management':
      return <Shield className="h-4 w-4" />;
    default:
      return <Users className="h-4 w-4" />;
  }
};

const getStatusBadgeVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'default';
    case 'inactive':
      return 'secondary';
    case 'pending':
      return 'outline';
    default:
      return 'secondary';
  }
};

export const PlatformEntityTable: React.FC = () => {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchEntities();
  }, []);

  const fetchEntities = async () => {
    try {
      setLoading(true);

      // Fetch platform ID categories to map category codes to names
      const { data: categories, error: categoriesError } = await supabase
        .schema('global')
        .from('platform_id_categories')
        .select('*')
        .eq('is_active', true);

      if (categoriesError) throw categoriesError;

      const categoryMap = categories?.reduce((acc, cat) => {
        acc[`${cat.type_code}${cat.category_code}`] = cat.category_name;
        return acc;
      }, {} as Record<string, string>) || {};

      // Fetch organizations first
      const { data: organizations, error: orgsError } = await (supabase as any)
        .rpc('get_global_organizations')
        .select('entity_id, entity_name')
        .eq('entity_type', 'organization');

      if (orgsError) throw orgsError;

      const orgMap = organizations?.reduce((acc, org) => {
        acc[org.entity_id] = org.entity_name;
        return acc;
      }, {} as Record<string, string>) || {};

      // Fetch all entities from unified table
      const { data: entities, error: entitiesError } = await (supabase as any)
        .rpc('get_global_organizations')
        .select(`
          entity_id,
          entity_name,
          entity_platform_id,
          entity_type,
          is_active,
          created_at,
          organization_id
        `)
        .in('entity_type', ['hospital', 'store'])
        .order('created_at', { ascending: false });

      // Fetch channel partners
      const { data: partners, error: partnersError } = await (supabase as any)
        .from('cp.cp_master_l02')
        .select(`
          entity_id,
          partner_code,
          partner_status,
          created_at
        `)
        .order('created_at', { ascending: false });

      const allEntities: Entity[] = [];

      // Process entities from unified table
      if (entities && !entitiesError) {
        entities.forEach(entity => {
          const categoryCode = entity.entity_platform_id ? entity.entity_platform_id.substring(1, 3) : '';
          const typeCode = entity.entity_platform_id ? entity.entity_platform_id.substring(0, 1) : '';
          allEntities.push({
            id: entity.entity_id,
            name: entity.entity_name,
            platform_id: entity.entity_platform_id || 'Not assigned',
            type: entity.entity_type === 'hospital' ? 'Hospital' : 'Store',
            category: categoryMap[`${typeCode}${categoryCode}`] || (entity.entity_type === 'hospital' ? 'Hospital' : 'Store'),
            organization: orgMap[entity.organization_id] || 'Unknown',
            status: entity.is_active ? 'Active' : 'Inactive',
            created_at: entity.created_at
          });
        });
      }

      // Process channel partners
      if (partners && !partnersError) {
        partners.forEach(partner => {
          const categoryCode = partner.partner_code ? partner.partner_code.substring(1, 3) : '';
          const typeCode = partner.partner_code ? partner.partner_code.substring(0, 1) : '';
          allEntities.push({
            id: partner.entity_id,
            name: partner.partner_code || 'Unknown Partner',
            platform_id: partner.partner_code || 'Not assigned',
            type: 'Channel Partner',
            category: categoryMap[`${typeCode}${categoryCode}`] || 'Channel Partner',
            organization: 'Platform',
            status: partner.partner_status || 'Unknown',
            created_at: partner.created_at
          });
        });
      }

      // Sort by creation date (newest first)
      allEntities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setEntities(allEntities);
    } catch (error: any) {
      console.error('Error fetching entities:', error);
      toast({
        title: "Error loading entities",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Platform Entities</CardTitle>
          <CardDescription>Loading entities...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Platform Entities
        </CardTitle>
        <CardDescription>
          All entities across the platform organized by type and category
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entity Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Platform ID</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No entities found
                  </TableCell>
                </TableRow>
              ) : (
                entities.map((entity) => (
                  <TableRow key={entity.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {getEntityTypeIcon(entity.type)}
                        {entity.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {entity.type}
                      </Badge>
                    </TableCell>
                    <TableCell>{entity.category}</TableCell>
                    <TableCell>
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {entity.platform_id}
                      </code>
                    </TableCell>
                    <TableCell>{entity.organization}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(entity.status)}>
                        {entity.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(entity.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {entities.length > 0 && (
          <div className="mt-4 text-sm text-muted-foreground">
            Showing {entities.length} entities across all platform categories
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PlatformEntityTable;