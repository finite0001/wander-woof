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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          practice: string | null
          subject: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          practice?: string | null
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          practice?: string | null
          subject?: string
        }
        Relationships: []
      }
      information_requests: {
        Row: {
          additional_message: string | null
          created_at: string
          id: string
          requested_by: string | null
          requested_items: string[]
          sent_to_email: string
          submission_id: string
        }
        Insert: {
          additional_message?: string | null
          created_at?: string
          id?: string
          requested_by?: string | null
          requested_items: string[]
          sent_to_email: string
          submission_id: string
        }
        Update: {
          additional_message?: string | null
          created_at?: string
          id?: string
          requested_by?: string | null
          requested_items?: string[]
          sent_to_email?: string
          submission_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      regulation_changes: {
        Row: {
          change_details: string | null
          change_summary: string
          created_at: string
          detected_at: string
          id: string
          is_reviewed: boolean
          new_hash: string
          previous_hash: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
        }
        Insert: {
          change_details?: string | null
          change_summary: string
          created_at?: string
          detected_at?: string
          id?: string
          is_reviewed?: boolean
          new_hash: string
          previous_hash?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
        }
        Update: {
          change_details?: string | null
          change_summary?: string
          created_at?: string
          detected_at?: string
          id?: string
          is_reviewed?: boolean
          new_hash?: string
          previous_hash?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulation_changes_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "regulation_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      regulation_sources: {
        Row: {
          country: string
          created_at: string
          id: string
          is_active: boolean
          last_content_hash: string | null
          last_content_summary: string | null
          last_scraped_at: string | null
          source_type: string
          title: string
          updated_at: string
          url: string
        }
        Insert: {
          country: string
          created_at?: string
          id?: string
          is_active?: boolean
          last_content_hash?: string | null
          last_content_summary?: string | null
          last_scraped_at?: string | null
          source_type: string
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          is_active?: boolean
          last_content_hash?: string | null
          last_content_summary?: string | null
          last_scraped_at?: string | null
          source_type?: string
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          created_at: string
          date_of_birth: string
          destination_address: string | null
          destination_country: string
          extracted_data: Json | null
          id: string
          is_direct_flight: boolean | null
          is_neutered: boolean
          microchip_date: string
          microchip_number: string
          notes: string[]
          origin_address: string | null
          owner_address: string
          owner_email: string
          owner_name: string
          owner_phone: string
          owner_user_id: string | null
          pet_breed: string
          pet_name: string
          pet_species: string
          processing_status: Database["public"]["Enums"]["processing_status"]
          sex: string
          status: Database["public"]["Enums"]["submission_status"]
          travel_date: string
          travel_mode: string | null
          travel_purpose: string | null
          updated_at: string
          uploaded_files: Json
          verified_document_ids: string[]
        }
        Insert: {
          created_at?: string
          date_of_birth: string
          destination_address?: string | null
          destination_country: string
          extracted_data?: Json | null
          id: string
          is_direct_flight?: boolean | null
          is_neutered?: boolean
          microchip_date: string
          microchip_number: string
          notes?: string[]
          origin_address?: string | null
          owner_address: string
          owner_email: string
          owner_name: string
          owner_phone: string
          owner_user_id?: string | null
          pet_breed: string
          pet_name: string
          pet_species: string
          processing_status?: Database["public"]["Enums"]["processing_status"]
          sex: string
          status?: Database["public"]["Enums"]["submission_status"]
          travel_date: string
          travel_mode?: string | null
          travel_purpose?: string | null
          updated_at?: string
          uploaded_files?: Json
          verified_document_ids?: string[]
        }
        Update: {
          created_at?: string
          date_of_birth?: string
          destination_address?: string | null
          destination_country?: string
          extracted_data?: Json | null
          id?: string
          is_direct_flight?: boolean | null
          is_neutered?: boolean
          microchip_date?: string
          microchip_number?: string
          notes?: string[]
          origin_address?: string | null
          owner_address?: string
          owner_email?: string
          owner_name?: string
          owner_phone?: string
          owner_user_id?: string | null
          pet_breed?: string
          pet_name?: string
          pet_species?: string
          processing_status?: Database["public"]["Enums"]["processing_status"]
          sex?: string
          status?: Database["public"]["Enums"]["submission_status"]
          travel_date?: string
          travel_mode?: string | null
          travel_purpose?: string | null
          updated_at?: string
          uploaded_files?: Json
          verified_document_ids?: string[]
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
          role?: Database["public"]["Enums"]["app_role"]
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "customer"
      processing_status: "idle" | "processing" | "complete" | "error"
      submission_status: "new" | "in_review" | "completed"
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
      app_role: ["admin", "customer"],
      processing_status: ["idle", "processing", "complete", "error"],
      submission_status: ["new", "in_review", "completed"],
    },
  },
} as const
