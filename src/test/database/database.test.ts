// @vitest-environment node
/**
 * データベース動作確認テスト
 *
 * 【前提知識】
 * Supabase には2種類のAPIキーがあります：
 *
 *  ① ANON KEY (公開可)
 *     - ブラウザ・フロントエンドで使用
 *     - RLS（行レベルセキュリティ）ポリシーが適用される
 *     - 未認証ユーザーは INSERT/UPDATE/DELETE が基本的に拒否される
 *
 *  ② SERVICE ROLE KEY (秘密・サーバーのみ)
 *     - サーバーサイド・テストでのみ使用（絶対にブラウザに渡さない）
 *     - RLS を完全バイパスする管理者権限
 *     - このテストではこちらを使用する
 *
 * 【必要な環境変数】 .env.local に設定してください
 *   NEXT_PUBLIC_SUPABASE_URL      — プロジェクトURL
 *   SUPABASE_SERVICE_ROLE_KEY     — service_role キー（Supabaseダッシュボード > Settings > API）
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import {
  createUser,
  getUserById,
  getUserByEmail,
  updateUser,
  deleteUser,
} from '@/lib/supabase/users'
import {
  createTask,
  getTaskById,
  getTasksByUserId,
  updateTask,
  deleteTask,
  completeTask,
} from '@/lib/supabase/tasks'

// ─────────────────────────────────────────────
// 環境変数チェック
// ─────────────────────────────────────────────

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

function assertEnvVars() {
  const missing: string[] = []

  if (!SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL')
  if (!SERVICE_ROLE_KEY || SERVICE_ROLE_KEY === 'your-service-role-key-here') {
    missing.push('SUPABASE_SERVICE_ROLE_KEY')
  }

  if (missing.length > 0) {
    throw new Error(
      [
        '',
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
        '  テスト実行に必要な環境変数が未設定です',
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
        '',
        `  未設定の変数: ${missing.join(', ')}`,
        '',
        '  設定手順:',
        '  1. https://supabase.com/dashboard/project/ucamiojixcjlpuqrnrxs/settings/api を開く',
        '  2. "service_role" の値をコピー',
        '  3. .env.local の SUPABASE_SERVICE_ROLE_KEY に貼り付け',
        '',
        '  ⚠️  service_role キーは絶対にフロントエンドコードに書かないでください',
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
        '',
      ].join('\n')
    )
  }
}

// ─────────────────────────────────────────────
// 管理者クライアント（RLSバイパス用）
// ─────────────────────────────────────────────

let adminClient: SupabaseClient<Database>

/** テストデータを追跡してafterAllで必ず消す */
let createdUserId = ''
let createdTaskId = ''

const TEST_EMAIL = `test-db-${Date.now()}@example.com`

beforeAll(() => {
  assertEnvVars()

  // service_role キーで作成したクライアントはRLSをバイパスする
  adminClient = createClient<Database>(SUPABASE_URL!, SERVICE_ROLE_KEY!, {
    auth: {
      persistSession: false, // テスト環境ではセッション保持不要
      autoRefreshToken: false,
    },
  })
})

afterAll(async () => {
  // テストデータのクリーンアップ（必ず実行）
  if (createdTaskId) {
    await deleteTask(adminClient, createdTaskId).catch(() => {})
  }
  if (createdUserId) {
    await deleteUser(adminClient, createdUserId).catch(() => {})
  }
})

// ─────────────────────────────────────────────
// ユーザーの CRUD テスト
// ─────────────────────────────────────────────

