import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

// Cache for auth-related API calls
const authCache = new Map();
const cacheExpiry = new Map();
const AUTH_CACHE_TTL = 15000; // 15 seconds
const getAuthCachedData = (key: string) => {
  const now = Date.now();
  const expiry = cacheExpiry.get(key);
  
  if (expiry && now > expiry) {
    authCache.delete(key);
    cacheExpiry.delete(key);
    return null;
  }
  
  return authCache.get(key);
};

const setAuthCachedData = (key: string, data: any) => {
  authCache.set(key, data);
  cacheExpiry.set(key, Date.now() + AUTH_CACHE_TTL);
};

export type UserRole = string | null; // Now uses actual system role names
export type PrivilegeLevel = 'platform_admin' | 'organization_admin' | 'entity_admin' | 'department_manager' | 'medical_practitioner' | 'licensed_professional' | 'clinical_staff' | 'technical_specialist' | 'operational_staff' | 'support_staff' | 'external_access' | null;

interface UserProfile {
  user_id: string;
  email: string;
  full_name: string;
  organization_id: string | null;
  hospital_id: string | null;
  is_approved: boolean;
  platform_id?: string;
  user_platform_id?: string; // Add platform architecture support
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  role: UserRole;
  userRole: UserRole; // Alias for compatibility
  userPlatformId: string | null; // Platform architecture support
  // Context-aware privilege level (changes with current route)
  privilegeLevel: PrivilegeLevel | null;
  // Base privilege level (true role), does not change with route
  basePrivilegeLevel: PrivilegeLevel | null;
  isAuthenticated: boolean;
  loading: boolean;
  needsOrganization: boolean;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  getHomeRoute: () => string;
  getContextualPrivilegeLevel: () => string;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  role: null,
  userRole: null,
  userPlatformId: null,
  privilegeLevel: null,
  basePrivilegeLevel: null,
  isAuthenticated: false,
  loading: true,
  needsOrganization: false,
  signUp: async () => ({ error: null }),
  signIn: async () => ({ error: null }),
  signOut: async () => {},
  getHomeRoute: () => '/',
  getContextualPrivilegeLevel: () => 'guest',
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [basePrivilegeLevel, setBasePrivilegeLevel] = useState<PrivilegeLevel | null>(null); // Original privilege level
  const [privilegeLevel, setPrivilegeLevel] = useState<PrivilegeLevel | null>(null); // Context-aware privilege level
  const [loading, setLoading] = useState(true);
  const fetchingProfile = useRef(false);

  // Function to determine context-aware privilege level based on route
  const updateContextualPrivilegeLevel = (basePL: PrivilegeLevel | null) => {
    if (!basePL) {
      setPrivilegeLevel(null);
      return;
    }

    const currentPath = location.pathname;
    console.log('🔄 Updating contextual privilege level for path:', currentPath, 'base:', basePL);

    // Platform admin users get different privileges based on context
    if (basePL === 'platform_admin') {
      if (currentPath.startsWith('/hms-') || currentPath === '/hms-home') {
        // In hospital context, platform admin acts as entity admin (hospital admin)
        console.log('🏥 Platform admin in hospital context, setting to entity_admin');
        setPrivilegeLevel('entity_admin');
        return;
      } else if (currentPath.startsWith('/org-') || currentPath === '/org-home') {
        // In organization context, platform admin acts as organization admin
        console.log('🏢 Platform admin in org context, setting to organization_admin');
        setPrivilegeLevel('organization_admin');
        return;
      } else if (currentPath.startsWith('/platform-') || 
                 currentPath === '/dashboard' ||
                 currentPath === '/organizations' || 
                 currentPath === '/pricing' ||
                 currentPath === '/settings' ||
                 currentPath === '/pets' ||
                 currentPath === '/users' ||
                 currentPath === '/subscriptions' ||
                 currentPath === '/profiles' ||
                 currentPath === '/emr' ||
                 currentPath === '/channel-partners' ||
                 currentPath === '/coupons' ||
                 currentPath.startsWith('/dashboard/') ||
                 currentPath.startsWith('/organizations/') || 
                 currentPath.startsWith('/pricing/') ||
                 currentPath.startsWith('/settings/') ||
                 currentPath.startsWith('/pets/') ||
                 currentPath.startsWith('/users/') ||
                 currentPath.startsWith('/subscriptions/') ||
                 currentPath.startsWith('/profiles/') ||
                 currentPath.startsWith('/emr/') ||
                 currentPath.startsWith('/channel-partners/') ||
                 currentPath.startsWith('/coupons/')) {
        // In platform context, keep platform admin privileges
        console.log('🌐 Platform admin in platform context, keeping platform_admin');
        setPrivilegeLevel('platform_admin');
        return;
      } else {
        // Default to organization admin for other contexts
        console.log('🔄 Platform admin in other context, defaulting to organization_admin');
        setPrivilegeLevel('organization_admin');
        return;
      }
    }

    // Organization admin users also get context-aware privileges
    if (basePL === 'organization_admin') {
      if (currentPath.startsWith('/hms-') || currentPath === '/hms-home') {
        // In hospital context, organization admin acts as entity admin (hospital admin)
        console.log('🏥 Organization admin in hospital context, setting to entity_admin');
        setPrivilegeLevel('entity_admin');
        return;
      }
    }

    // For all other cases, use their base privilege level
    setPrivilegeLevel(basePL);
  };

