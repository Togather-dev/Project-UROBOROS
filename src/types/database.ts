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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      announcement_files: {
        Row: {
          announcement_id: string
          created_at: string
          id: string
          name: string
          type: string
          url: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          id?: string
          name: string
          type: string
          url: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          id?: string
          name?: string
          type?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_files_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_likes: {
        Row: {
          announcement_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_likes_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_ministries: {
        Row: {
          announcement_id: string
          created_at: string
          ministry_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id?: string
          created_at?: string
          ministry_id?: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          ministry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_groups_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_ministries_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          content: string
          created_at: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          group_id: string | null
          id: string
          like_count: number | null
          ministry_id: string | null
          subgroup_id: string | null
          title: string
          user_id: string
          visibility: Database["public"]["Enums"]["visibility"]
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          group_id?: string | null
          id?: string
          like_count?: number | null
          ministry_id?: string | null
          subgroup_id?: string | null
          title: string
          user_id: string
          visibility: Database["public"]["Enums"]["visibility"]
        }
        Update: {
          content?: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          group_id?: string | null
          id?: string
          like_count?: number | null
          ministry_id?: string | null
          subgroup_id?: string | null
          title?: string
          user_id?: string
          visibility?: Database["public"]["Enums"]["visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "announcements_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_subgroup_id_fkey"
            columns: ["subgroup_id"]
            isOneToOne: false
            referencedRelation: "sub_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          attended: boolean | null
          attendee_id: string | null
          attendee_type: string
          created_at: string | null
          event_id: string
          family_id: string | null
          first_name: string | null
          id: string
          last_name: string | null
          main_applicant: boolean | null
          mobile_number: string | null
          registered_by: string | null
          registration_code: string | null
          ticket_id: number | null
          time_attended: string | null
          time_out: string | null
        }
        ComputedFields: never
        Insert: {
          attended?: boolean | null
          attendee_id?: string | null
          attendee_type: string
          created_at?: string | null
          event_id: string
          family_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          main_applicant?: boolean | null
          mobile_number?: string | null
          registered_by?: string | null
          registration_code?: string | null
          ticket_id?: number | null
          time_attended?: string | null
          time_out?: string | null
        }
        Update: {
          attended?: boolean | null
          attendee_id?: string | null
          attendee_type?: string
          created_at?: string | null
          event_id?: string
          family_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          main_applicant?: boolean | null
          mobile_number?: string | null
          registered_by?: string | null
          registration_code?: string | null
          ticket_id?: number | null
          time_attended?: string | null
          time_out?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_registered_by_fkey"
            columns: ["registered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_update_logs: {
        Row: {
          attendance_id: string | null
          contact_number: string | null
          family_id: string | null
          first_name: string | null
          id: string
          last_name: string | null
          updated_at: string | null
          updatedby_id: string | null
        }
        ComputedFields: never
        Insert: {
          attendance_id?: string | null
          contact_number?: string | null
          family_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          updated_at?: string | null
          updatedby_id?: string | null
        }
        Update: {
          attendance_id?: string | null
          contact_number?: string | null
          family_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          updated_at?: string | null
          updatedby_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_update_logs_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendance"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_update_logs_updatedby_id_fkey"
            columns: ["updatedby_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      children: {
        Row: {
          created_at: string
          family_id: string | null
          first_name: string | null
          id: string
          last_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
        }
        Update: {
          created_at?: string
          family_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "children_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "family_group"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          announcement_id: string | null
          content: string
          created_at: string
          edited: boolean | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id?: string | null
          content: string
          created_at?: string
          edited?: boolean | null
          id?: string
          user_id: string
        }
        Update: {
          announcement_id?: string | null
          content?: string
          created_at?: string
          edited?: boolean | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      confirmation_registrations: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: NonNullable<Json>
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "confimation_registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      consultations: {
        Row: {
          created_at: string
          family_id: string | null
          id: string
          optional_reason: string | null
          preference_a: Database["public"]["Enums"]["consultation_preferences"]
          preference_b: Database["public"]["Enums"]["consultation_preferences"]
          preference_c: Database["public"]["Enums"]["consultation_preferences"]
          preference_mass: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id?: string | null
          id?: string
          optional_reason?: string | null
          preference_a: Database["public"]["Enums"]["consultation_preferences"]
          preference_b: Database["public"]["Enums"]["consultation_preferences"]
          preference_c: Database["public"]["Enums"]["consultation_preferences"]
          preference_mass: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          family_id?: string | null
          id?: string
          optional_reason?: string | null
          preference_a?: Database["public"]["Enums"]["consultation_preferences"]
          preference_b?: Database["public"]["Enums"]["consultation_preferences"]
          preference_c?: Database["public"]["Enums"]["consultation_preferences"]
          preference_mass?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consultations_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "family_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      disliked_comments: {
        Row: {
          announcement_id: string | null
          comment_id: string | null
          created_at: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          announcement_id?: string | null
          comment_id?: string | null
          created_at?: string
          id?: string
          user_id?: string | null
        }
        Update: {
          announcement_id?: string | null
          comment_id?: string | null
          created_at?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "disliked_comments_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disliked_comments_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disliked_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      event_categories: {
        Row: {
          created_at: string
          creator_id: string | null
          id: string
          name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_id?: string | null
          id?: string
          name?: string | null
        }
        Update: {
          created_at?: string
          creator_id?: string | null
          id?: string
          name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_categories_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      event_series: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          data_scope: Database["public"]["Enums"]["data_scope"]
          description: string | null
          end_date: string | null
          event_time: string | null
          frequency: Database["public"]["Enums"]["event_frequency"]
          id: string
          image_url: string | null
          ministry_id: string | null
          name: string
          occurrence_count: number | null
          requires_attendance: boolean
          start_date: string
          updated_at: string
          visibility: Database["public"]["Enums"]["visibility"]
          week_of_month: number | null
          weekday: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          description?: string | null
          end_date?: string | null
          event_time?: string | null
          frequency: Database["public"]["Enums"]["event_frequency"]
          id?: string
          image_url?: string | null
          ministry_id?: string | null
          name: string
          occurrence_count?: number | null
          requires_attendance?: boolean
          start_date: string
          updated_at?: string
          visibility: Database["public"]["Enums"]["visibility"]
          week_of_month?: number | null
          weekday?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          description?: string | null
          end_date?: string | null
          event_time?: string | null
          frequency?: Database["public"]["Enums"]["event_frequency"]
          id?: string
          image_url?: string | null
          ministry_id?: string | null
          name?: string
          occurrence_count?: number | null
          requires_attendance?: boolean
          start_date?: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["visibility"]
          week_of_month?: number | null
          weekday?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "event_series_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_series_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      event_volunteers: {
        Row: {
          assigned_at: string | null
          assigner_id: string | null
          event_id: string | null
          id: string
          replaced: boolean | null
          replacedby_id: string | null
          volunteer_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          assigner_id?: string | null
          event_id?: string | null
          id?: string
          replaced?: boolean | null
          replacedby_id?: string | null
          volunteer_id: string
        }
        Update: {
          assigned_at?: string | null
          assigner_id?: string | null
          event_id?: string | null
          id?: string
          replaced?: boolean | null
          replacedby_id?: string | null
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_volunteers_assigner_id_fkey"
            columns: ["assigner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_volunteers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_volunteers_replacedby_id_fkey"
            columns: ["replacedby_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_volunteers_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          cancelled_at: string | null
          cancelled_by: string | null
          category: string | null
          created_at: string | null
          created_by: string | null
          data_scope: Database["public"]["Enums"]["data_scope"]
          date: string
          description: string | null
          id: string
          image_url: string | null
          ministry_id: string | null
          name: string
          original_occurrence_date: string | null
          overridden_fields: string[]
          requires_attendance: boolean | null
          series_id: string | null
          time: string | null
          updated_at: string | null
          visibility: Database["public"]["Enums"]["visibility"] | null
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          date: string
          description?: string | null
          id?: string
          image_url?: string | null
          ministry_id?: string | null
          name: string
          original_occurrence_date?: string | null
          overridden_fields?: string[]
          requires_attendance?: boolean | null
          series_id?: string | null
          time?: string | null
          updated_at?: string | null
          visibility?: Database["public"]["Enums"]["visibility"] | null
        }
        Update: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          date?: string
          description?: string | null
          id?: string
          image_url?: string | null
          ministry_id?: string | null
          name?: string
          original_occurrence_date?: string | null
          overridden_fields?: string[]
          requires_attendance?: boolean | null
          series_id?: string | null
          time?: string | null
          updated_at?: string | null
          visibility?: Database["public"]["Enums"]["visibility"] | null
        }
        Relationships: [
          {
            foreignKeyName: "events_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_ministryId_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "event_series"
            referencedColumns: ["id"]
          },
        ]
      }
      expo_push_tokens: {
        Row: {
          created_at: string
          device: string
          id: string
          is_active: boolean
          token: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device: string
          id?: string
          is_active: boolean
          token?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device?: string
          id?: string
          is_active?: boolean
          token?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expo_push_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      family_group: {
        Row: {
          created_at: string | null
          data_scope: Database["public"]["Enums"]["data_scope"]
          id: string
          merged_at: string | null
          merged_into_family_id: string | null
          user_id: string | null
          walk_in_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          id?: string
          merged_at?: string | null
          merged_into_family_id?: string | null
          user_id?: string | null
          walk_in_user_id?: string | null
        }
        Update: {
          created_at?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          id?: string
          merged_at?: string | null
          merged_into_family_id?: string | null
          user_id?: string | null
          walk_in_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "family_group_merged_into_family_id_fkey"
            columns: ["merged_into_family_id"]
            isOneToOne: false
            referencedRelation: "family_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_group_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      family_invitations: {
        Row: {
          accepted: boolean | null
          created_at: string | null
          email: string | null
          expires_at: string | null
          family_id: string | null
          id: string
          invitee_id: string | null
          inviter_id: string | null
          responded_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean | null
          created_at?: string | null
          email?: string | null
          expires_at?: string | null
          family_id?: string | null
          id?: string
          invitee_id?: string | null
          inviter_id?: string | null
          responded_at?: string | null
          status?: string
        }
        Update: {
          accepted?: boolean | null
          created_at?: string | null
          email?: string | null
          expires_at?: string | null
          family_id?: string | null
          id?: string
          invitee_id?: string | null
          inviter_id?: string | null
          responded_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_invitations_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "family_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_invitations_invitee_id_fkey"
            columns: ["invitee_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_invitations_inviter_id_fkey"
            columns: ["inviter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_request_files: {
        Row: {
          bucket_id: string
          created_at: string
          feature_request_id: string
          file_size: number | null
          id: string
          mime_type: string | null
          name: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          bucket_id?: string
          created_at?: string
          feature_request_id: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          name: string
          storage_path: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          feature_request_id?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          name?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_request_files_feature_request_id_fkey"
            columns: ["feature_request_id"]
            isOneToOne: false
            referencedRelation: "feature_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_requests: {
        Row: {
          admin_response: string | null
          created_at: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          description: string
          id: string
          reason: string | null
          responded_at: string | null
          responded_by: string | null
          source: string
          status: Database["public"]["Enums"]["feature_request_status"]
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          description: string
          id?: string
          reason?: string | null
          responded_at?: string | null
          responded_by?: string | null
          source?: string
          status?: Database["public"]["Enums"]["feature_request_status"]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_response?: string | null
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          description?: string
          id?: string
          reason?: string | null
          responded_at?: string | null
          responded_by?: string | null
          source?: string
          status?: Database["public"]["Enums"]["feature_request_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feature_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_files: {
        Row: {
          bucket_id: string | null
          created_at: string
          feedback_id: string | null
          file_size: number | null
          id: string
          mime_type: string | null
          name: string | null
          storage_path: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          bucket_id?: string | null
          created_at?: string
          feedback_id?: string | null
          file_size?: number | null
          id?: string
          mime_type?: string | null
          name?: string | null
          storage_path?: string | null
          url?: string | null
        }
        Update: {
          bucket_id?: string | null
          created_at?: string
          feedback_id?: string | null
          file_size?: number | null
          id?: string
          mime_type?: string | null
          name?: string | null
          storage_path?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_files_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "feedbacks"
            referencedColumns: ["id"]
          },
        ]
      }
      feedbacks: {
        Row: {
          admin_response: string | null
          category: string
          created_at: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          description: string | null
          email: string | null
          id: string
          name: string | null
          responded_at: string | null
          responded_by: string | null
          source: string
          status: Database["public"]["Enums"]["feedback_status"]
          subject: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          category?: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          description?: string | null
          email?: string | null
          id?: string
          name?: string | null
          responded_at?: string | null
          responded_by?: string | null
          source?: string
          status?: Database["public"]["Enums"]["feedback_status"]
          subject: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_response?: string | null
          category?: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          description?: string | null
          email?: string | null
          id?: string
          name?: string | null
          responded_at?: string | null
          responded_by?: string | null
          source?: string
          status?: Database["public"]["Enums"]["feedback_status"]
          subject?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedbacks_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedbacks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      form_answers: {
        Row: {
          created_at: string
          id: string
          question_id: string
          submission_id: string
          updated_at: string
          value: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          question_id: string
          submission_id: string
          updated_at?: string
          value?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          question_id?: string
          submission_id?: string
          updated_at?: string
          value?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "form_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "form_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_answers_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "form_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      form_groups: {
        Row: {
          created_at: string
          form_id: string
          group_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          form_id: string
          group_id: string
        }
        Update: {
          created_at?: string
          form_id?: string
          group_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_groups_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_groups_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      form_pages: {
        Row: {
          created_at: string
          description: string | null
          form_id: string
          id: string
          position: number
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          form_id: string
          id?: string
          position: number
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          form_id?: string
          id?: string
          position?: number
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_pages_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
        ]
      }
      form_question_options: {
        Row: {
          created_at: string
          id: string
          label: string
          position: number
          question_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          position: number
          question_id: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          position?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_question_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "form_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      form_questions: {
        Row: {
          created_at: string
          description: string | null
          id: string
          page_id: string
          placeholder: string | null
          position: number
          question: string
          question_type: Database["public"]["Enums"]["form_question_type"]
          required: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          page_id: string
          placeholder?: string | null
          position: number
          question: string
          question_type: Database["public"]["Enums"]["form_question_type"]
          required?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          page_id?: string
          placeholder?: string | null
          position?: number
          question?: string
          question_type?: Database["public"]["Enums"]["form_question_type"]
          required?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_questions_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "form_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      form_submissions: {
        Row: {
          created_at: string
          form_id: string
          id: string
          status: Database["public"]["Enums"]["form_submission_status"]
          submitted_at: string | null
          submitted_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          form_id: string
          id?: string
          status?: Database["public"]["Enums"]["form_submission_status"]
          submitted_at?: string | null
          submitted_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          form_id?: string
          id?: string
          status?: Database["public"]["Enums"]["form_submission_status"]
          submitted_at?: string | null
          submitted_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_submissions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_submissions_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      forms: {
        Row: {
          allow_multiple_submissions: boolean
          audience_type: Database["public"]["Enums"]["form_audience_type"]
          closes_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          ministry_id: string
          opens_at: string | null
          status: Database["public"]["Enums"]["form_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_multiple_submissions?: boolean
          audience_type: Database["public"]["Enums"]["form_audience_type"]
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          ministry_id: string
          opens_at?: string | null
          status?: Database["public"]["Enums"]["form_status"]
          title: string
          updated_at?: string
        }
        Update: {
          allow_multiple_submissions?: boolean
          audience_type?: Database["public"]["Enums"]["form_audience_type"]
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          ministry_id?: string
          opens_at?: string | null
          status?: Database["public"]["Enums"]["form_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forms_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forms_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      general_announcement_pins: {
        Row: {
          announcement_id: string
          created_at: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          expires_at: string | null
          pinned_by: string | null
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          expires_at?: string | null
          pinned_by?: string | null
          position: number
          updated_at?: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          expires_at?: string | null
          pinned_by?: string | null
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "general_announcement_pins_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: true
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_announcement_pins_pinned_by_fkey"
            columns: ["pinned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_announcement_pins: {
        Row: {
          announcement_id: string
          created_at: string
          expires_at: string | null
          group_id: string
          pinned_by: string | null
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          expires_at?: string | null
          group_id: string
          pinned_by?: string | null
          position: number
          updated_at?: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          expires_at?: string | null
          group_id?: string
          pinned_by?: string | null
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_announcement_pins_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: true
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_announcement_pins_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_announcement_pins_pinned_by_fkey"
            columns: ["pinned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_member_permission_audit_logs: {
        Row: {
          changed_by: string | null
          changed_by_name: string
          created_at: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          group_id: string
          id: string
          member_user_id: string
          new_value: boolean
          old_value: boolean
          permission: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          changed_by_name: string
          created_at?: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          group_id: string
          id?: string
          member_user_id: string
          new_value: boolean
          old_value: boolean
          permission: string
        }
        Update: {
          changed_by?: string | null
          changed_by_name?: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          group_id?: string
          id?: string
          member_user_id?: string
          new_value?: boolean
          old_value?: boolean
          permission?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_member_permission_audit_logs_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_permission_audit_logs_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_member_permission_audit_logs_member_user_id_fkey"
            columns: ["member_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          can_manage_announcements: boolean
          can_manage_forms: boolean
          can_manage_members: boolean
          can_moderate_comments: boolean
          can_post_announcements: boolean
          group_id: string | null
          id: string
          joined_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_manage_announcements?: boolean
          can_manage_forms?: boolean
          can_manage_members?: boolean
          can_moderate_comments?: boolean
          can_post_announcements?: boolean
          group_id?: string | null
          id?: string
          joined_at?: string | null
          user_id: string
        }
        Update: {
          can_manage_announcements?: boolean
          can_manage_forms?: boolean
          can_manage_members?: boolean
          can_moderate_comments?: boolean
          can_post_announcements?: boolean
          group_id?: string | null
          id?: string
          joined_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_by: string | null
          data_scope: Database["public"]["Enums"]["data_scope"]
          description: string | null
          id: string
          image_url: string | null
          ministry_id: string | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          description?: string | null
          id?: string
          image_url?: string | null
          ministry_id?: string | null
          name: string
        }
        Update: {
          created_by?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          description?: string | null
          id?: string
          image_url?: string | null
          ministry_id?: string | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "groups_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      licenses: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_token_used: boolean
          license_code: string
          token_expires_at: string | null
          user_id: string
          verification_token: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_token_used?: boolean
          license_code: string
          token_expires_at?: string | null
          user_id: string
          verification_token?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_token_used?: boolean
          license_code?: string
          token_expires_at?: string | null
          user_id?: string
          verification_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "licenses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      liked_comments: {
        Row: {
          announcement_id: string | null
          comment_id: string | null
          created_at: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          announcement_id?: string | null
          comment_id?: string | null
          created_at?: string
          id?: string
          user_id?: string | null
        }
        Update: {
          announcement_id?: string | null
          comment_id?: string | null
          created_at?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "liked_comments_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liked_comments_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liked_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      mass_service_songs: {
        Row: {
          created_at: string | null
          id: string
          mass_service_id: string
          order_number: number | null
          role: Database["public"]["Enums"]["mass_song_role"]
          song_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          mass_service_id: string
          order_number?: number | null
          role: Database["public"]["Enums"]["mass_song_role"]
          song_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          mass_service_id?: string
          order_number?: number | null
          role?: Database["public"]["Enums"]["mass_song_role"]
          song_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mass_service_songs_mass_service_id_fkey"
            columns: ["mass_service_id"]
            isOneToOne: false
            referencedRelation: "mass_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mass_service_songs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      mass_services: {
        Row: {
          created_at: string | null
          date: string
          id: string
          name: string | null
          time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date: string
          id?: string
          name?: string | null
          time: string
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          name?: string | null
          time?: string
        }
        Relationships: []
      }
      meeting_participants: {
        Row: {
          id: number
          meeting_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          meeting_id?: string | null
          user_id?: string | null
        }
        Update: {
          id?: number
          meeting_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meeting_participants_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      meetings: {
        Row: {
          created_at: string | null
          creator_id: string | null
          details: string | null
          end_time: string | null
          id: string
          location: string | null
          meeting_date: string | null
          meeting_name: string
          start_time: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          creator_id?: string | null
          details?: string | null
          end_time?: string | null
          id?: string
          location?: string | null
          meeting_date?: string | null
          meeting_name: string
          start_time?: string | null
        }
        Update: {
          created_at?: string | null
          creator_id?: string | null
          details?: string | null
          end_time?: string | null
          id?: string
          location?: string | null
          meeting_date?: string | null
          meeting_name?: string
          start_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meetings_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ministries: {
        Row: {
          created_at: string | null
          data_scope: Database["public"]["Enums"]["data_scope"]
          id: string
          image_url: string | null
          ministry_description: string | null
          ministry_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          id?: string
          image_url?: string | null
          ministry_description?: string | null
          ministry_name: string
        }
        Update: {
          created_at?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          id?: string
          image_url?: string | null
          ministry_description?: string | null
          ministry_name?: string
        }
        Relationships: []
      }
      ministry_assignments: {
        Row: {
          assigned_at: string | null
          id: string
          ministry_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          id?: string
          ministry_id?: string | null
          user_id?: string | null
        }
        Update: {
          assigned_at?: string | null
          id?: string
          ministry_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ministry_assignments_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ministry_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ministry_coordinators: {
        Row: {
          assigner_id: string | null
          coordinator_id: string | null
          created_at: string
          id: string
          ministry_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigner_id?: string | null
          coordinator_id?: string | null
          created_at?: string
          id?: string
          ministry_id?: string | null
        }
        Update: {
          assigner_id?: string | null
          coordinator_id?: string | null
          created_at?: string
          id?: string
          ministry_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ministry_coordinators_assigner_id_fkey"
            columns: ["assigner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ministry_coordinators_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ministry_coordinators_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          comments: boolean
          created_at: string
          general_announcements: boolean
          id: string
          ministry_updates: boolean
          submission_updates: boolean
          upcoming_events: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comments?: boolean
          created_at?: string
          general_announcements?: boolean
          id?: string
          ministry_updates?: boolean
          submission_updates?: boolean
          upcoming_events?: boolean
          user_id: string
        }
        Update: {
          comments?: boolean
          created_at?: string
          general_announcements?: boolean
          id?: string
          ministry_updates?: boolean
          submission_updates?: boolean
          upcoming_events?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          creator_id: string | null
          data_scope: Database["public"]["Enums"]["data_scope"]
          entity_id: string | null
          id: string
          title: string | null
          type: Database["public"]["Enums"]["notification_type"] | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          creator_id?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          entity_id?: string | null
          id?: string
          title?: string | null
          type?: Database["public"]["Enums"]["notification_type"] | null
        }
        Update: {
          body?: string | null
          created_at?: string
          creator_id?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          entity_id?: string | null
          id?: string
          title?: string | null
          type?: Database["public"]["Enums"]["notification_type"] | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      parents: {
        Row: {
          created_at: string
          family_id: string | null
          first_name: string | null
          id: string
          last_name: string | null
          mobile_number: string | null
          parishioner_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          mobile_number?: string | null
          parishioner_id?: string | null
        }
        Update: {
          created_at?: string
          family_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          mobile_number?: string | null
          parishioner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parents_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "family_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parents_parishioner_id_fkey"
            columns: ["parishioner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      permission_audit_logs: {
        Row: {
          changed_by: string | null
          changed_by_name: string
          created_at: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          id: string
          new_value: boolean
          old_value: boolean
          permission_key: string
          role: Database["public"]["Enums"]["user_roles"]
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          changed_by_name: string
          created_at?: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          id?: string
          new_value: boolean
          old_value: boolean
          permission_key: string
          role: Database["public"]["Enums"]["user_roles"]
        }
        Update: {
          changed_by?: string | null
          changed_by_name?: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          id?: string
          new_value?: boolean
          old_value?: boolean
          permission_key?: string
          role?: Database["public"]["Enums"]["user_roles"]
        }
        Relationships: [
          {
            foreignKeyName: "permission_audit_logs_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permission_audit_logs_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
        ]
      }
      permissions: {
        Row: {
          created_at: string
          description: string | null
          is_configurable: boolean
          is_user_overridable: boolean | null
          key: string
          module: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          is_configurable?: boolean
          is_user_overridable?: never
          key: string
          module: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          is_configurable?: boolean
          is_user_overridable?: never
          key?: string
          module?: string
          name?: string
        }
        Relationships: []
      }
      poll_answers: {
        Row: {
          answer: Database["public"]["Enums"]["poll_types"] | null
          created_at: string
          id: string
          poll_date_id: string
          poll_id: string
          poll_time_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer?: Database["public"]["Enums"]["poll_types"] | null
          created_at?: string
          id?: string
          poll_date_id: string
          poll_id: string
          poll_time_id?: string | null
          user_id: string
        }
        Update: {
          answer?: Database["public"]["Enums"]["poll_types"] | null
          created_at?: string
          id?: string
          poll_date_id?: string
          poll_id?: string
          poll_time_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_answers_poll_date_id_fkey"
            columns: ["poll_date_id"]
            isOneToOne: false
            referencedRelation: "poll_dates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_answers_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_answers_poll_time_id_fkey"
            columns: ["poll_time_id"]
            isOneToOne: false
            referencedRelation: "poll_times"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_answers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_dates: {
        Row: {
          date: string | null
          id: string
          poll_id: string
        }
        ComputedFields: never
        Insert: {
          date?: string | null
          id?: string
          poll_id: string
        }
        Update: {
          date?: string | null
          id?: string
          poll_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_dates_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_group: {
        Row: {
          group_id: string
          id: string
          poll_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          poll_id: string
        }
        Update: {
          group_id?: string
          id?: string
          poll_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_group_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_group_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_ministries: {
        Row: {
          id: string
          ministry_id: string
          poll_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          ministry_id: string
          poll_id?: string | null
        }
        Update: {
          id?: string
          ministry_id?: string
          poll_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "poll_ministries_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_ministries_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_times: {
        Row: {
          id: string
          poll_date_id: string | null
          time: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          poll_date_id?: string | null
          time: string
        }
        Update: {
          id?: string
          poll_date_id?: string | null
          time?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_times_poll_date_id_fkey"
            columns: ["poll_date_id"]
            isOneToOne: false
            referencedRelation: "poll_dates"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          created_at: string
          creator_id: string
          description: string | null
          expiration_date: string
          id: string
          is_finalised: boolean
          name: string
          visibility: Database["public"]["Enums"]["poll_visibility"] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_id: string
          description?: string | null
          expiration_date: string
          id?: string
          is_finalised?: boolean
          name: string
          visibility?: Database["public"]["Enums"]["poll_visibility"] | null
        }
        Update: {
          created_at?: string
          creator_id?: string
          description?: string | null
          expiration_date?: string
          id?: string
          is_finalised?: boolean
          name?: string
          visibility?: Database["public"]["Enums"]["poll_visibility"] | null
        }
        Relationships: [
          {
            foreignKeyName: "polls_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      previous_attendees: {
        Row: {
          contact_number: string | null
          created_at: string | null
          event_name: string | null
          family_type: string | null
          first_name: string | null
          id: string
          last_name: string | null
          registered_by: string | null
        }
        ComputedFields: never
        Insert: {
          contact_number?: string | null
          created_at?: string | null
          event_name?: string | null
          family_type?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          registered_by?: string | null
        }
        Update: {
          contact_number?: string | null
          created_at?: string | null
          event_name?: string | null
          family_type?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          registered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "previous_attendees_registered_by_fkey"
            columns: ["registered_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          birthday: string | null
          created_at: string | null
          ethnicity: string | null
          first_name: string | null
          full_name: string | null
          gender: string | null
          id: string
          last_name: string | null
          mobile_number: string | null
          profile_picture_url: string | null
          role: Database["public"]["Enums"]["user_roles"]
        }
        ComputedFields: never
        Insert: {
          birthday?: string | null
          created_at?: string | null
          ethnicity?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: string | null
          id: string
          last_name?: string | null
          mobile_number?: string | null
          profile_picture_url?: string | null
          role?: Database["public"]["Enums"]["user_roles"]
        }
        Update: {
          birthday?: string | null
          created_at?: string | null
          ethnicity?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: string | null
          id?: string
          last_name?: string | null
          mobile_number?: string | null
          profile_picture_url?: string | null
          role?: Database["public"]["Enums"]["user_roles"]
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      quick_access_events: {
        Row: {
          created_at: string | null
          event_category: string
          event_name: string
          event_time: string
          event_visibility: string
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_category: string
          event_name: string
          event_time: string
          event_visibility: string
          id?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          event_category?: string
          event_name?: string
          event_time?: string
          event_visibility?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          data_scope: Database["public"]["Enums"]["data_scope"]
          id: string
          is_enabled: boolean
          permission_key: string
          role: Database["public"]["Enums"]["user_roles"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          data_scope: Database["public"]["Enums"]["data_scope"]
          id?: string
          is_enabled?: boolean
          permission_key: string
          role: Database["public"]["Enums"]["user_roles"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          data_scope?: Database["public"]["Enums"]["data_scope"]
          id?: string
          is_enabled?: boolean
          permission_key?: string
          role?: Database["public"]["Enums"]["user_roles"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "role_permissions_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      songs: {
        Row: {
          created_at: string | null
          id: string
          lyrics: string | null
          number: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          lyrics?: string | null
          number: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          lyrics?: string | null
          number?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      sub_group: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          group_id: string | null
          id: string
          image_url: string | null
          name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          group_id?: string | null
          id?: string
          image_url?: string | null
          name?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          group_id?: string | null
          id?: string
          image_url?: string | null
          name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sub_group_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_group_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      subgroup_members: {
        Row: {
          id: string
          joined_at: string
          subgroup_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          subgroup_id?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          joined_at?: string
          subgroup_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subgroup_members_subgroup_id_fkey"
            columns: ["subgroup_id"]
            isOneToOne: false
            referencedRelation: "sub_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subgroup_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_notifications: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          is_read: boolean | null
          notification_id: string
          receiver_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          notification_id: string
          receiver_id?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          notification_id?: string
          receiver_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_notifications_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_notifications_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permission_audit_logs: {
        Row: {
          changed_by: string | null
          changed_by_name: string
          created_at: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          id: string
          new_effective: boolean
          new_role: Database["public"]["Enums"]["user_roles"]
          new_setting: boolean | null
          old_effective: boolean
          old_role: Database["public"]["Enums"]["user_roles"]
          old_setting: boolean | null
          permission_key: string
          reason: string
          target_name: string
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          changed_by_name: string
          created_at?: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          id?: string
          new_effective: boolean
          new_role: Database["public"]["Enums"]["user_roles"]
          new_setting?: boolean | null
          old_effective: boolean
          old_role: Database["public"]["Enums"]["user_roles"]
          old_setting?: boolean | null
          permission_key: string
          reason: string
          target_name: string
          target_user_id?: string | null
        }
        Update: {
          changed_by?: string | null
          changed_by_name?: string
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          id?: string
          new_effective?: boolean
          new_role?: Database["public"]["Enums"]["user_roles"]
          new_setting?: boolean | null
          old_effective?: boolean
          old_role?: Database["public"]["Enums"]["user_roles"]
          old_setting?: boolean | null
          permission_key?: string
          reason?: string
          target_name?: string
          target_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_permission_audit_logs_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_permission_audit_logs_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "user_permission_audit_logs_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permission_overrides: {
        Row: {
          created_at: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          is_allowed: boolean
          permission_key: string
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_scope: Database["public"]["Enums"]["data_scope"]
          is_allowed: boolean
          permission_key: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          data_scope?: Database["public"]["Enums"]["data_scope"]
          is_allowed?: boolean
          permission_key?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permission_overrides_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "user_permission_overrides_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_permission_overrides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_polls: {
        Row: {
          id: string
          poll_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          poll_id: string
          user_id: string
        }
        Update: {
          id?: string
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_polls_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_polls_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          consent_status: Database["public"]["Enums"]["consent_status"]
          consent_updated_at: string | null
          created_at: string | null
          data_scope: Database["public"]["Enums"]["data_scope"]
          email: string
          first_name: string | null
          full_name: string | null
          id: string
          last_name: string | null
          mobile_number: string | null
          profile_picture_url: string | null
          role: Database["public"]["Enums"]["user_roles"]
        }
        ComputedFields: never
        Insert: {
          consent_status?: Database["public"]["Enums"]["consent_status"]
          consent_updated_at?: string | null
          created_at?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          email: string
          first_name?: string | null
          full_name?: never
          id: string
          last_name?: string | null
          mobile_number?: string | null
          profile_picture_url?: string | null
          role?: Database["public"]["Enums"]["user_roles"]
        }
        Update: {
          consent_status?: Database["public"]["Enums"]["consent_status"]
          consent_updated_at?: string | null
          created_at?: string | null
          data_scope?: Database["public"]["Enums"]["data_scope"]
          email?: string
          first_name?: string | null
          full_name?: never
          id?: string
          last_name?: string | null
          mobile_number?: string | null
          profile_picture_url?: string | null
          role?: Database["public"]["Enums"]["user_roles"]
        }
        Relationships: []
      }
      website_content_updates: {
        Row: {
          created_at: string
          description: string | null
          event: string
          fingerprint: string
          id: string
          notification_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event: string
          fingerprint: string
          id?: string
          notification_id?: string | null
          title: string
          updated_at: string
        }
        Update: {
          created_at?: string
          description?: string | null
          event?: string
          fingerprint?: string
          id?: string
          notification_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "website_content_updates_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_edit_event: { Args: { p_event_id: string }; Returns: boolean }
      can_manage_event: { Args: { p_event_id: string }; Returns: boolean }
      can_manage_event_attendance: {
        Args: { p_event_id: string }
        Returns: boolean
      }
      cancel_event: { Args: { p_event_id: string }; Returns: string }
      cancel_family_invitation: {
        Args: { p_invitation_id: string }
        Returns: undefined
      }
      check_in_family_members: {
        Args: {
          p_child_ids: string[]
          p_event_id: string
          p_parent_ids: string[]
        }
        Returns: {
          already_checked_in_count: number
          checked_in_count: number
        }[]
      }
      check_in_with_event_qr: {
        Args: { p_token: string }
        Returns: {
          checked_in_at: string
          checked_in_event_id: string
          event_date: string
          event_name: string
          event_time: string
          result: string
        }[]
      }
      create_event_series: {
        Args: {
          p_category?: string
          p_description?: string
          p_image_url: string
          p_ministry_id?: string
          p_name: string
          p_recurrence: Json
          p_requires_attendance: boolean
          p_start_date: string
          p_time?: string
          p_visibility: Database["public"]["Enums"]["visibility"]
        }
        Returns: string
      }
      export_attendance: {
        Args: { p_event_id: string }
        Returns: {
          attendee_type: string
          full_name: string
          mobile_number: string
          registered_by: string
          time_in: string
          time_out: string
        }[]
      }
      get_admin_submission_counts: {
        Args: { p_kind?: string }
        Returns: {
          n: number
          status: string
        }[]
      }
      get_admin_submission_submitter: {
        Args: { p_id: string; p_kind: string }
        Returns: {
          email: string
          first_name: string
          id: string
          last_name: string
          profile_picture_url: string
        }[]
      }
      get_admin_submissions: {
        Args: {
          p_kind?: string
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_sort?: string
          p_statuses?: string[]
        }
        Returns: {
          category: string
          created_at: string
          has_attachments: boolean
          has_response: boolean
          id: string
          kind: string
          status: string
          submitter_avatar: string
          submitter_email: string
          submitter_name: string
          title: string
          user_id: string
        }[]
      }
      get_available_children: {
        Args: { p_event_id: string; p_family_id: string }
        Returns: {
          created_at: string
          family_id: string | null
          first_name: string | null
          id: string
          last_name: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "children"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_available_parents: {
        Args: { p_event_id: string; p_family_id: string }
        Returns: {
          created_at: string
          family_id: string
          first_name: string
          id: string
          is_me: boolean
          last_name: string
          mobile_number: string
          parishioner_id: string
        }[]
      }
      get_dashboard_summary: { Args: Record<PropertyKey, never>; Returns: Json }
      get_duplicate_name_groups: {
        Args: { p_page?: number; p_page_size?: number; p_search?: string }
        Returns: Json
      }
      get_duplicate_name_records: {
        Args: { p_first_name: string; p_last_name: string }
        Returns: Json
      }
      get_event_attendance: {
        Args: { p_event_id: string; p_search?: string }
        Returns: Json
      }
      get_event_for_check_in: {
        Args: { p_event_id: string }
        Returns: {
          cancelled_at: string | null
          cancelled_by: string | null
          category: string | null
          created_at: string | null
          created_by: string | null
          data_scope: Database["public"]["Enums"]["data_scope"]
          date: string
          description: string | null
          id: string
          image_url: string | null
          ministry_id: string | null
          name: string
          original_occurrence_date: string | null
          overridden_fields: string[]
          requires_attendance: boolean | null
          series_id: string | null
          time: string | null
          updated_at: string | null
          visibility: Database["public"]["Enums"]["visibility"] | null
        }[]
        SetofOptions: {
          from: "*"
          to: "events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_event_qr_status: {
        Args: { p_event_id: string }
        Returns: {
          dynamic_created_at: string
          dynamic_expires_at: string
          dynamic_session_id: string
          is_event_day: boolean
          is_past: boolean
          qr_role: string
          server_now: string
          static_created_at: string
          static_session_id: string
        }[]
      }
      get_family_invitations: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          direction: string
          email: string
          expires_at: string
          id: string
          my_adults: number
          my_others: number
          other_name: string
          their_adults: number
          their_others: number
        }[]
      }
      get_family_members: {
        Args: {
          p_filter?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
        }
        Returns: Json
      }
      get_ministry_attendance_report: {
        Args: { p_ministry_id: string; p_year: number }
        Returns: Json
      }
      get_my_group_permissions: {
        Args: { p_ministry_id: string }
        Returns: {
          group_id: string
          manage_announcements: boolean
          manage_forms: boolean
          manage_members: boolean
          moderate_comments: boolean
          post_announcements: boolean
        }[]
      }
      get_my_permissions: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      get_my_submissions: {
        Args: { p_kind?: string; p_limit?: number; p_offset?: number }
        Returns: {
          category: string
          created_at: string
          has_attachments: boolean
          has_response: boolean
          id: string
          kind: string
          status: string
          title: string
        }[]
      }
      get_permission_audit_logs: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          changed_by: string
          changed_by_name: string
          created_at: string
          id: string
          module: string
          new_value: boolean
          old_value: boolean
          permission_key: string
          permission_name: string
          role: Database["public"]["Enums"]["user_roles"]
        }[]
      }
      get_previous_event_attendees: {
        Args: { p_event_id: string; p_search?: string }
        Returns: {
          already_added: boolean
          attendee_id: string
          attendee_type: string
          family_id: string
          first_name: string
          full_name: string
          last_name: string
          mobile_number: string
          source_attendance_id: string
          source_event_date: string
          source_event_id: string
        }[]
      }
      get_record_list: {
        Args: { p_event_id: string; p_search?: string }
        Returns: Json
      }
      get_record_list_by_family: {
        Args: { p_event_id: string; p_search?: string }
        Returns: Json
      }
      get_registered_family_members: {
        Args: { p_event_id: string; p_family_id: string }
        Returns: {
          attendee_type: string
          created_at: string
          family_id: string
          first_name: string
          id: string
          is_me: boolean
          last_name: string
          mobile_number: string
          parishioner_id: string
        }[]
      }
      get_role_permissions: {
        Args: { p_role: Database["public"]["Enums"]["user_roles"] }
        Returns: {
          description: string
          is_configurable: boolean
          is_enabled: boolean
          module: string
          name: string
          permission_key: string
        }[]
      }
      get_user_directory: {
        Args: {
          p_page?: number
          p_role: Database["public"]["Enums"]["user_roles"]
          p_search?: string
        }
        Returns: Json
      }
      get_user_permission_audit_logs: {
        Args: { p_limit?: number; p_offset?: number; p_user_id?: string }
        Returns: {
          changed_by: string
          changed_by_name: string
          created_at: string
          id: string
          module: string
          new_effective: boolean
          new_role: Database["public"]["Enums"]["user_roles"]
          new_setting: boolean
          old_effective: boolean
          old_role: Database["public"]["Enums"]["user_roles"]
          old_setting: boolean
          permission_key: string
          permission_name: string
          reason: string
          target_name: string
          target_user_id: string
        }[]
      }
      get_user_permissions: {
        Args: { p_user_id: string }
        Returns: {
          description: string
          is_enabled: boolean
          is_user_overridable: boolean
          module: string
          name: string
          override_value: boolean
          permission_key: string
          role_value: boolean
        }[]
      }
      get_volunteer_candidates: {
        Args: { p_ministry_id?: string }
        Returns: {
          first_name: string
          id: string
          last_name: string
          mobile_number: string
          profile_picture_url: string
          role: Database["public"]["Enums"]["user_roles"]
        }[]
      }
      has_any_role: {
        Args: { required_roles: Database["public"]["Enums"]["user_roles"][] }
        Returns: boolean
      }
      initialize_user: { Args: Record<PropertyKey, never>; Returns: undefined }
      invite_family_member: { Args: { p_email: string }; Returns: undefined }
      is_ministry_coordinator: {
        Args: { p_ministry_id: string }
        Returns: boolean
      }
      is_owner: { Args: { user_id: string }; Returns: boolean }
      issue_event_qr_token: {
        Args: { p_session_id: string }
        Returns: {
          issued_at: string
          server_now: string
          token: string
          token_expires_at: string
          token_type: string
        }[]
      }
      pin_general_announcement: {
        Args: {
          p_announcement_id: string
          p_expires_at?: string
          p_position: number
        }
        Returns: undefined
      }
      pin_group_announcement: {
        Args: {
          p_announcement_id: string
          p_expires_at?: string
          p_group_id: string
          p_position: number
        }
        Returns: undefined
      }
      preview_event_series_update: {
        Args: {
          p_changes?: Json
          p_overwrite_customized?: boolean
          p_recurrence?: Json
          p_series_id: string
        }
        Returns: {
          action: string
          changed_fields: string[]
          customized_fields: string[]
          event_date: string
          event_id: string
          event_time: string
          has_attendance: boolean
          has_registrations: boolean
          has_volunteers: boolean
          new_date: string
          new_time: string
          reason: string
        }[]
      }
      process_expired_polls: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      publish_website_update: {
        Args: {
          p_description: string
          p_event: string
          p_fingerprint: string
          p_title: string
          p_updated_at: string
        }
        Returns: Json
      }
      remove_family_parent: {
        Args: { p_parent_id: string }
        Returns: undefined
      }
      respond_to_family_invitation: {
        Args: { p_accept: boolean; p_invitation_id: string }
        Returns: undefined
      }
      save_form: {
        Args: {
          p_description: string
          p_form_id?: string
          p_ministry_id: string
          p_pages: Json
          p_title: string
        }
        Returns: string
      }
      search_permission_users: {
        Args: {
          p_page?: number
          p_role?: Database["public"]["Enums"]["user_roles"]
          p_search?: string
        }
        Returns: Json
      }
      set_form_audience: {
        Args: {
          p_audience_type: Database["public"]["Enums"]["form_audience_type"]
          p_form_id: string
          p_group_ids?: string[]
        }
        Returns: undefined
      }
      set_group_member_permissions: {
        Args: {
          p_manage_announcements: boolean
          p_manage_forms: boolean
          p_manage_members: boolean
          p_member_id: string
          p_moderate_comments: boolean
          p_post_announcements: boolean
        }
        Returns: undefined
      }
      set_user_permissions: {
        Args: { p_changes: Json; p_user_id: string }
        Returns: number
      }
      start_event_qr_session: {
        Args: { p_event_id: string; p_qr_type: string }
        Returns: {
          session_created_at: string
          session_expires_at: string
          session_id: string
          session_type: string
        }[]
      }
      submit_form_response: {
        Args: { p_answers: Json; p_form_id: string }
        Returns: string
      }
      unpin_general_announcement: {
        Args: { p_announcement_id: string }
        Returns: undefined
      }
      unpin_group_announcement: {
        Args: { p_announcement_id: string; p_group_id: string }
        Returns: undefined
      }
      update_email_confirmed_in_users: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_event_series: {
        Args: {
          p_changes?: Json
          p_overwrite_customized?: boolean
          p_recurrence?: Json
          p_series_id: string
        }
        Returns: {
          created: number
          moved: number
          removed: number
          skipped: number
          updated: number
        }[]
      }
      update_general_announcement_pin: {
        Args: {
          p_announcement_id: string
          p_expires_at?: string
          p_position: number
        }
        Returns: undefined
      }
      update_group_announcement_pin: {
        Args: {
          p_announcement_id: string
          p_expires_at?: string
          p_group_id: string
          p_position: number
        }
        Returns: undefined
      }
      update_role_permissions: {
        Args: {
          p_changes: Json
          p_role: Database["public"]["Enums"]["user_roles"]
        }
        Returns: number
      }
      update_user_role: {
        Args: {
          p_new_role: Database["public"]["Enums"]["user_roles"]
          p_user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      avatar_type: "built_in" | "custom"
      consent_status: "pending" | "accepted" | "declined"
      consultation_preferences: "1st" | "2nd" | "3rd"
      data_scope: "production" | "apple_review" | "google_review"
      event_frequency: "daily" | "weekly" | "monthly" | "yearly"
      feature_request_status:
        | "pending"
        | "under_review"
        | "planned"
        | "in_progress"
        | "implemented"
        | "declined"
      feedback_status: "pending" | "resolved" | "under_review" | "closed"
      form_audience_type: "all_groups" | "selected_groups"
      form_question_type:
        | "short_text"
        | "long_text"
        | "single_choice"
        | "multiple_choice"
        | "number"
        | "email"
        | "phone"
        | "date"
      form_status: "draft" | "open" | "closed"
      form_submission_status: "in_progress" | "submitted"
      mass_song_role: "opening" | "offertory" | "communion" | "exit"
      notification_type:
        | "announcement_created"
        | "event_created"
        | "comment"
        | "event_assigned"
        | "event_volunteer_replaced"
        | "event_volunteer_removed"
        | "ministry_assigned"
        | "ministry_coordinator_removed"
        | "poll_expired"
        | "reply"
        | "group_announcement"
        | "group_created"
        | "family_invitation"
        | "feedback_submitted"
        | "feedback_updated"
        | "feature_request_submitted"
        | "feature_request_updated"
        | "event_upcoming"
        | "website_update"
        | "group_permissions_updated"
        | "permissions_updated"
      poll_types: "available" | "ifneeded" | "unavailable"
      poll_visibility: "public" | "private" | "ministry" | "group" | "specific"
      user_roles: "admin" | "coordinator" | "volunteer" | "parishioner"
      visibility: "public" | "private"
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
      avatar_type: ["built_in", "custom"],
      consent_status: ["pending", "accepted", "declined"],
      consultation_preferences: ["1st", "2nd", "3rd"],
      data_scope: ["production", "apple_review", "google_review"],
      event_frequency: ["daily", "weekly", "monthly", "yearly"],
      feature_request_status: [
        "pending",
        "under_review",
        "planned",
        "in_progress",
        "implemented",
        "declined",
      ],
      feedback_status: ["pending", "resolved", "under_review", "closed"],
      form_audience_type: ["all_groups", "selected_groups"],
      form_question_type: [
        "short_text",
        "long_text",
        "single_choice",
        "multiple_choice",
        "number",
        "email",
        "phone",
        "date",
      ],
      form_status: ["draft", "open", "closed"],
      form_submission_status: ["in_progress", "submitted"],
      mass_song_role: ["opening", "offertory", "communion", "exit"],
      notification_type: [
        "announcement_created",
        "event_created",
        "comment",
        "event_assigned",
        "event_volunteer_replaced",
        "event_volunteer_removed",
        "ministry_assigned",
        "ministry_coordinator_removed",
        "poll_expired",
        "reply",
        "group_announcement",
        "group_created",
        "family_invitation",
        "feedback_submitted",
        "feedback_updated",
        "feature_request_submitted",
        "feature_request_updated",
        "event_upcoming",
        "website_update",
        "group_permissions_updated",
        "permissions_updated",
      ],
      poll_types: ["available", "ifneeded", "unavailable"],
      poll_visibility: ["public", "private", "ministry", "group", "specific"],
      user_roles: ["admin", "coordinator", "volunteer", "parishioner"],
      visibility: ["public", "private"],
    },
  },
} as const