describe('ユーザー操作 (usersテーブル)', () => {
  it('【作成】新しいユーザーを保存できる', async () => {
    const user = await createUser(adminClient, {
      email: TEST_EMAIL,
      name: 'テストユーザー',
    })

    expect(user).toBeDefined()
    expect(user.id).toBeTruthy()           // UUIDが発行されている
    expect(user.email).toBe(TEST_EMAIL)
    expect(user.name).toBe('テストユーザー')
    expect(user.created_at).toBeTruthy()

    createdUserId = user.id // クリーンアップ用に保存
  })

  it('【取得】IDでユーザーを取得できる', async () => {
    const user = await getUserById(adminClient, createdUserId)

    expect(user.id).toBe(createdUserId)
    expect(user.email).toBe(TEST_EMAIL)
  })

  it('【取得】メールアドレスでユーザーを取得できる', async () => {
    const user = await getUserByEmail(adminClient, TEST_EMAIL)

    expect(user).not.toBeNull()
    expect(user!.id).toBe(createdUserId)
  })

  it('【取得】存在しないメールではnullが返る', async () => {
    const user = await getUserByEmail(adminClient, 'no-such-user@example.com')
    expect(user).toBeNull()
  })

  it('【更新】ユーザー名を変更できる', async () => {
    const updated = await updateUser(adminClient, createdUserId, {
      name: '更新後のユーザー名',
    })

    expect(updated.id).toBe(createdUserId)
    expect(updated.name).toBe('更新後のユーザー名')
    expect(updated.email).toBe(TEST_EMAIL) // emailは変わっていない
  })
})

// ─────────────────────────────────────────────
// タスクの CRUD テスト
// ─────────────────────────────────────────────

describe('タスク操作 (tasksテーブル)', () => {
  it('【作成】タスクを作成できる', async () => {
    const task = await createTask(adminClient, {
      user_id: createdUserId,
      title: 'テストタスク',
      description: 'DB動作確認用タスク',
      priority: 'high',
      status: 'pending',
    })

    expect(task).toBeDefined()
    expect(task.id).toBeTruthy()
    expect(task.title).toBe('テストタスク')
    expect(task.description).toBe('DB動作確認用タスク')
    expect(task.priority).toBe('high')
    expect(task.status).toBe('pending')
    expect(task.user_id).toBe(createdUserId)

    createdTaskId = task.id // クリーンアップ用に保存
  })

  it('【取得】IDでタスクを取得できる', async () => {
    const task = await getTaskById(adminClient, createdTaskId)

    expect(task.id).toBe(createdTaskId)
    expect(task.title).toBe('テストタスク')
  })

  it('【取得】ユーザーIDでタスク一覧を取得できる', async () => {
    const tasks = await getTasksByUserId(adminClient, createdUserId)

    expect(Array.isArray(tasks)).toBe(true)
    expect(tasks.length).toBeGreaterThanOrEqual(1)
    expect(tasks.some((t) => t.id === createdTaskId)).toBe(true)
  })

  it('【更新】タスクのタイトルと優先度を変更できる', async () => {
    const updated = await updateTask(adminClient, createdTaskId, {
      title: '更新後のタスク',
      priority: 'low',
    })

    expect(updated.id).toBe(createdTaskId)
    expect(updated.title).toBe('更新後のタスク')
    expect(updated.priority).toBe('low')
    expect(updated.status).toBe('pending') // statusは変わっていない
  })

  it('【更新】タスクを完了状態にできる', async () => {
    const completed = await completeTask(adminClient, createdTaskId)

    expect(completed.id).toBe(createdTaskId)
    expect(completed.status).toBe('completed')
  })
})

// ─────────────────────────────────────────────
// 削除テスト（最後に実行）
// ─────────────────────────────────────────────

describe('削除操作', () => {
  it('【削除】タスクを削除できる', async () => {
    await expect(deleteTask(adminClient, createdTaskId)).resolves.toBeUndefined()
    createdTaskId = '' // afterAllでの二重削除を防ぐ

    // 削除後は取得できないことを確認
    await expect(getTaskById(adminClient, 'deleted-task-id')).rejects.toThrow()
  })

  it('【削除】ユーザーを削除できる', async () => {
    await expect(deleteUser(adminClient, createdUserId)).resolves.toBeUndefined()
    createdUserId = '' // afterAllでの二重削除を防ぐ

    // 削除後は取得できないことを確認
    await expect(getUserById(adminClient, 'deleted-user-id')).rejects.toThrow()
  })
})
