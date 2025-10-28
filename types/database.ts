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
      users: {
        Row: {
          id: string
          email: string
          name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      player_profiles: {
        Row: {
          id: number
          user_id: string
          points_balance: number
          current_streak: number
          longest_streak: number
          monthly_score: number
          lifetime_score: number
          subscription_tier: string
          subscription_status: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          primary_role_id: number | null
          is_admin: boolean
          role_updated_at: string | null
          last_puzzle_completed_date: string | null
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          points_balance?: number
          current_streak?: number
          longest_streak?: number
          monthly_score?: number
          lifetime_score?: number
          subscription_tier?: string
          subscription_status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          primary_role_id?: number | null
          is_admin?: boolean
          role_updated_at?: string | null
          last_puzzle_completed_date?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          points_balance?: number
          current_streak?: number
          longest_streak?: number
          monthly_score?: number
          lifetime_score?: number
          subscription_tier?: string
          subscription_status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          primary_role_id?: number | null
          is_admin?: boolean
          role_updated_at?: string | null
          last_puzzle_completed_date?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      scoring_profiles: {
        Row: {
          id: number
          ulid: string
          name: string
          slug: string
          base_points: number
          hint_costs: Json | null
          speed_bonus: Json | null
          streak_bonus: Json | null
          is_default: boolean
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          ulid?: string
          name: string
          slug: string
          base_points?: number
          hint_costs?: Json | null
          speed_bonus?: Json | null
          streak_bonus?: Json | null
          is_default?: boolean
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          ulid?: string
          name?: string
          slug?: string
          base_points?: number
          hint_costs?: Json | null
          speed_bonus?: Json | null
          streak_bonus?: Json | null
          is_default?: boolean
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      puzzles: {
        Row: {
          id: number
          ulid: string
          reference: string | null
          title: string
          solution: string
          puzzle_type: string
          puzzle_year: string
          difficulty: string | null
          starting_points: number
          hint_allowance: number
          metadata: Json | null
          status: string
          publish_at: string | null
          released_at: string | null
          archive_available_at: string | null
          archive_type: string
          puzzle_number: number | null
          is_scored: boolean
          archive_access_tier: string
          scoring_profile_id: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          ulid?: string
          reference?: string | null
          title: string
          solution: string
          puzzle_type?: string
          puzzle_year: string
          difficulty?: string | null
          starting_points?: number
          hint_allowance?: number
          metadata?: Json | null
          status?: string
          publish_at?: string | null
          released_at?: string | null
          archive_available_at?: string | null
          archive_type?: string
          puzzle_number?: number | null
          is_scored?: boolean
          archive_access_tier?: string
          scoring_profile_id?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          ulid?: string
          reference?: string | null
          title?: string
          solution?: string
          puzzle_type?: string
          puzzle_year?: string
          difficulty?: string | null
          starting_points?: number
          hint_allowance?: number
          metadata?: Json | null
          status?: string
          publish_at?: string | null
          released_at?: string | null
          archive_available_at?: string | null
          archive_type?: string
          puzzle_number?: number | null
          is_scored?: boolean
          archive_access_tier?: string
          scoring_profile_id?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      puzzle_hints: {
        Row: {
          id: number
          puzzle_id: number
          sequence: number
          label: string | null
          body: string
          cost: number
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          puzzle_id: number
          sequence: number
          label?: string | null
          body: string
          cost?: number
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          puzzle_id?: number
          sequence?: number
          label?: string | null
          body?: string
          cost?: number
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      game_sessions: {
        Row: {
          id: number
          ulid: string
          puzzle_id: number
          user_id: string | null
          session_token: string | null
          started_at: string
          completed_at: string | null
          elapsed_seconds: number | null
          hints_unlocked: Json | null
          guesses: Json | null
          score_breakdown: Json | null
          final_score: number | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          ulid?: string
          puzzle_id: number
          user_id?: string | null
          session_token?: string | null
          started_at?: string
          completed_at?: string | null
          elapsed_seconds?: number | null
          hints_unlocked?: Json | null
          guesses?: Json | null
          score_breakdown?: Json | null
          final_score?: number | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          ulid?: string
          puzzle_id?: number
          user_id?: string | null
          session_token?: string | null
          started_at?: string
          completed_at?: string | null
          elapsed_seconds?: number | null
          hints_unlocked?: Json | null
          guesses?: Json | null
          score_breakdown?: Json | null
          final_score?: number | null
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      user_roles: {
        Row: {
          id: number
          name: string
          display_name: string
          description: string | null
          is_system_role: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          name: string
          display_name: string
          description?: string | null
          is_system_role?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          name?: string
          display_name?: string
          description?: string | null
          is_system_role?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      permissions: {
        Row: {
          id: number
          name: string
          display_name: string
          description: string | null
          resource: string
          action: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          name: string
          display_name: string
          description?: string | null
          resource: string
          action: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          name?: string
          display_name?: string
          description?: string | null
          resource?: string
          action?: string
          created_at?: string
          updated_at?: string
        }
      }
      role_permissions: {
        Row: {
          id: number
          role_id: number
          permission_id: number
          created_at: string
        }
        Insert: {
          id?: number
          role_id: number
          permission_id: number
          created_at?: string
        }
        Update: {
          id?: number
          role_id?: number
          permission_id?: number
          created_at?: string
        }
      }
      user_role_assignments: {
        Row: {
          id: number
          user_id: string
          role_id: number
          assigned_by: string | null
          assigned_at: string
          expires_at: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          role_id: number
          assigned_by?: string | null
          assigned_at?: string
          expires_at?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          role_id?: number
          assigned_by?: string | null
          assigned_at?: string
          expires_at?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

