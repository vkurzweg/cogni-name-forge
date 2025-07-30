export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      approved_names: {
        Row: {
          approved_name: string
          approver_name: string | null
          budget_range: string | null
          category: string | null
          created_at: string
          created_by_name: string | null
          department: string | null
          geographic_scope: string | null
          id: string
          keywords: string | null
          launch_date: string | null
          launch_timeline: string | null
          product_description: string | null
          review_id: string
          submission_id: string
          tags: string[] | null
          target_audience: string | null
        }
        Insert: {
          approved_name: string
          approver_name?: string | null
          budget_range?: string | null
          category?: string | null
          created_at?: string
          created_by_name?: string | null
          department?: string | null
          geographic_scope?: string | null
          id?: string
          keywords?: string | null
          launch_date?: string | null
          launch_timeline?: string | null
          product_description?: string | null
          review_id: string
          submission_id: string
          tags?: string[] | null
          target_audience?: string | null
        }
        Update: {
          approved_name?: string
          approver_name?: string | null
          budget_range?: string | null
          category?: string | null
          created_at?: string
          created_by_name?: string | null
          department?: string | null
          geographic_scope?: string | null
          id?: string
          keywords?: string | null
          launch_date?: string | null
          launch_timeline?: string | null
          product_description?: string | null
          review_id?: string
          submission_id?: string
          tags?: string[] | null
          target_audience?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "approved_names_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approved_names_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          department: string | null
          email: string
          full_name: string | null
          id: string
          role: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          department?: string | null
          email: string
          full_name?: string | null
          id?: string
          role?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          department?: string | null
          email?: string
          full_name?: string | null
          id?: string
          role?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          created_at: string
          decision: string
          feedback: string | null
          final_additional_notes: string | null
          final_brand_guidelines: string | null
          final_budget_range: string | null
          final_competition_analysis: string | null
          final_cultural_considerations: string | null
          final_domain_availability: string | null
          final_geographic_scope: string | null
          final_key_features: string | null
          final_launch_timeline: string | null
          final_naming_rationale: string | null
          final_previous_names_considered: string | null
          final_product_category: string | null
          final_product_description: string | null
          final_product_name: string | null
          final_product_type: string | null
          final_regulatory_requirements: string | null
          final_social_media_availability: string | null
          final_stakeholder_preferences: string | null
          final_target_audience: string | null
          final_trademark_considerations: string | null
          final_unique_value_proposition: string | null
          id: string
          reviewer_id: string
          reviewer_notes: string | null
          submission_id: string
          suggested_changes: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          decision: string
          feedback?: string | null
          final_additional_notes?: string | null
          final_brand_guidelines?: string | null
          final_budget_range?: string | null
          final_competition_analysis?: string | null
          final_cultural_considerations?: string | null
          final_domain_availability?: string | null
          final_geographic_scope?: string | null
          final_key_features?: string | null
          final_launch_timeline?: string | null
          final_naming_rationale?: string | null
          final_previous_names_considered?: string | null
          final_product_category?: string | null
          final_product_description?: string | null
          final_product_name?: string | null
          final_product_type?: string | null
          final_regulatory_requirements?: string | null
          final_social_media_availability?: string | null
          final_stakeholder_preferences?: string | null
          final_target_audience?: string | null
          final_trademark_considerations?: string | null
          final_unique_value_proposition?: string | null
          id?: string
          reviewer_id: string
          reviewer_notes?: string | null
          submission_id: string
          suggested_changes?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          decision?: string
          feedback?: string | null
          final_additional_notes?: string | null
          final_brand_guidelines?: string | null
          final_budget_range?: string | null
          final_competition_analysis?: string | null
          final_cultural_considerations?: string | null
          final_domain_availability?: string | null
          final_geographic_scope?: string | null
          final_key_features?: string | null
          final_launch_timeline?: string | null
          final_naming_rationale?: string | null
          final_previous_names_considered?: string | null
          final_product_category?: string | null
          final_product_description?: string | null
          final_product_name?: string | null
          final_product_type?: string | null
          final_regulatory_requirements?: string | null
          final_social_media_availability?: string | null
          final_stakeholder_preferences?: string | null
          final_target_audience?: string | null
          final_trademark_considerations?: string | null
          final_unique_value_proposition?: string | null
          id?: string
          reviewer_id?: string
          reviewer_notes?: string | null
          submission_id?: string
          suggested_changes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          additional_notes: string | null
          brand_guidelines: string | null
          budget_range: string | null
          competition_analysis: string | null
          created_at: string
          cultural_considerations: string | null
          domain_availability: string | null
          geographic_scope: string | null
          id: string
          key_features: string | null
          launch_timeline: string | null
          naming_rationale: string | null
          previous_names_considered: string | null
          priority_level: string | null
          product_category: string | null
          product_description: string | null
          product_name: string
          product_type: string | null
          regulatory_requirements: string | null
          social_media_availability: string | null
          stakeholder_preferences: string | null
          status: string | null
          target_audience: string | null
          trademark_considerations: string | null
          unique_value_proposition: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          additional_notes?: string | null
          brand_guidelines?: string | null
          budget_range?: string | null
          competition_analysis?: string | null
          created_at?: string
          cultural_considerations?: string | null
          domain_availability?: string | null
          geographic_scope?: string | null
          id?: string
          key_features?: string | null
          launch_timeline?: string | null
          naming_rationale?: string | null
          previous_names_considered?: string | null
          priority_level?: string | null
          product_category?: string | null
          product_description?: string | null
          product_name: string
          product_type?: string | null
          regulatory_requirements?: string | null
          social_media_availability?: string | null
          stakeholder_preferences?: string | null
          status?: string | null
          target_audience?: string | null
          trademark_considerations?: string | null
          unique_value_proposition?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          additional_notes?: string | null
          brand_guidelines?: string | null
          budget_range?: string | null
          competition_analysis?: string | null
          created_at?: string
          cultural_considerations?: string | null
          domain_availability?: string | null
          geographic_scope?: string | null
          id?: string
          key_features?: string | null
          launch_timeline?: string | null
          naming_rationale?: string | null
          previous_names_considered?: string | null
          priority_level?: string | null
          product_category?: string | null
          product_description?: string | null
          product_name?: string
          product_type?: string | null
          regulatory_requirements?: string | null
          social_media_availability?: string | null
          stakeholder_preferences?: string | null
          status?: string | null
          target_audience?: string | null
          trademark_considerations?: string | null
          unique_value_proposition?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      get_user_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      has_role: {
        Args: {
          _user_id: string
          _role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "submitter" | "reviewer" | "admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["submitter", "reviewer", "admin"],
    },
  },
} as const
