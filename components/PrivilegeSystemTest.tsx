/**
 * Privilege System Test Component
 * Demonstrates the privilege system functionality
 */

'use client'

import { useAuth } from '@/contexts/AuthContext'
import { RequirePrivilegeLevel, RequirePermission, RequireModule } from '@/components/PrivilegeGates'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Shield, Users, Settings, Eye } from 'lucide-react'
import { hasPrivilegeLevel } from '@/lib/privileges'

export function PrivilegeSystemTest() {
  const { user, privileges, privilegesLoading } = useAuth()

  console.log('[PrivilegeSystemTest] Current state:', {
    user: user?.email,
    privileges,
    privilegesLoading,
    hasPrivileges: !!privileges,
    privilegeLevel: privileges?.highestPrivilegeLevel,
    permissionCount: privileges?.allPermissions?.size,
    moduleCount: privileges?.allModules?.size
  })

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privilege System Test
          </CardTitle>
          <CardDescription>
            Please log in to test the privilege system
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (privilegesLoading || !privileges) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privilege System Test
          </CardTitle>
          <CardDescription>
            {privilegesLoading ? 'Loading privileges...' : 'Waiting for privileges to load...'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600">
            Debug: privilegesLoading={privilegesLoading ? 'true' : 'false'}, 
            privileges={privileges ? 'exists' : 'null'}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Manual Verification - Direct Check */}
      <Card className="border-purple-200 bg-purple-50">
        <CardHeader>
          <CardTitle className="text-purple-800 flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Direct Privilege Check
          </CardTitle>
          <CardDescription className="text-purple-600">
            Manual verification using hasPrivilegeLevel function
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Can Access Platform Admin:</span>{' '}
              <Badge variant={hasPrivilegeLevel(privileges?.highestPrivilegeLevel, 'platform_admin') ? 'default' : 'destructive'}>
                {hasPrivilegeLevel(privileges?.highestPrivilegeLevel, 'platform_admin') ? 'Yes' : 'No'}
              </Badge>
            </p>
            <p>
              <span className="font-medium">Can Access Organization Admin:</span>{' '}
              <Badge variant={hasPrivilegeLevel(privileges?.highestPrivilegeLevel, 'organization_admin') ? 'default' : 'destructive'}>
                {hasPrivilegeLevel(privileges?.highestPrivilegeLevel, 'organization_admin') ? 'Yes' : 'No'}
              </Badge>
            </p>
            <p>
              <span className="font-medium">Can Access User Level:</span>{' '}
              <Badge variant={hasPrivilegeLevel(privileges?.highestPrivilegeLevel, 'user') ? 'default' : 'destructive'}>
                {hasPrivilegeLevel(privileges?.highestPrivilegeLevel, 'user') ? 'Yes' : 'No'}
              </Badge>
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privilege System Test
          </CardTitle>
          <CardDescription>
            Testing privilege-based access control for user: {user.email}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Debug Section */}
          <div className="bg-gray-50 p-3 rounded-md">
            <h4 className="font-semibold mb-2 text-sm">[bug] Raw Debug Data:</h4>
            <pre className="text-xs text-gray-600">
              {JSON.stringify({
                hasPrivileges: !!privileges,
                privilegesLoading,
                privilegeLevel: privileges?.highestPrivilegeLevel,
                permissionsArray: privileges?.allPermissions ? Array.from(privileges.allPermissions) : null,
                modulesArray: privileges?.allModules ? Array.from(privileges.allModules) : null,
              }, null, 2)}
            </pre>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Current Privileges:</h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">
                Level: {privileges?.highestPrivilegeLevel || 'None'}
              </Badge>
              <Badge variant="outline">
                Permissions: {privileges?.allPermissions?.size || 0}
              </Badge>
              <Badge variant="outline">
                Modules: {privileges?.allModules?.size || 0}
              </Badge>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">Permissions:</h4>
            <div className="flex flex-wrap gap-1">
              {privileges?.allPermissions && Array.from(privileges.allPermissions).map((permission) => (
                <Badge key={permission} variant="secondary" className="text-xs">
                  {permission}
                </Badge>
              ))}
              {(!privileges?.allPermissions || privileges.allPermissions.size === 0) && (
                <span className="text-gray-500 text-sm">No permissions loaded</span>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Modules:</h4>
            <div className="flex flex-wrap gap-1">
              {privileges?.allModules && Array.from(privileges.allModules).map((module) => (
                <Badge key={module} variant="secondary" className="text-xs">
                  {module}
                </Badge>
              ))}
              {(!privileges?.allModules || privileges.allModules.size === 0) && (
                <span className="text-gray-500 text-sm">No modules loaded</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Privilege Gate Tests
          </CardTitle>
          <CardDescription>
            Testing different privilege gates with current user privileges
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          
          <RequirePrivilegeLevel level="platform_admin" fallback={
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              [ERROR] Platform Admin level required (not visible)
            </div>
          }>
            <div className="p-3 bg-green-50 border border-green-200 rounded-md">
              [OK] Platform Admin level - You can see this!
            </div>
          </RequirePrivilegeLevel>

          <RequirePrivilegeLevel level="organization_admin" fallback={
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              [ERROR] Organization Admin level required (not visible)
            </div>
          }>
            <div className="p-3 bg-green-50 border border-green-200 rounded-md">
              [OK] Organization Admin level - You can see this!
            </div>
          </RequirePrivilegeLevel>

          <RequirePermission permission="manage_users" fallback={
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              [ERROR] manage_users permission required (not visible)
            </div>
          }>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-md flex items-center gap-2">
              <Users className="h-4 w-4" />
              [OK] manage_users permission - User Management visible!
            </div>
          </RequirePermission>

          <RequireModule module="platform_administration" fallback={
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              [ERROR] platform_administration module required (not visible)
            </div>
          }>
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-md flex items-center gap-2">
              <Settings className="h-4 w-4" />
              [OK] platform_administration module - Admin Settings visible!
            </div>
          </RequireModule>

        </CardContent>
      </Card>
    </div>
  )
}