import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getTasksByUserId, createTask } from '@/lib/supabase/tasks'
import type { TaskInsert } from '@/types/database'

export async function GET() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const tasks = await getTasksByUserId(supabase, user.id)
    return NextResponse.json(tasks)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const payload: TaskInsert = {
      user_id: user.id,
      title: body.title,
      description: body.description ?? null,
      priority: body.priority ?? 'medium',
      due_date: body.due_date ?? null,
      status: 'pending',
    }
    const task = await createTask(supabase, payload)
    return NextResponse.json(task, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
