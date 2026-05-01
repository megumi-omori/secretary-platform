// クライアントサイド専用（ブラウザで動く関数のみ）
// サーバーサイドの getSession/getUser は server.ts を直接使うこと
import { createClient } from '@/lib/supabase/client'

export async function signInWithGoogle(): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      scopes: 'https://www.googleapis.com/auth/calendar',
    },
  })
  if (error) throw error
}

export async function signOut(): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getClientSession() {
  const supabase = createClient()
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export async function getClientUser() {
  const supabase = createClient()
  const { data, error } = await supabase.auth.getUser()
  if (error) throw error
  return data.user
}
