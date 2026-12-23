export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      completions: {
        Row: {
          created_at: string
          day: number
          device_id: string
          feedback: string | null
          id: string
          mistakes: NonNullable<Json>
          mood_after: number | null
          mood_before: number | null
          score: number | null
          score_max: number | null
          student_name: string
          theme_id: string
          theme_title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: number
          device_id: string
          feedback?: string | null
          id?: string
          mistakes?: NonNullable<Json>
          mood_after?: number | null
          mood_before?: number | null
          score?: number | null
          score_max?: number | null
          student_name: string
          theme_id: string
          theme_title?: string
        }
        Update: {
          created_at?: string
          day?: number
          device_id?: string
          feedback?: string | null
          id?: string
          mistakes?: NonNullable<Json>
          mood_after?: number | null
          mood_before?: number | null
          score?: number | null
          score_max?: number | null
          student_name?: string
          theme_id?: string
          theme_title?: string
        }
        Relationships: []
      }
      recordings: {
        Row: {
          coach_comment: string | null
          created_at: string
          day: number
          day_title: string | null
          device_id: string
          id: string
          model: string
          path: string
          prompt_fr: string
          student_name: string
          theme_id: string
          theme_title: string
        }
        ComputedFields: never
        Insert: {
          coach_comment?: string | null
          created_at?: string
          day: number
          day_title?: string | null
          device_id: string
          id?: string
          model: string
          path: string
          prompt_fr: string
          student_name: string
          theme_id: string
          theme_title: string
        }
        Update: {
          coach_comment?: string | null
          created_at?: string
          day?: number
          day_title?: string | null
          device_id?: string
          id?: string
          model?: string
          path?: string
          prompt_fr?: string
          student_name?: string
          theme_id?: string
          theme_title?: string
        }
        Relationships: []
      }
      student_codes: {
        Row: {
          created_at: string
          device_id: string
          display_name: string
          failed_attempts: number
          locked_until: string | null
          name_key: string
          pin_hash: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          display_name: string
          failed_attempts?: number
          locked_until?: string | null
          name_key: string
          pin_hash?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          device_id?: string
          display_name?: string
          failed_attempts?: number
          locked_until?: string | null
          name_key?: string
          pin_hash?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      student_history_links: {
        Row: {
          history_id: string
          name_key: string
        }
        ComputedFields: never
        Insert: {
          history_id: string
          name_key: string
        }
        Update: {
          history_id?: string
          name_key?: string
        }
        Relationships: []
      }
      student_sessions: {
        Row: {
          expires_at: string
          history_id: string
          name_key: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          history_id: string
          name_key: string
          token_hash: string
        }
        Update: {
          expires_at?: string
          history_id?: string
          name_key?: string
          token_hash?: string
        }
        Relationships: []
      }
      themes: {
        Row: {
          assigned_to: string | null
          created_at: string
          days: NonNullable<Json>
          grade: string
          id: string
          pitch_fr: string
          plan_name: string | null
          source_names: string[]
          status: string
          term: number
          title: string
          title_fr: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          created_at?: string
          days?: NonNullable<Json>
          grade?: string
          id?: string
          pitch_fr?: string
          plan_name?: string | null
          source_names?: string[]
          status?: string
          term?: number
          title: string
          title_fr?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          days?: NonNullable<Json>
          grade?: string
          id?: string
          pitch_fr?: string
          plan_name?: string | null
          source_names?: string[]
          status?: string
          term?: number
          title?: string
          title_fr?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      coach_exists: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "coach"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["coach"],
    },
  },
} as const
