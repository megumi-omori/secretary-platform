import { SupabaseClient } from '@supabase/supabase-js'
import { Database, Document, DocumentInsert, DocumentUpdate } from '@/types/database'

type TypedClient = SupabaseClient<Database>
type DocumentType = 'proofread' | 'minutes' | 'research'

export async function getDocumentsByUserId(
  client: TypedClient,
  userId: string
): Promise<Document[]> {
  const { data, error } = await client
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function getDocumentById(client: TypedClient, id: string): Promise<Document> {
  const { data, error } = await client
    .from('documents')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function getDocumentsByType(
  client: TypedClient,
  userId: string,
  type: DocumentType
): Promise<Document[]> {
  const { data, error } = await client
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .eq('type', type)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createDocument(
  client: TypedClient,
  document: DocumentInsert
): Promise<Document> {
  const { data, error } = await client
    .from('documents')
    .insert(document)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateDocument(
  client: TypedClient,
  id: string,
  updates: DocumentUpdate
): Promise<Document> {
  const { data, error } = await client
    .from('documents')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteDocument(client: TypedClient, id: string): Promise<void> {
  const { error } = await client.from('documents').delete().eq('id', id)
  if (error) throw error
}
