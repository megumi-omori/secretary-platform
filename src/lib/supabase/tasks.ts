import { SupabaseClient } from '@supabase/supabase-js'
import { Database, Task, TaskInsert, TaskUpdate } from '@/types/database'

type TypedClient = SupabaseClient<Database>

export async function getTasksByUserId(client: TypedClient, userId: string): Promise<Task[]> {
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function getTaskById(client: TypedClient, id: string): Promise<Task> {
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function getTasksByStatus(
  client: TypedClient,
  userId: string,
  status: Task['status']
): Promise<Task[]> {
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .eq('status', status)
    .order('due_date', { ascending: true, nullsFirst: false })

  if (error) throw error
  return data
}

export async function createTask(client: TypedClient, task: TaskInsert): Promise<Task> {
  // 誰のデータを insert しようとしているか確認
  const { data: { user } } = await client.auth.getUser()
  console.log('current user:', user)
  console.log('insert payload:', task)

  const { data, error } = await client
    .from('tasks')
    .insert(task)
    .select()
    .single()

  console.log('insert error:', error)
  console.log('insert data:', data)

  if (error) throw error
  return data
}

export async function updateTask(
  client: TypedClient,
  id: string,
  updates: TaskUpdate
): Promise<Task> {
  const { data, error } = await client
    .from('tasks')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteTask(client: TypedClient, id: string): Promise<void> {
  const { error } = await client.from('tasks').delete().eq('id', id)
  if (error) throw error
}

export async function completeTask(client: TypedClient, id: string): Promise<Task> {
  return updateTask(client, id, { status: 'completed' })
}
