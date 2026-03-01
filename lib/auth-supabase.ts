import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseAnonKey)

// =====================================================
// Auth Functions
// =====================================================

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        console.error('Sign in error:', error)
        throw new Error(error.message || 'Failed to sign in')
    }

    return data
}

/**
 * Sign out
 */
export async function signOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
        console.error('Sign out error:', error)
        throw new Error('Failed to sign out')
    }
}

/**
 * Get current user
 */
export async function getUser() {
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error) {
        console.error('Get user error:', error)
        return null
    }

    return user
}

/**
 * Get current session
 */
export async function getSession() {
    const { data: { session }, error } = await supabase.auth.getSession()

    if (error) {
        console.error('Get session error:', error)
        return null
    }

    return session
}

/**
 * Verify admin role
 */
export async function verifyAdminRole(): Promise<boolean> {
    const user = await getUser()

    if (!user) {
        return false
    }

    // Check user metadata for admin role
    return user.user_metadata?.role === 'admin' || user.user_metadata?.isAdmin === true
}

/**
 * Set admin role for a user
 */
export async function setAdminRole(userId: string): Promise<void> {
    const { error } = await supabase.auth.admin.updateUserById(userId, {
        user_metadata: {
            role: 'admin',
            isAdmin: true,
        },
    })

    if (error) {
        console.error('Set admin role error:', error)
        throw new Error('Failed to set admin role')
    }
}
