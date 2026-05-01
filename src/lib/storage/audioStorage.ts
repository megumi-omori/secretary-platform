import { SupabaseClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

type TypedClient = SupabaseClient<Database>

const BUCKET_NAME = 'audio-files'

async function ensureBucketExists(supabase: TypedClient): Promise<void> {
  const { data: buckets } = await supabase.storage.listBuckets()
  const bucket = buckets?.find((b) => b.name === BUCKET_NAME)
  if (!bucket) {
    await supabase.storage.createBucket(BUCKET_NAME, { public: true })
  } else if (!bucket.public) {
    await supabase.storage.updateBucket(BUCKET_NAME, { public: true })
  }
}

export async function uploadAudioFile(
  supabase: TypedClient,
  userId: string,
  file: Blob,
  fileName: string,
): Promise<string> {
  await ensureBucketExists(supabase)

  const timestamp = Date.now()
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `${userId}/${timestamp}_${safeName}`

  const { error } = await supabase.storage.from(BUCKET_NAME).upload(path, file, {
    upsert: false,
  })
  if (error) throw error

  const { data, error: signError } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(path, 60 * 60 * 6) // 6時間
  if (signError || !data) throw signError ?? new Error('署名付きURLの生成に失敗しました')
  return data.signedUrl
}

export async function deleteAudioFile(
  supabase: TypedClient,
  path: string,
): Promise<void> {
  // path may be a full public URL — extract the storage path if so
  const storagePrefix = `/storage/v1/object/public/${BUCKET_NAME}/`
  const storagePath = path.includes(storagePrefix)
    ? path.substring(path.indexOf(storagePrefix) + storagePrefix.length)
    : path

  const { error } = await supabase.storage.from(BUCKET_NAME).remove([storagePath])
  if (error) throw error
}
