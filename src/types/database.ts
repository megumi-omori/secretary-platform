export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string | null
          google_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name?: string | null
          google_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          google_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          id: string
          user_id: string | null
          title: string
          description: string | null
          priority: 'high' | 'medium' | 'low' | null
          due_date: string | null
          status: 'pending' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          title: string
          description?: string | null
          priority?: 'high' | 'medium' | 'low' | null
          due_date?: string | null
          status?: 'pending' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          title?: string
          description?: string | null
          priority?: 'high' | 'medium' | 'low' | null
          due_date?: string | null
          status?: 'pending' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'tasks_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
      documents: {
        Row: {
          id: string
          user_id: string | null
          type: 'proofread' | 'minutes' | 'research' | null
          title: string
          original_content: string | null
          processed_content: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          type?: 'proofread' | 'minutes' | 'research' | null
          title: string
          original_content?: string | null
          processed_content?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          type?: 'proofread' | 'minutes' | 'research' | null
          title?: string
          original_content?: string | null
          processed_content?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'documents_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
      writing_styles: {
        Row: {
          id: string
          user_id: string | null
          style_patterns: Json | null
          sample_count: number
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          style_patterns?: Json | null
          sample_count?: number
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          style_patterns?: Json | null
          sample_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'writing_styles_user_id_fkey'
            columns: ['user_id']
            isOneToOne: true
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

// 便利な型エイリアス
export type User = Database['public']['Tables']['users']['Row']
export type UserInsert = Database['public']['Tables']['users']['Insert']
export type UserUpdate = Database['public']['Tables']['users']['Update']

export type Task = Database['public']['Tables']['tasks']['Row']
export type TaskInsert = Database['public']['Tables']['tasks']['Insert']
export type TaskUpdate = Database['public']['Tables']['tasks']['Update']

export type Document = Database['public']['Tables']['documents']['Row']
export type DocumentInsert = Database['public']['Tables']['documents']['Insert']
export type DocumentUpdate = Database['public']['Tables']['documents']['Update']

export type WritingStyle = Database['public']['Tables']['writing_styles']['Row']
export type WritingStyleInsert = Database['public']['Tables']['writing_styles']['Insert']
export type WritingStyleUpdate = Database['public']['Tables']['writing_styles']['Update']
