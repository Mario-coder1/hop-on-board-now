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
      blocked_users: {
        Row: {
          blocked_user_id: string
          blocker_id: string
          created_at: string
          id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          blocked_user_id: string
          blocker_id: string
          created_at?: string
          id?: string
          reason?: string | null
        }
        Update: {
          blocked_user_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blocked_users_blocked_user_id_fkey"
            columns: ["blocked_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_users_blocked_user_id_fkey"
            columns: ["blocked_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_users_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_users_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_credits: {
        Row: {
          created_at: string
          free_credits: number
          invited_count: number
          profile_id: string
          referral_code: string
          referral_rewarded_at: string | null
          referred_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          free_credits?: number
          invited_count?: number
          profile_id: string
          referral_code?: string
          referral_rewarded_at?: string | null
          referred_by?: string | null
        }
        Update: {
          created_at?: string
          free_credits?: number
          invited_count?: number
          profile_id?: string
          referral_code?: string
          referral_rewarded_at?: string | null
          referred_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_credits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_credits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_credits_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_credits_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          active: boolean
          address: string | null
          billing_email: string
          created_at: string
          email_domain: string
          ico: string | null
          id: string
          invite_token: string
          monthly_amount_limit: number
          monthly_ride_limit: number
          name: string
          note: string | null
          per_ride_limit: number
          updated_at: string
          workdays_only: boolean
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string | null
          billing_email: string
          created_at?: string
          email_domain: string
          ico?: string | null
          id?: string
          invite_token?: string
          monthly_amount_limit?: number
          monthly_ride_limit?: number
          name: string
          note?: string | null
          per_ride_limit?: number
          updated_at?: string
          workdays_only?: boolean
        }
        Update: {
          active?: boolean
          address?: string | null
          billing_email?: string
          created_at?: string
          email_domain?: string
          ico?: string | null
          id?: string
          invite_token?: string
          monthly_amount_limit?: number
          monthly_ride_limit?: number
          name?: string
          note?: string | null
          per_ride_limit?: number
          updated_at?: string
          workdays_only?: boolean
        }
        Relationships: []
      }
      company_members: {
        Row: {
          active: boolean
          company_id: string
          id: string
          invited_at: string
          joined_at: string | null
          profile_id: string | null
          role: string
          work_email: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          company_id: string
          id?: string
          invited_at?: string
          joined_at?: string | null
          profile_id?: string | null
          role?: string
          work_email: string
        }
        Update: {
          active?: boolean
          company_id?: string
          id?: string
          invited_at?: string
          joined_at?: string | null
          profile_id?: string | null
          role?: string
          work_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_modes: {
        Row: {
          company_id: string | null
          profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          profile_id: string
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_modes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_modes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_modes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_ride_charges: {
        Row: {
          booking_fee: number
          cash_to_driver: number
          company_id: string
          created_at: string
          destination_address: string | null
          id: string
          origin_address: string | null
          period: string
          profile_id: string
          ride_id: string
          ride_request_id: string
          segment_km: number | null
          status: string
          work_email: string
        }
        ComputedFields: never
        Insert: {
          booking_fee?: number
          cash_to_driver?: number
          company_id: string
          created_at?: string
          destination_address?: string | null
          id?: string
          origin_address?: string | null
          period?: string
          profile_id: string
          ride_id: string
          ride_request_id: string
          segment_km?: number | null
          status?: string
          work_email: string
        }
        Update: {
          booking_fee?: number
          cash_to_driver?: number
          company_id?: string
          created_at?: string
          destination_address?: string | null
          id?: string
          origin_address?: string | null
          period?: string
          profile_id?: string
          ride_id?: string
          ride_request_id?: string
          segment_km?: number | null
          status?: string
          work_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_ride_charges_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_ride_charges_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_ride_charges_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_ride_charges_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_ride_charges_ride_request_id_fkey"
            columns: ["ride_request_id"]
            isOneToOne: true
            referencedRelation: "ride_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_location_history: {
        Row: {
          heading: number | null
          id: string
          lat: number
          lng: number
          profile_id: string
          recorded_at: string
          ride_id: string | null
          speed: number | null
        }
        ComputedFields: never
        Insert: {
          heading?: number | null
          id?: string
          lat: number
          lng: number
          profile_id: string
          recorded_at?: string
          ride_id?: string | null
          speed?: number | null
        }
        Update: {
          heading?: number | null
          id?: string
          lat?: number
          lng?: number
          profile_id?: string
          recorded_at?: string
          ride_id?: string | null
          speed?: number | null
        }
        Relationships: []
      }
      driver_verifications: {
        Row: {
          profile_id: string
          session_id: string | null
          status: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          profile_id: string
          session_id?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          profile_id?: string
          session_id?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_verifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_verifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          created_at: string
          id: string
          message: string
          profile_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          profile_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          profile_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gas_stations: {
        Row: {
          active: boolean
          address: string
          created_at: string
          discount_note: string | null
          id: string
          lat: number
          lng: number
          logo_url: string | null
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address: string
          created_at?: string
          discount_note?: string | null
          id?: string
          lat: number
          lng: number
          logo_url?: string | null
          name: string
        }
        Update: {
          active?: boolean
          address?: string
          created_at?: string
          discount_note?: string | null
          id?: string
          lat?: number
          lng?: number
          logo_url?: string | null
          name?: string
        }
        Relationships: []
      }
      notification_reads: {
        Row: {
          id: string
          notification_id: string
          profile_id: string
          read_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          notification_id: string
          profile_id: string
          read_at?: string
        }
        Update: {
          id?: string
          notification_id?: string
          profile_id?: string
          read_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_reads_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_reads_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_reads_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_global: boolean
          is_read: boolean
          message: string
          profile_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_global?: boolean
          is_read?: boolean
          message: string
          profile_id?: string | null
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          is_global?: boolean
          is_read?: boolean
          message?: string
          profile_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          created_at: string
          id: string
          path: string
          profile_id: string | null
          referrer: string | null
          session_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          path: string
          profile_id?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          path?: string
          profile_id?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      page_views_daily: {
        Row: {
          day: string
          path: string
          views: number
          visitors: number
        }
        ComputedFields: never
        Insert: {
          day: string
          path: string
          views?: number
          visitors?: number
        }
        Update: {
          day?: string
          path?: string
          views?: number
          visitors?: number
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          amount: number | null
          created_at: string
          environment: string | null
          error_message: string | null
          event_type: string
          id: string
          last_retry_at: string | null
          payload: Json | null
          profile_id: string | null
          resolved_at: string | null
          retry_count: number
          ride_id: string | null
          source: string
          status: string
          stripe_event_id: string | null
          stripe_session_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          environment?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          last_retry_at?: string | null
          payload?: Json | null
          profile_id?: string | null
          resolved_at?: string | null
          retry_count?: number
          ride_id?: string | null
          source: string
          status?: string
          stripe_event_id?: string | null
          stripe_session_id?: string | null
        }
        Update: {
          amount?: number | null
          created_at?: string
          environment?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          last_retry_at?: string | null
          payload?: Json | null
          profile_id?: string | null
          resolved_at?: string | null
          retry_count?: number
          ride_id?: string | null
          source?: string
          status?: string
          stripe_event_id?: string | null
          stripe_session_id?: string | null
        }
        Relationships: []
      }
      payout_requests: {
        Row: {
          admin_note: string | null
          amount: number
          bank_iban: string | null
          created_at: string
          driver_id: string
          id: string
          note: string | null
          processed_at: string | null
          processed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          bank_iban?: string | null
          created_at?: string
          driver_id: string
          id?: string
          note?: string | null
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          bank_iban?: string | null
          created_at?: string
          driver_id?: string
          id?: string
          note?: string | null
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          description: string | null
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value: number
        }
        Update: {
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "platform_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          badge: string | null
          ban_reason: string | null
          banned: boolean | null
          banned_at: string | null
          bio: string | null
          car_color: string | null
          car_model: string | null
          cold_start_activated_at: string | null
          cold_start_bonus_paid_at: string | null
          cold_start_eligible: boolean
          cold_start_qualified_at: string | null
          commission_exempt_until: string | null
          created_at: string
          full_name: string
          id: string
          license_plate: string | null
          phone: string | null
          privacy_accepted_at: string | null
          privacy_version: string | null
          rating: number | null
          selected_role: Database["public"]["Enums"]["user_role"] | null
          spoken_languages: string[]
          terms_accepted_at: string | null
          terms_version: string | null
          total_rides: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          badge?: string | null
          ban_reason?: string | null
          banned?: boolean | null
          banned_at?: string | null
          bio?: string | null
          car_color?: string | null
          car_model?: string | null
          cold_start_activated_at?: string | null
          cold_start_bonus_paid_at?: string | null
          cold_start_eligible?: boolean
          cold_start_qualified_at?: string | null
          commission_exempt_until?: string | null
          created_at?: string
          full_name: string
          id?: string
          license_plate?: string | null
          phone?: string | null
          privacy_accepted_at?: string | null
          privacy_version?: string | null
          rating?: number | null
          selected_role?: Database["public"]["Enums"]["user_role"] | null
          spoken_languages?: string[]
          terms_accepted_at?: string | null
          terms_version?: string | null
          total_rides?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          badge?: string | null
          ban_reason?: string | null
          banned?: boolean | null
          banned_at?: string | null
          bio?: string | null
          car_color?: string | null
          car_model?: string | null
          cold_start_activated_at?: string | null
          cold_start_bonus_paid_at?: string | null
          cold_start_eligible?: boolean
          cold_start_qualified_at?: string | null
          commission_exempt_until?: string | null
          created_at?: string
          full_name?: string
          id?: string
          license_plate?: string | null
          phone?: string | null
          privacy_accepted_at?: string | null
          privacy_version?: string | null
          rating?: number | null
          selected_role?: Database["public"]["Enums"]["user_role"] | null
          spoken_languages?: string[]
          terms_accepted_at?: string | null
          terms_version?: string | null
          total_rides?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      public_chat_messages: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          message: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          message: string
          profile_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          message?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "public_chat_messages_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "public_chat_messages_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          profile_id: string
          updated_at?: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          rated_user_id: string
          rater_id: string
          rating: number
          ride_request_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          rated_user_id: string
          rater_id: string
          rating: number
          ride_request_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          rated_user_id?: string
          rater_id?: string
          rating?: number
          ride_request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ratings_rated_user_id_fkey"
            columns: ["rated_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_rated_user_id_fkey"
            columns: ["rated_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_rater_id_fkey"
            columns: ["rater_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_rater_id_fkey"
            columns: ["rater_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_ride_request_id_fkey"
            columns: ["ride_request_id"]
            isOneToOne: true
            referencedRelation: "ride_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          description: string | null
          id: string
          reason: string
          reported_user_id: string
          reporter_id: string
          ride_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          reason: string
          reported_user_id: string
          reporter_id: string
          ride_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          reason?: string
          reported_user_id?: string
          reporter_id?: string
          ride_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_departure_reminders: {
        Row: {
          departure_time: string
          notification_id: string
          profile_id: string
          ride_id: string
        }
        ComputedFields: never
        Insert: {
          departure_time: string
          notification_id: string
          profile_id: string
          ride_id: string
        }
        Update: {
          departure_time?: string
          notification_id?: string
          profile_id?: string
          ride_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ride_departure_reminders_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_departure_reminders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_departure_reminders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_departure_reminders_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_gas_stops: {
        Row: {
          created_at: string
          gas_station_id: string
          id: string
          ride_id: string
          stopped_at: string
          stopped_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gas_station_id: string
          id?: string
          ride_id: string
          stopped_at?: string
          stopped_by: string
        }
        Update: {
          created_at?: string
          gas_station_id?: string
          id?: string
          ride_id?: string
          stopped_at?: string
          stopped_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "ride_gas_stops_gas_station_id_fkey"
            columns: ["gas_station_id"]
            isOneToOne: false
            referencedRelation: "gas_stations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_gas_stops_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_requests: {
        Row: {
          amount_paid: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          commission_amount: number | null
          company_id: string | null
          created_at: string
          currency: string | null
          driver_confirmed_at: string | null
          driver_near_notified_at: string | null
          driver_payout_amount: number | null
          dropoff_address: string | null
          dropoff_lat: number | null
          dropoff_lng: number | null
          free_credit_used: boolean
          id: string
          message: string | null
          paid_at: string | null
          passenger_confirmed_at: string | null
          passenger_id: string
          payment_captured_at: string | null
          payment_status: string
          payout_released_at: string | null
          pickup_address: string
          pickup_lat: number
          pickup_lng: number
          pin_code: string | null
          pin_failed_attempts: number
          pin_used: boolean
          pin_verified_at: string | null
          price_per_seat_snapshot: number | null
          refunded_at: string | null
          ride_id: string
          seats_count: number
          segment_end_m: number | null
          segment_start_m: number | null
          status: Database["public"]["Enums"]["request_status"] | null
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_session_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          commission_amount?: number | null
          company_id?: string | null
          created_at?: string
          currency?: string | null
          driver_confirmed_at?: string | null
          driver_near_notified_at?: string | null
          driver_payout_amount?: number | null
          dropoff_address?: string | null
          dropoff_lat?: number | null
          dropoff_lng?: number | null
          free_credit_used?: boolean
          id?: string
          message?: string | null
          paid_at?: string | null
          passenger_confirmed_at?: string | null
          passenger_id: string
          payment_captured_at?: string | null
          payment_status?: string
          payout_released_at?: string | null
          pickup_address: string
          pickup_lat: number
          pickup_lng: number
          pin_code?: string | null
          pin_failed_attempts?: number
          pin_used?: boolean
          pin_verified_at?: string | null
          price_per_seat_snapshot?: number | null
          refunded_at?: string | null
          ride_id: string
          seats_count?: number
          segment_end_m?: number | null
          segment_start_m?: number | null
          status?: Database["public"]["Enums"]["request_status"] | null
          stripe_payment_intent_id?: string | null
          stripe_refund_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_paid?: number | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          commission_amount?: number | null
          company_id?: string | null
          created_at?: string
          currency?: string | null
          driver_confirmed_at?: string | null
          driver_near_notified_at?: string | null
          driver_payout_amount?: number | null
          dropoff_address?: string | null
          dropoff_lat?: number | null
          dropoff_lng?: number | null
          free_credit_used?: boolean
          id?: string
          message?: string | null
          paid_at?: string | null
          passenger_confirmed_at?: string | null
          passenger_id?: string
          payment_captured_at?: string | null
          payment_status?: string
          payout_released_at?: string | null
          pickup_address?: string
          pickup_lat?: number
          pickup_lng?: number
          pin_code?: string | null
          pin_failed_attempts?: number
          pin_used?: boolean
          pin_verified_at?: string | null
          price_per_seat_snapshot?: number | null
          refunded_at?: string | null
          ride_id?: string
          seats_count?: number
          segment_end_m?: number | null
          segment_start_m?: number | null
          status?: Database["public"]["Enums"]["request_status"] | null
          stripe_payment_intent_id?: string | null
          stripe_refund_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ride_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_requests_passenger_id_fkey"
            columns: ["passenger_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_requests_passenger_id_fkey"
            columns: ["passenger_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_requests_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_search_events: {
        Row: {
          created_at: string
          id: string
          result_count: number
          session_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          result_count: number
          session_id: string
          source: string
        }
        Update: {
          created_at?: string
          id?: string
          result_count?: number
          session_id?: string
          source?: string
        }
        Relationships: []
      }
      ride_stops: {
        Row: {
          address: string
          created_at: string
          id: string
          lat: number
          lng: number
          ride_id: string
          stop_order: number
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          id?: string
          lat: number
          lng: number
          ride_id: string
          stop_order: number
        }
        Update: {
          address?: string
          created_at?: string
          id?: string
          lat?: number
          lng?: number
          ride_id?: string
          stop_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "ride_stops_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_templates: {
        Row: {
          ac_allowed: boolean | null
          active: boolean
          available_seats: number
          created_at: string
          departure_time: string
          destination_address: string
          destination_lat: number
          destination_lng: number
          driver_id: string
          food_allowed: boolean | null
          id: string
          last_generated_date: string | null
          luggage_allowed: boolean | null
          max_detour_km: number
          music_allowed: boolean | null
          origin_address: string
          origin_lat: number
          origin_lng: number
          pets_allowed: boolean | null
          price_per_seat: number
          smoking_allowed: boolean | null
          updated_at: string
          weekdays: number[]
        }
        ComputedFields: never
        Insert: {
          ac_allowed?: boolean | null
          active?: boolean
          available_seats?: number
          created_at?: string
          departure_time: string
          destination_address: string
          destination_lat: number
          destination_lng: number
          driver_id: string
          food_allowed?: boolean | null
          id?: string
          last_generated_date?: string | null
          luggage_allowed?: boolean | null
          max_detour_km?: number
          music_allowed?: boolean | null
          origin_address: string
          origin_lat: number
          origin_lng: number
          pets_allowed?: boolean | null
          price_per_seat: number
          smoking_allowed?: boolean | null
          updated_at?: string
          weekdays: number[]
        }
        Update: {
          ac_allowed?: boolean | null
          active?: boolean
          available_seats?: number
          created_at?: string
          departure_time?: string
          destination_address?: string
          destination_lat?: number
          destination_lng?: number
          driver_id?: string
          food_allowed?: boolean | null
          id?: string
          last_generated_date?: string | null
          luggage_allowed?: boolean | null
          max_detour_km?: number
          music_allowed?: boolean | null
          origin_address?: string
          origin_lat?: number
          origin_lng?: number
          pets_allowed?: boolean | null
          price_per_seat?: number
          smoking_allowed?: boolean | null
          updated_at?: string
          weekdays?: number[]
        }
        Relationships: []
      }
      ride_wishes: {
        Row: {
          active: boolean
          created_at: string
          destination_text: string
          id: string
          note: string | null
          origin_text: string
          passenger_id: string
          seats: number
          travel_date: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          destination_text: string
          id?: string
          note?: string | null
          origin_text: string
          passenger_id: string
          seats?: number
          travel_date: string
        }
        Update: {
          active?: boolean
          created_at?: string
          destination_text?: string
          id?: string
          note?: string | null
          origin_text?: string
          passenger_id?: string
          seats?: number
          travel_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "ride_wishes_passenger_id_fkey"
            columns: ["passenger_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_wishes_passenger_id_fkey"
            columns: ["passenger_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rides: {
        Row: {
          ac_allowed: boolean | null
          available_seats: number
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          category: string
          confirm_asked_at: string | null
          confirm_reminded_at: string | null
          created_at: string
          departure_time: string
          destination_address: string
          destination_lat: number
          destination_lng: number
          driver_confirmed_at: string | null
          driver_id: string
          food_allowed: boolean | null
          full_route_seats: number | null
          gas_station_id: string | null
          id: string
          live_route_polyline: string | null
          luggage_allowed: boolean | null
          luggage_capacity: number | null
          max_detour_km: number
          music_allowed: boolean | null
          origin_address: string
          origin_lat: number
          origin_lng: number
          pets_allowed: boolean | null
          price_per_seat: number
          route_change_history: NonNullable<Json>
          route_polyline: string | null
          smoking_allowed: boolean | null
          status: Database["public"]["Enums"]["ride_status"] | null
          still_going_asked_at: string | null
          still_going_declined_at: string | null
          still_going_until: string | null
          template_id: string | null
          total_seats: number | null
          university_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ac_allowed?: boolean | null
          available_seats?: number
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          category?: string
          confirm_asked_at?: string | null
          confirm_reminded_at?: string | null
          created_at?: string
          departure_time: string
          destination_address: string
          destination_lat: number
          destination_lng: number
          driver_confirmed_at?: string | null
          driver_id: string
          food_allowed?: boolean | null
          full_route_seats?: number | null
          gas_station_id?: string | null
          id?: string
          live_route_polyline?: string | null
          luggage_allowed?: boolean | null
          luggage_capacity?: number | null
          max_detour_km?: number
          music_allowed?: boolean | null
          origin_address: string
          origin_lat: number
          origin_lng: number
          pets_allowed?: boolean | null
          price_per_seat: number
          route_change_history?: NonNullable<Json>
          route_polyline?: string | null
          smoking_allowed?: boolean | null
          status?: Database["public"]["Enums"]["ride_status"] | null
          still_going_asked_at?: string | null
          still_going_declined_at?: string | null
          still_going_until?: string | null
          template_id?: string | null
          total_seats?: number | null
          university_id?: string | null
          updated_at?: string
        }
        Update: {
          ac_allowed?: boolean | null
          available_seats?: number
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          category?: string
          confirm_asked_at?: string | null
          confirm_reminded_at?: string | null
          created_at?: string
          departure_time?: string
          destination_address?: string
          destination_lat?: number
          destination_lng?: number
          driver_confirmed_at?: string | null
          driver_id?: string
          food_allowed?: boolean | null
          full_route_seats?: number | null
          gas_station_id?: string | null
          id?: string
          live_route_polyline?: string | null
          luggage_allowed?: boolean | null
          luggage_capacity?: number | null
          max_detour_km?: number
          music_allowed?: boolean | null
          origin_address?: string
          origin_lat?: number
          origin_lng?: number
          pets_allowed?: boolean | null
          price_per_seat?: number
          route_change_history?: NonNullable<Json>
          route_polyline?: string | null
          smoking_allowed?: boolean | null
          status?: Database["public"]["Enums"]["ride_status"] | null
          still_going_asked_at?: string | null
          still_going_declined_at?: string | null
          still_going_until?: string | null
          template_id?: string | null
          total_seats?: number | null
          university_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rides_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_gas_station_id_fkey"
            columns: ["gas_station_id"]
            isOneToOne: false
            referencedRelation: "gas_stations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      route_alerts: {
        Row: {
          active: boolean
          created_at: string
          destination_text: string
          id: string
          max_price: number | null
          origin_text: string
          passenger_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          destination_text: string
          id?: string
          max_price?: number | null
          origin_text: string
          passenger_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          destination_text?: string
          id?: string
          max_price?: number | null
          origin_text?: string
          passenger_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          detail: string | null
          email: string | null
          event_type: string
          id: string
          profile_id: string | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          email?: string | null
          event_type: string
          id?: string
          profile_id?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          detail?: string | null
          email?: string | null
          event_type?: string
          id?: string
          profile_id?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          fee: number | null
          id: string
          ride_id: string | null
          type: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          fee?: number | null
          id?: string
          ride_id?: string | null
          type: string
          wallet_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          fee?: number | null
          id?: string
          ride_id?: string | null
          type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      universities: {
        Row: {
          active: boolean
          city: string | null
          code: string
          color: string | null
          created_at: string
          email_domain: string
          id: string
          logo_url: string | null
          name: string
          short_name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          city?: string | null
          code: string
          color?: string | null
          created_at?: string
          email_domain: string
          id?: string
          logo_url?: string | null
          name: string
          short_name: string
        }
        Update: {
          active?: boolean
          city?: string | null
          code?: string
          color?: string | null
          created_at?: string
          email_domain?: string
          id?: string
          logo_url?: string | null
          name?: string
          short_name?: string
        }
        Relationships: []
      }
      university_email_verifications: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          profile_id: string
          university_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          profile_id: string
          university_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          profile_id?: string
          university_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "university_email_verifications_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      university_memberships: {
        Row: {
          id: string
          profile_id: string
          university_id: string
          verified_at: string
          verified_email: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          profile_id: string
          university_id: string
          verified_at?: string
          verified_email: string
        }
        Update: {
          id?: string
          profile_id?: string
          university_id?: string
          verified_at?: string
          verified_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "university_memberships_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      user_locations: {
        Row: {
          heading: number | null
          id: string
          lat: number
          lng: number
          profile_id: string
          speed: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          heading?: number | null
          id?: string
          lat: number
          lng: number
          profile_id: string
          speed?: number | null
          updated_at?: string
        }
        Update: {
          heading?: number | null
          id?: string
          lat?: number
          lng?: number
          profile_id?: string
          speed?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_locations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_locations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      vehicles: {
        Row: {
          car_color: string | null
          car_model: string
          created_at: string
          id: string
          is_default: boolean
          label: string | null
          license_plate: string | null
          profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          car_color?: string | null
          car_model: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          license_plate?: string | null
          profile_id: string
          updated_at?: string
        }
        Update: {
          car_color?: string | null
          car_model?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          license_plate?: string | null
          profile_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number
          created_at: string
          id: string
          pending_payout_amount: number
          profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          created_at?: string
          id?: string
          pending_payout_amount?: number
          profile_id: string
          updated_at?: string
        }
        Update: {
          balance?: number
          created_at?: string
          id?: string
          pending_payout_amount?: number
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallets_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wish_ride_offers: {
        Row: {
          ride_id: string
          wish_id: string
        }
        ComputedFields: never
        Insert: {
          ride_id: string
          wish_id: string
        }
        Update: {
          ride_id?: string
          wish_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wish_ride_offers_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wish_ride_offers_wish_id_fkey"
            columns: ["wish_id"]
            isOneToOne: false
            referencedRelation: "ride_wishes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_profiles: {
        Row: {
          avatar_url: string | null
          badge: string | null
          bio: string | null
          car_color: string | null
          car_model: string | null
          created_at: string | null
          full_name: string | null
          id: string | null
          rating: number | null
          selected_role: Database["public"]["Enums"]["user_role"] | null
          spoken_languages: string[] | null
          total_rides: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          badge?: string | null
          bio?: string | null
          car_color?: string | null
          car_model?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          rating?: number | null
          selected_role?: Database["public"]["Enums"]["user_role"] | null
          spoken_languages?: string[] | null
          total_rides?: number | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          badge?: string | null
          bio?: string | null
          car_color?: string | null
          car_model?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          rating?: number | null
          selected_role?: Database["public"]["Enums"]["user_role"] | null
          spoken_languages?: string[] | null
          total_rides?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      activate_cold_start: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_get_user_activity: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          last_sign_in_at: string
          user_id: string
        }[]
      }
      admin_list_companies: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_payment_event_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_search_overview: { Args: { p_days?: number }; Returns: Json }
      admin_security_events: {
        Args: { _limit?: number }
        Returns: {
          created_at: string
          detail: string
          email: string
          event_type: string
          full_name: string
          id: string
          status: string
          user_agent: string
        }[]
      }
      admin_set_company_hr: {
        Args: { _company_id: string; _email: string }
        Returns: Json
      }
      admin_upsert_company: {
        Args: {
          _active?: boolean
          _address?: string
          _billing_email: string
          _company_id?: string
          _email_domain: string
          _ico?: string
          _monthly_amount_limit?: number
          _monthly_ride_limit?: number
          _name: string
          _per_ride_limit?: number
          _workdays_only?: boolean
        }
        Returns: Json
      }
      admin_visitor_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      answer_ride_still_going: {
        Args: { _going: boolean; _ride_id: string }
        Returns: undefined
      }
      ask_rides_still_going: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      book_company_group_ride: {
        Args: {
          _dropoff_address: string
          _dropoff_lat: number
          _dropoff_lng: number
          _message: string
          _pickup_address: string
          _pickup_lat: number
          _pickup_lng: number
          _ride_id: string
          _seats_count: number
        }
        Returns: string
      }
      book_company_ride: {
        Args: {
          _dropoff_address: string
          _dropoff_lat: number
          _dropoff_lng: number
          _message?: string
          _pickup_address: string
          _pickup_lat: number
          _pickup_lng: number
          _ride_id: string
        }
        Returns: string
      }
      book_free_ride: {
        Args: {
          _dropoff_address: string
          _dropoff_lat: number
          _dropoff_lng: number
          _message?: string
          _pickup_address: string
          _pickup_lat: number
          _pickup_lng: number
          _ride_id: string
        }
        Returns: string
      }
      city_from_address: { Args: { _addr: string }; Returns: string }
      claim_company_ride: {
        Args: {
          _booking_fee: number
          _cash_to_driver: number
          _ride_request_id: string
          _segment_km?: number
        }
        Returns: Json
      }
      claim_referral: { Args: { _code: string }; Returns: Json }
      cleanup_old_location_history: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cold_start_status: { Args: Record<PropertyKey, never>; Returns: Json }
      company_distance_km: {
        Args: { a_lat: number; a_lng: number; b_lat: number; b_lng: number }
        Returns: number
      }
      company_portal_state: { Args: Record<PropertyKey, never>; Returns: Json }
      current_profile_id: { Args: Record<PropertyKey, never>; Returns: string }
      filter_joinable_rides: { Args: { _ids: string[] }; Returns: string[] }
      get_driver_profile_stats: { Args: { _driver_id: string }; Returns: Json }
      get_driver_reviews: {
        Args: { _driver_id: string }
        Returns: {
          comment: string
          created_at: string
          rater_avatar_url: string
          rater_name: string
          rating: number
        }[]
      }
      get_internal_push_secret: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_public_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          rating: number
          rides: number
          users: number
        }[]
      }
      get_ride_segment_seats: {
        Args: {
          _dropoff_lat: number
          _dropoff_lng: number
          _pickup_lat: number
          _pickup_lng: number
          _ride_id: string
        }
        Returns: number
      }
      has_ride_request: { Args: { _ride_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hr_company_overview: { Args: { _company_id: string }; Returns: Json }
      hr_monthly_invoice: {
        Args: { _company_id: string; _month: string }
        Returns: Json
      }
      hr_register_emails: {
        Args: { _company_id: string; _emails: string[] }
        Returns: Json
      }
      hr_set_member_active: {
        Args: { _active: boolean; _member_id: string }
        Returns: Json
      }
      insert_paid_group_booking: {
        Args: { _booking: Json; _use_free_credit?: boolean }
        Returns: string
      }
      is_company_hr: { Args: { _company_id: string }; Returns: boolean }
      is_company_member: { Args: { _company_id: string }; Returns: boolean }
      is_driver_verified: { Args: { _profile_id: string }; Returns: boolean }
      is_pickup_passed: {
        Args: { _pickup_lat: number; _pickup_lng: number; _ride_id: string }
        Returns: boolean
      }
      is_ride_driver: { Args: { _ride_id: string }; Returns: boolean }
      is_ride_joinable: { Args: { _ride_id: string }; Returns: boolean }
      is_university_member: {
        Args: { _university_id: string }
        Returns: boolean
      }
      join_company: { Args: { _token: string }; Returns: string }
      link_existing_profiles_for_company: {
        Args: { _company_id: string }
        Returns: undefined
      }
      link_my_company_memberships: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      log_security_event: {
        Args: {
          _detail?: string
          _email?: string
          _event_type: string
          _status?: string
          _user_agent?: string
        }
        Returns: undefined
      }
      my_booking_credits: { Args: Record<PropertyKey, never>; Returns: Json }
      my_company_benefit: { Args: Record<PropertyKey, never>; Returns: Json }
      offer_ride_for_wish: {
        Args: { _ride_id: string; _wish_id: string }
        Returns: undefined
      }
      public_route_map: {
        Args: Record<PropertyKey, never>
        Returns: {
          from_city: string
          from_lat: number
          from_lng: number
          rides: number
          to_city: string
          to_lat: number
          to_lng: number
        }[]
      }
      record_ride_search: {
        Args: { p_results: number; p_session: string; p_source: string }
        Returns: undefined
      }
      register_company: {
        Args: { _billing_email: string; _ico?: string; _name: string }
        Returns: string
      }
      ride_departure_reminder_due: {
        Args: { _departure: string; _now: string; _status: string }
        Returns: boolean
      }
      ride_est_duration: { Args: { _ride_id: string }; Returns: string }
      ride_segment_seats: {
        Args: {
          _dropoff_lat: number
          _dropoff_lng: number
          _exclude?: string
          _pickup_lat: number
          _pickup_lng: number
          _ride_id: string
        }
        Returns: number
      }
      rollup_page_views: { Args: { _older_than?: string }; Returns: number }
      route_position_m: {
        Args: { _lat: number; _lng: number; _route: Json }
        Returns: {
          distance_m: number
          progress_m: number
        }[]
      }
      seat_position: {
        Args: { _lat: number; _lng: number; _route: Json }
        Returns: {
          distance_m: number
          progress_m: number
        }[]
      }
      seat_segment: {
        Args: {
          _dlat: number
          _dlng: number
          _plat: number
          _plng: number
          _route: string
        }
        Returns: {
          end_m: number
          start_m: number
        }[]
      }
      segment_free_seats: {
        Args: {
          _capacity: number
          _end: number
          _segments: Json
          _start: number
        }
        Returns: number
      }
      send_push_via_edge: {
        Args: {
          _body: string
          _data?: Json
          _profile_id: string
          _title: string
        }
        Returns: undefined
      }
      send_ride_departure_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      send_ride_request_email_via_edge: {
        Args: { _request_id: string }
        Returns: undefined
      }
      set_company_mode: { Args: { _company_id?: string }; Returns: undefined }
      verify_ride_request_pin: {
        Args: { _pin: string; _request_id: string }
        Returns: Json
      }
      wish_address_matches: {
        Args: { _address: string; _wish: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      request_status:
        | "pending"
        | "accepted"
        | "driver_arrived"
        | "rejected"
        | "picked_up"
        | "completed"
        | "cancelled"
      ride_status: "active" | "in_progress" | "completed" | "cancelled"
      user_role: "driver" | "passenger"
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
      app_role: ["admin", "user"],
      request_status: [
        "pending",
        "accepted",
        "driver_arrived",
        "rejected",
        "picked_up",
        "completed",
        "cancelled",
      ],
      ride_status: ["active", "in_progress", "completed", "cancelled"],
      user_role: ["driver", "passenger"],
    },
  },
} as const
