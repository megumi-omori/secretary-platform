import { SupabaseClient } from '@supabase/supabase-js'
import { Database, User, UserInsert, UserUpdate } from '@/types/database'

type TypedClient = SupabaseClient<Database>

export async function getUserById(client: TypedClient, id: string): Promise<User> {
  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function getUserByEmail(client: TypedClient, email: string): Promise<User | null> {
  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('email', email)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function createUser(client: TypedClient, user: UserInsert): Promise<User> {
  const { data, error } = await client
    .from('users')
    .insert(user)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateUser(
  client: TypedClient,
  id: string,
  updates: UserUpdate
): Promise<User> {
  const { data, error } = await client
    .from('users')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteUser(client: TypedClient, id: string): Promise<void> {
  const { error } = await client.from('users').delete().eq('id', id)
  if (error) throw error
}

export async function upsertUser(client: TypedClient, user: UserInsert): Promise<User> {
  const { data, error } = await client
    .from('users')
    .upsert(user, { onConflict: 'email' })
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Googleログイン後に auth.users の情報を public.users へ同期する。
 * id をキーに upsert するため、初回は INSERT、2回目以降は UPDATE になる。
 * サーバーサイド専用（service_role クライアントで呼び出すこと）。
 */
export async function syncAuthUser(
  client: TypedClient,
  authUser: {
    id: string
    email?: string
    user_metadata?: Record<string, string>
  }
): Promise<User> {
  const name: string =
    authUser.user_metadata?.full_name ??
    authUser.user_metadata?.name ??
    authUser.email?.split('@')[0] ??
    ''

  // Google の sub フィールドが Google アカウントの一意 ID
  const google_id: string | null =
    authUser.user_metadata?.sub ?? authUser.user_metadata?.provider_id ?? null

  const { data, error } = await client
    .from('users')
    .upsert(
      {
        id: authUser.id,
        email: authUser.email ?? '',
        name,
        google_id,
      },
      { onConflict: 'id' }
    )
    .select()
    .single()

  if (error) throw error
  return data
}