  // Ensure user profile exists in global schema with proper platform_id
  const ensureUserProfile = async (user: any) => {
    try {
      console.log('🔍 Ensuring user profile for:', user.email);
      
      // Check if profile exists using RPC function
      const { data: existingProfile, error: fetchError } = await supabase.rpc('get_user_profile', {
        p_user_id: user.id
      }).maybeSingle();

      if (fetchError) {
        console.warn('⚠️ RPC call failed, trying direct schema access:', fetchError);
        
        // Fallback to direct schema access
        const { data: directProfile, error: directError } = await supabase
          .schema('global')
          .from('profiles')
          .select('user_platform_id, platform_id, email, user_id, full_name')
          .eq('user_id', user.id)
          .single();

        if (directError && directError.code !== 'PGRST116') {
          console.error('❌ Direct schema access failed:', directError);
          return null;
        }

        if (directProfile) {
          console.log('✅ Profile found via direct access:', directProfile.user_platform_id || directProfile.platform_id);
          return directProfile;
        }
      }

      if (existingProfile) {
        console.log('✅ Profile exists:', (existingProfile as any).user_platform_id || (existingProfile as any).platform_id);
        return existingProfile;
      }

      // Create new profile with platform_id as per platform architecture
      console.log('📝 Creating new user profile with platform_id...');
      
      const newUserPlatformId = user.user_metadata?.user_platform_id || 
        `usr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const { data: newProfile, error: createError } = await supabase
        .schema('global')
        .from('profiles')
        .insert({
          user_id: user.id,
          user_platform_id: newUserPlatformId,
          platform_id: newUserPlatformId, // For backward compatibility
          email: user.email,
          full_name: `${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim(),
          first_name: user.user_metadata?.first_name || '',
          last_name: user.user_metadata?.last_name || '',
          role: 'platform_admin', // Default for Platform Admin Portal
          is_approved: true, // Auto-approve for platform admin portal
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true
        })
        .select('user_platform_id, platform_id, email, user_id, full_name')
        .single();

      if (createError) {
        console.error('❌ Error creating profile:', createError);
        return null;
      }

      console.log('✅ Profile created successfully:', newProfile.user_platform_id);
      return newProfile;
    } catch (error) {
      console.error('❌ Exception in ensureUserProfile:', error);
      return null;
    }
  };

  const fetchProfile = async (userId: string) => {
    // Prevent multiple simultaneous fetches
    if (fetchingProfile.current) {
      console.log('AuthContext: Profile fetch already in progress, skipping...');
      return;
    }
    
    fetchingProfile.current = true;
    try {
      // Check cache first
      const cacheKey = `profile_${userId}`;
      const cached = getAuthCachedData(cacheKey);
      if (cached) {
        console.log('AuthContext: Using cached profile');
        setProfile(cached);
        await determineUserRole(cached);
        return;
      }

      console.log('Fetching user profile for auth user:', userId);
      
      // First ensure the user profile exists with proper platform_id
      const currentUser = user;
      if (currentUser) {
        await ensureUserProfile(currentUser);
      }
      
      // Get user data from profiles table using auth_user_id
      console.log('🔍 Fetching profile with auth_user_id:', userId);
      const { data: profile, error: profileError } = await supabase.rpc('get_user_profile', {
        p_user_id: userId
      }).maybeSingle();

      console.log('🔍 Profile query result:', { profile, profileError, userId });

      if (profileError) {
        console.error('Error fetching user profile:', profileError);
        
        // Fallback: set default platform admin role for Platform Admin Portal
        console.warn('⚠️ Using fallback role for Platform Admin Portal');
        setRole('platform_admin');
        setBasePrivilegeLevel('platform_admin');
        return;
      }

      if (profile) {
        console.log('User profile data:', profile);
        const userProfile: UserProfile = {
          user_id: (profile as any).id,
          email: (profile as any).email,
          full_name: `${(profile as any).first_name || ''} ${(profile as any).last_name || ''}`.trim(),
          organization_id: null, // Will be set from role assignments
          hospital_id: null, // Will be set from role assignments
          is_approved: (profile as any).is_approved,
          platform_id: (profile as any).user_platform_id
        };
        console.log('Setting profile:', userProfile);
        setProfile(userProfile);
        
        // Cache the profile
        setAuthCachedData(`profile_${userId}`, userProfile);
        
        // Determine role and privilege level
        await determineUserRole(userProfile);
      } else {
        console.log('No profile found for user:', userId);
        // Check if this is a platform admin
        const { data: authUser } = await supabase.auth.getUser();
        if (authUser?.user?.email === 'tony@fusionduotech.com') {
          const adminProfile: UserProfile = {
            user_id: userId,
            email: authUser.user.email,
            full_name: 'Platform Admin',
            organization_id: null,
            hospital_id: null,
            is_approved: true
          };
          setProfile(adminProfile);
          setAuthCachedData(`profile_${userId}`, adminProfile);
          setRole('platform_admin');
          setBasePrivilegeLevel('platform_admin');
          updateContextualPrivilegeLevel('platform_admin');
        }
      }
    } catch (error) {
      console.error('Error in fetchProfile:', error);
    } finally {
      fetchingProfile.current = false;
    }
  };

  const determineUserRole = async (userProfile: UserProfile) => {
    console.log('🔐 determineUserRole called with profile:', userProfile);
    try {
      // Check cache first
      const cacheKey = `user_roles_${userProfile.user_id}`;
      const cached = getAuthCachedData(cacheKey);
      if (cached) {
        console.log('AuthContext: Using cached user roles');
        setRole(cached.role);
        setBasePrivilegeLevel(cached.privilegeLevel);
        updateContextualPrivilegeLevel(cached.privilegeLevel);
        return;
      }

      // Check for hardcoded platform admin
      const developerEmails = ['tony@fusionduotech.com'];
      if (userProfile.email && developerEmails.includes(userProfile.email)) {
        console.log('🔐 Developer email detected, setting platform_admin:', userProfile.email);
        const roleData = { role: 'platform_admin' as UserRole, privilegeLevel: 'platform_admin' as PrivilegeLevel };
        setRole(roleData.role);
        setBasePrivilegeLevel(roleData.privilegeLevel);
        updateContextualPrivilegeLevel(roleData.privilegeLevel);
        setAuthCachedData(cacheKey, roleData);
        return;
      }

      // Get user roles from role assignments with privilege level from platform_roles
      const { data: roleAssignments, error } = await supabase.rpc('get_user_role_assignments', {
        p_user_id: userProfile.user_id
      });

      console.log('Fetching role assignments for user:', userProfile.user_id, { roleAssignments, error });

      if (error) {
        console.error('Error fetching role assignments:', error);
        // Default role for users with profiles but no role assignments
        setRole('veterinarian');
        setBasePrivilegeLevel('entity_admin');
        updateContextualPrivilegeLevel('entity_admin');
        return;
      }

      if (roleAssignments && roleAssignments.length > 0) {
        // Find the highest privilege role based on level from platform_roles
        let highestRole: UserRole = null;
        let highestPrivilege: PrivilegeLevel = null;
        let highestLevel = -1;

        for (const assignment of roleAssignments) {
          const roleName = assignment.role_name;
          const privilegeLevel = assignment.privilege_level;
          const level = assignment.level || 0;
          
          // Use the highest level role, and get privilege level directly from platform_roles
          if (level > highestLevel) {
            highestLevel = level;
            
            // Use actual system role name directly
            highestRole = roleName;
            
            // Use privilege level directly from platform_roles (now properly structured)
            highestPrivilege = privilegeLevel as PrivilegeLevel || 'entity_admin';
          }
        }

        console.log('Role determination result:', { highestRole, highestPrivilege, highestLevel, roleAssignments });
        const roleData = { 
          role: highestRole || 'veterinarian' as UserRole,
          privilegeLevel: highestPrivilege || 'entity_admin' as PrivilegeLevel 
        };
        console.log('🔐 Setting role data from system roles:', roleData);
        setRole(roleData.role);
        setBasePrivilegeLevel(roleData.privilegeLevel);
        updateContextualPrivilegeLevel(roleData.privilegeLevel);
        setAuthCachedData(cacheKey, roleData);
      } else {
        // Default role for users with profiles but no role assignments
        const roleData = { role: 'veterinarian' as UserRole, privilegeLevel: 'entity_admin' as PrivilegeLevel };
        setRole(roleData.role);
        setBasePrivilegeLevel(roleData.privilegeLevel);
        updateContextualPrivilegeLevel(roleData.privilegeLevel);
        setAuthCachedData(cacheKey, roleData);
      }
    } catch (error) {
      console.error('Error determining user role:', error);
      const roleData = { role: 'veterinarian' as UserRole, privilegeLevel: 'entity_admin' as PrivilegeLevel };
      setRole(roleData.role);
      setBasePrivilegeLevel(roleData.privilegeLevel);
      updateContextualPrivilegeLevel(roleData.privilegeLevel);
    }
  };

  const signUp = async (email: string, password: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl
      }
    });
    
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
      setProfile(null);
    setRole(null);
    setBasePrivilegeLevel(null);
    setPrivilegeLevel(null);
  };

  const getHomeRoute = () => {
    console.log('🏠 AuthContext getHomeRoute - User:', user?.email, 'Role:', role);
    
    // If no authenticated user, redirect to auth
    if (!user) {
      console.log('➡️ No user, redirecting to /auth');
      return '/auth';
    }
    
    // For authenticated users, always go to dashboard (Platform Admin Portal)
    // Platform ID validation should only happen during initial authentication, not navigation
    console.log('➡️ Authenticated user, redirecting to /dashboard');
    return '/dashboard';
  };

  // Update privilege level when route changes
  useEffect(() => {
    updateContextualPrivilegeLevel(basePrivilegeLevel);
  }, [location.pathname, basePrivilegeLevel]);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id);
        
        // Only synchronous state updates here
        setSession(session);
        setUser(session?.user ?? null);
        
        // Defer profile fetching with setTimeout to prevent deadlock
        if (session?.user) {
          setTimeout(() => {
            fetchProfile(session.user.id);
          }, 0);
        } else {
          setProfile(null);
          setRole(null);
          setBasePrivilegeLevel(null);
          setPrivilegeLevel(null);
          setLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          setTimeout(() => {
            fetchProfile(session.user.id).catch(error => {
              console.error('Error fetching profile:', error);
              setLoading(false);
            });
          }, 0);
        } else {
          setLoading(false);
        }
      })
      .catch(error => {
        console.error('Error getting session:', error);
        setLoading(false);
      });

    // Listen for auth refresh events from useAuthRefresh hook
    const handleAuthRefresh = (event: Event) => {
      const customEvent = event as CustomEvent;
      console.log('🔄 Auth refresh triggered:', customEvent.detail);
      if (user) {
        fetchProfile(user.id);
      }
    };

    window.addEventListener('auth-refresh', handleAuthRefresh);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('auth-refresh', handleAuthRefresh);
    };
  }, []);

  // Update loading state when authentication is fully resolved
  useEffect(() => {
    console.log('🔄 AuthContext: Loading state check - user:', !!user, 'profile:', profile !== null ? 'loaded' : 'null', 'loading:', loading);
    
    if (!user) {
      // No user - authentication check complete
      console.log('✅ AuthContext: No user, setting loading to false');
      setLoading(false);
    } else if (user && profile !== null) {
      // User exists and profile has been resolved (successfully or failed)
      console.log('✅ AuthContext: User and profile resolved, setting loading to false');
      setLoading(false);
    } else if (user && profile === null) {
      // User exists but profile is still being fetched - keep loading true
      console.log('⏳ AuthContext: User exists but profile still loading, keeping loading true');
      setLoading(true);
    }
  }, [user, profile]);

  const isAuthenticated = !!user && !!profile?.is_approved;
  // Platform admins don't need organization assignment - use base privilege level
  const needsOrganization = !!user && !!profile && !profile.organization_id && basePrivilegeLevel !== 'platform_admin';

  console.log('🔐 AuthContext DEBUG:', {
    hasUser: !!user,
    hasProfile: !!profile,
    isApproved: profile?.is_approved,
    isAuthenticated,
    privilegeLevel,
    loading
  });

  const getContextualPrivilegeLevel = () => {
    if (!user) return 'guest';
    
    const currentPath = window.location.pathname;
    console.log('🔍 Getting privilege level for path:', currentPath);
    
    // Platform admin routes (all routes in this app are platform admin routes)
    if (currentPath === '/dashboard' || 
        currentPath.startsWith('/organizations') || 
        currentPath.startsWith('/users') || 
        currentPath.startsWith('/settings') ||
        currentPath.startsWith('/pricing') ||
        currentPath.startsWith('/coupons') ||
        currentPath.startsWith('/channel-partners')) {
      return 'platform_admin';
    }
    
    return role || 'platform_admin';
  };

  const value: AuthContextType = {
    user,
    session,
    profile,
    role,
    userRole: role, // Alias for compatibility
    userPlatformId: profile?.user_platform_id || profile?.platform_id || null,
    privilegeLevel,
    basePrivilegeLevel,
    isAuthenticated,
    loading,
    needsOrganization,
    signUp,
    signIn,
    signOut,
    getHomeRoute,
    getContextualPrivilegeLevel,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
