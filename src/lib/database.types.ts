export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      buckets: {
        Row: {
          id: string
          name: string
          color: string
          is_default: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          color?: string
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          color?: string
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          name: string
          assigned_to: string
          start_date: string
          end_date: string
          priority: 'Low' | 'Medium' | 'High' | 'Critical'
          fee: string
          outcome: 'Awarded' | 'Panel' | 'Pending' | 'Re-Advertised' | 'Cancelled' | 'Unsuccessful'
          percent_complete: number
          bucket_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          assigned_to?: string
          start_date: string
          end_date: string
          priority?: 'Low' | 'Medium' | 'High' | 'Critical'
          fee?: string
          outcome?: 'Awarded' | 'Panel' | 'Pending' | 'Re-Advertised' | 'Cancelled' | 'Unsuccessful'
          percent_complete?: number
          bucket_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          assigned_to?: string
          start_date?: string
          end_date?: string
          priority?: 'Low' | 'Medium' | 'High' | 'Critical'
          fee?: string
          outcome?: 'Awarded' | 'Panel' | 'Pending' | 'Re-Advertised' | 'Cancelled' | 'Unsuccessful'
          percent_complete?: number
          bucket_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      checklist_items: {
        Row: {
          id: string
          task_id: string
          text: string
          completed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          text: string
          completed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          text?: string
          completed?: boolean
          created_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          task_id: string
          text: string
          username: string
          timestamp: string
        }
        Insert: {
          id?: string
          task_id: string
          text: string
          username?: string
          timestamp?: string
        }
        Update: {
          id?: string
          task_id?: string
          text?: string
          username?: string
          timestamp?: string
        }
      }
    }
  }
}