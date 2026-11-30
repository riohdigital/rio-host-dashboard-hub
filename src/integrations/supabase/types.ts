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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      agent_browser_session_checks: {
        Row: {
          alertou: boolean
          checked_at: string
          detalhe: string | null
          domain: string
          duracao_ms: number | null
          id: string
          minutos_desde_login: number | null
          minutos_desde_ultima_ok: number | null
          passo: string | null
          resultado: string
          user_id: string | null
        }
        Insert: {
          alertou?: boolean
          checked_at?: string
          detalhe?: string | null
          domain: string
          duracao_ms?: number | null
          id?: string
          minutos_desde_login?: number | null
          minutos_desde_ultima_ok?: number | null
          passo?: string | null
          resultado: string
          user_id?: string | null
        }
        Update: {
          alertou?: boolean
          checked_at?: string
          detalhe?: string | null
          domain?: string
          duracao_ms?: number | null
          id?: string
          minutos_desde_login?: number | null
          minutos_desde_ultima_ok?: number | null
          passo?: string | null
          resultado?: string
          user_id?: string | null
        }
        Relationships: []
      }
      agent_browser_sessions: {
        Row: {
          cookies_encrypted: string | null
          created_at: string | null
          domain: string
          expires_at: string | null
          id: string
          is_valid: boolean | null
          last_used_at: string | null
          local_storage_encrypted: string | null
          login_lock_until: string | null
          profile_dir: string
          session_name: string
          session_storage_encrypted: string | null
          updated_at: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          cookies_encrypted?: string | null
          created_at?: string | null
          domain: string
          expires_at?: string | null
          id?: string
          is_valid?: boolean | null
          last_used_at?: string | null
          local_storage_encrypted?: string | null
          login_lock_until?: string | null
          profile_dir: string
          session_name?: string
          session_storage_encrypted?: string | null
          updated_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          cookies_encrypted?: string | null
          created_at?: string | null
          domain?: string
          expires_at?: string | null
          id?: string
          is_valid?: boolean | null
          last_used_at?: string | null
          local_storage_encrypted?: string | null
          login_lock_until?: string | null
          profile_dir?: string
          session_name?: string
          session_storage_encrypted?: string | null
          updated_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_operation_costs: {
        Row: {
          api_key_name: string | null
          app_name: string | null
          cost_cache: number | null
          cost_total: number
          created_at: string
          finish_reason: string | null
          generation_id: string
          generation_time_ms: number | null
          id: string
          metadata: Json | null
          model: string
          operation_type: string | null
          provider_name: string
          time_to_first_token_ms: number | null
          tokens_cached: number | null
          tokens_completion: number | null
          tokens_prompt: number | null
          tokens_reasoning: number | null
        }
        Insert: {
          api_key_name?: string | null
          app_name?: string | null
          cost_cache?: number | null
          cost_total: number
          created_at: string
          finish_reason?: string | null
          generation_id: string
          generation_time_ms?: number | null
          id?: string
          metadata?: Json | null
          model: string
          operation_type?: string | null
          provider_name: string
          time_to_first_token_ms?: number | null
          tokens_cached?: number | null
          tokens_completion?: number | null
          tokens_prompt?: number | null
          tokens_reasoning?: number | null
        }
        Update: {
          api_key_name?: string | null
          app_name?: string | null
          cost_cache?: number | null
          cost_total?: number
          created_at?: string
          finish_reason?: string | null
          generation_id?: string
          generation_time_ms?: number | null
          id?: string
          metadata?: Json | null
          model?: string
          operation_type?: string | null
          provider_name?: string
          time_to_first_token_ms?: number | null
          tokens_cached?: number | null
          tokens_completion?: number | null
          tokens_prompt?: number | null
          tokens_reasoning?: number | null
        }
        Relationships: []
      }
      alerts_destination_property_links: {
        Row: {
          destination_id: string
          id: string
          property_id: string
        }
        Insert: {
          destination_id: string
          id?: string
          property_id: string
        }
        Update: {
          destination_id?: string
          id?: string
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alerts_destination_property_links_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "notification_destinations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_destination_property_links_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_sync_runs: {
        Row: {
          channel: string
          details: Json | null
          events_found: number
          finished_at: string | null
          id: string
          message: string | null
          pending_created: number
          platform: string | null
          property_id: string | null
          reservations_created: number
          reservations_skipped: number
          reservations_updated: number
          source_id: string | null
          started_at: string
          status: string
        }
        Insert: {
          channel: string
          details?: Json | null
          events_found?: number
          finished_at?: string | null
          id?: string
          message?: string | null
          pending_created?: number
          platform?: string | null
          property_id?: string | null
          reservations_created?: number
          reservations_skipped?: number
          reservations_updated?: number
          source_id?: string | null
          started_at?: string
          status: string
        }
        Update: {
          channel?: string
          details?: Json | null
          events_found?: number
          finished_at?: string | null
          id?: string
          message?: string | null
          pending_created?: number
          platform?: string | null
          property_id?: string | null
          reservations_created?: number
          reservations_skipped?: number
          reservations_updated?: number
          source_id?: string | null
          started_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_sync_runs_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_sync_runs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "channel_sync_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_sync_sources: {
        Row: {
          created_at: string
          created_by: string | null
          dtend_is_checkout: boolean
          ical_url: string | null
          id: string
          is_active: boolean
          last_content_hash: string | null
          last_sync_at: string | null
          last_sync_message: string | null
          last_sync_status: string | null
          listing_alias: string | null
          platform: string
          property_id: string
          source_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          dtend_is_checkout?: boolean
          ical_url?: string | null
          id?: string
          is_active?: boolean
          last_content_hash?: string | null
          last_sync_at?: string | null
          last_sync_message?: string | null
          last_sync_status?: string | null
          listing_alias?: string | null
          platform: string
          property_id: string
          source_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dtend_is_checkout?: boolean
          ical_url?: string | null
          id?: string
          is_active?: boolean
          last_content_hash?: string | null
          last_sync_at?: string | null
          last_sync_message?: string | null
          last_sync_status?: string | null
          listing_alias?: string | null
          platform?: string
          property_id?: string
          source_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_sync_sources_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      cleaner_profiles: {
        Row: {
          address: string | null
          created_at: string
          id: string
          notes: string | null
          phone: string | null
          pix: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          phone?: string | null
          pix?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          phone?: string | null
          pix?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cleaner_properties: {
        Row: {
          created_at: string
          id: string
          property_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          property_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          property_id?: string
          user_id?: string
        }
        Relationships: []
      }
      competitor_listings: {
        Row: {
          amenities: string[] | null
          bathrooms: number | null
          bedrooms: number | null
          created_at: string | null
          current_rating: number | null
          distance_km: number | null
          external_listing_id: string | null
          has_sea_view: boolean | null
          id: string
          last_seen_at: string | null
          latitude: number | null
          listing_url: string
          longitude: number | null
          max_guests: number | null
          name: string
          neighborhood: string | null
          origin: string
          platform: string
          property_id: string | null
          property_type: string | null
          reviews_count: number | null
          similarity_detail: Json | null
          similarity_score: number | null
          status: string | null
        }
        Insert: {
          amenities?: string[] | null
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string | null
          current_rating?: number | null
          distance_km?: number | null
          external_listing_id?: string | null
          has_sea_view?: boolean | null
          id?: string
          last_seen_at?: string | null
          latitude?: number | null
          listing_url: string
          longitude?: number | null
          max_guests?: number | null
          name: string
          neighborhood?: string | null
          origin?: string
          platform?: string
          property_id?: string | null
          property_type?: string | null
          reviews_count?: number | null
          similarity_detail?: Json | null
          similarity_score?: number | null
          status?: string | null
        }
        Update: {
          amenities?: string[] | null
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string | null
          current_rating?: number | null
          distance_km?: number | null
          external_listing_id?: string | null
          has_sea_view?: boolean | null
          id?: string
          last_seen_at?: string | null
          latitude?: number | null
          listing_url?: string
          longitude?: number | null
          max_guests?: number | null
          name?: string
          neighborhood?: string | null
          origin?: string
          platform?: string
          property_id?: string | null
          property_type?: string | null
          reviews_count?: number | null
          similarity_detail?: Json | null
          similarity_score?: number | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "competitor_listings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_price_snapshots: {
        Row: {
          competitor_listing_id: string | null
          created_at: string | null
          daily_price: number | null
          id: string
          is_available: boolean | null
          min_nights: number | null
          raw_payload: Json | null
          snapshot_date: string
          target_date: string
        }
        Insert: {
          competitor_listing_id?: string | null
          created_at?: string | null
          daily_price?: number | null
          id?: string
          is_available?: boolean | null
          min_nights?: number | null
          raw_payload?: Json | null
          snapshot_date?: string
          target_date: string
        }
        Update: {
          competitor_listing_id?: string | null
          created_at?: string | null
          daily_price?: number | null
          id?: string
          is_available?: boolean | null
          min_nights?: number | null
          raw_payload?: Json | null
          snapshot_date?: string
          target_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitor_price_snapshots_competitor_listing_id_fkey"
            columns: ["competitor_listing_id"]
            isOneToOne: false
            referencedRelation: "competitor_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_executive_briefings: {
        Row: {
          briefing_date: string
          checkins_count: number | null
          checkouts_count: number | null
          evolution_message_id: string | null
          id: string
          pending_alerts_count: number | null
          sent_at: string | null
          sent_to_number: string
          status: string | null
          summary_data: Json | null
          whatsapp_message: string
        }
        Insert: {
          briefing_date?: string
          checkins_count?: number | null
          checkouts_count?: number | null
          evolution_message_id?: string | null
          id?: string
          pending_alerts_count?: number | null
          sent_at?: string | null
          sent_to_number: string
          status?: string | null
          summary_data?: Json | null
          whatsapp_message: string
        }
        Update: {
          briefing_date?: string
          checkins_count?: number | null
          checkouts_count?: number | null
          evolution_message_id?: string | null
          id?: string
          pending_alerts_count?: number | null
          sent_at?: string | null
          sent_to_number?: string
          status?: string | null
          summary_data?: Json | null
          whatsapp_message?: string
        }
        Relationships: []
      }
      document_categories: {
        Row: {
          created_at: string
          default_validity_months: number | null
          description: string | null
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          default_validity_months?: number | null
          description?: string | null
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          default_validity_months?: number | null
          description?: string | null
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body_html: string
          body_text: string | null
          created_at: string
          id: string
          is_active: boolean
          subject: string
          template_name: string
          template_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body_html: string
          body_text?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          subject: string
          template_name: string
          template_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body_html?: string
          body_text?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          subject?: string
          template_name?: string
          template_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_triggers: {
        Row: {
          created_at: string
          custom_datetime: string | null
          id: string
          is_active: boolean
          template_id: string
          trigger_offset_minutes: number | null
          trigger_type: string
        }
        Insert: {
          created_at?: string
          custom_datetime?: string | null
          id?: string
          is_active?: boolean
          template_id: string
          trigger_offset_minutes?: number | null
          trigger_type: string
        }
        Update: {
          created_at?: string
          custom_datetime?: string | null
          id?: string
          is_active?: boolean
          template_id?: string
          trigger_offset_minutes?: number | null
          trigger_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_triggers_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_categories: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string | null
          created_at: string | null
          description: string
          expense_date: string
          expense_type: string | null
          id: string
          is_recurrent: boolean | null
          payment_status: string | null
          property_id: string | null
          recurrence_group_id: string | null
        }
        Insert: {
          amount: number
          category?: string | null
          created_at?: string | null
          description: string
          expense_date: string
          expense_type?: string | null
          id?: string
          is_recurrent?: boolean | null
          payment_status?: string | null
          property_id?: string | null
          recurrence_group_id?: string | null
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string | null
          description?: string
          expense_date?: string
          expense_type?: string | null
          id?: string
          is_recurrent?: boolean | null
          payment_status?: string | null
          property_id?: string | null
          recurrence_group_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      investment_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      local_events: {
        Row: {
          category: string
          city: string | null
          country_code: string | null
          created_at: string | null
          demand_impact: string
          end_date: string
          external_id: string | null
          id: string
          is_active: boolean
          is_confirmed: boolean
          name: string
          neighborhood: string | null
          notes: string | null
          recommended_min_nights: number | null
          recommended_price_multiplier: number | null
          region_code: string | null
          source: string | null
          source_url: string | null
          start_date: string
          updated_at: string | null
        }
        Insert: {
          category?: string
          city?: string | null
          country_code?: string | null
          created_at?: string | null
          demand_impact?: string
          end_date: string
          external_id?: string | null
          id?: string
          is_active?: boolean
          is_confirmed?: boolean
          name: string
          neighborhood?: string | null
          notes?: string | null
          recommended_min_nights?: number | null
          recommended_price_multiplier?: number | null
          region_code?: string | null
          source?: string | null
          source_url?: string | null
          start_date: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          city?: string | null
          country_code?: string | null
          created_at?: string | null
          demand_impact?: string
          end_date?: string
          external_id?: string | null
          id?: string
          is_active?: boolean
          is_confirmed?: boolean
          name?: string
          neighborhood?: string | null
          notes?: string | null
          recommended_min_nights?: number | null
          recommended_price_multiplier?: number | null
          region_code?: string | null
          source?: string | null
          source_url?: string | null
          start_date?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      notification_destinations: {
        Row: {
          auth_code: string | null
          auth_code_expires_at: string | null
          created_at: string | null
          destination_name: string
          destination_role: string
          id: string
          is_authenticated: boolean | null
          preferences: Json | null
          user_id: string
          whatsapp_instance_name: string | null
          whatsapp_number: string | null
        }
        Insert: {
          auth_code?: string | null
          auth_code_expires_at?: string | null
          created_at?: string | null
          destination_name: string
          destination_role: string
          id?: string
          is_authenticated?: boolean | null
          preferences?: Json | null
          user_id: string
          whatsapp_instance_name?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          auth_code?: string | null
          auth_code_expires_at?: string | null
          created_at?: string | null
          destination_name?: string
          destination_role?: string
          id?: string
          is_authenticated?: boolean | null
          preferences?: Json | null
          user_id?: string
          whatsapp_instance_name?: string | null
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_destinations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pricing_alerts: {
        Row: {
          action_taken: string | null
          alert_type: string
          created_at: string | null
          current_price: number | null
          estimated_revenue_gain: number | null
          event_id: string | null
          id: string
          property_id: string | null
          rationale: string | null
          reason: string
          resolved_at: string | null
          status: string | null
          suggested_min_nights: number | null
          suggested_price: number | null
          supporting_data: Json | null
          target_end_date: string
          target_start_date: string
          urgency: string | null
        }
        Insert: {
          action_taken?: string | null
          alert_type: string
          created_at?: string | null
          current_price?: number | null
          estimated_revenue_gain?: number | null
          event_id?: string | null
          id?: string
          property_id?: string | null
          rationale?: string | null
          reason: string
          resolved_at?: string | null
          status?: string | null
          suggested_min_nights?: number | null
          suggested_price?: number | null
          supporting_data?: Json | null
          target_end_date: string
          target_start_date: string
          urgency?: string | null
        }
        Update: {
          action_taken?: string | null
          alert_type?: string
          created_at?: string | null
          current_price?: number | null
          estimated_revenue_gain?: number | null
          event_id?: string | null
          id?: string
          property_id?: string | null
          rationale?: string | null
          reason?: string
          resolved_at?: string | null
          status?: string | null
          suggested_min_nights?: number | null
          suggested_price?: number | null
          supporting_data?: Json | null
          target_end_date?: string
          target_start_date?: string
          urgency?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pricing_alerts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "local_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pricing_alerts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          address: string | null
          airbnb_link: string | null
          amenities: string[] | null
          base_nightly_price: number | null
          bathrooms: number | null
          bedrooms: number | null
          booking_link: string | null
          city: string | null
          cleaning_fee: number | null
          commission_rate: number | null
          country_code: string | null
          created_at: string | null
          created_by: string | null
          default_checkin_time: string | null
          default_checkout_time: string | null
          geo_address: string | null
          geo_checked_at: string | null
          geo_source: string | null
          geo_status: string | null
          high_demand_events: Json | null
          id: string
          latitude: number | null
          longitude: number | null
          max_guests: number | null
          name: string
          nickname: string | null
          notes: string | null
          pricing_activated_at: string | null
          pricing_activated_by: string | null
          property_type: string
          state_code: string | null
          state_name: string | null
          status: string
        }
        Insert: {
          address?: string | null
          airbnb_link?: string | null
          amenities?: string[] | null
          base_nightly_price?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          booking_link?: string | null
          city?: string | null
          cleaning_fee?: number | null
          commission_rate?: number | null
          country_code?: string | null
          created_at?: string | null
          created_by?: string | null
          default_checkin_time?: string | null
          default_checkout_time?: string | null
          geo_address?: string | null
          geo_checked_at?: string | null
          geo_source?: string | null
          geo_status?: string | null
          high_demand_events?: Json | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          max_guests?: number | null
          name: string
          nickname?: string | null
          notes?: string | null
          pricing_activated_at?: string | null
          pricing_activated_by?: string | null
          property_type?: string
          state_code?: string | null
          state_name?: string | null
          status?: string
        }
        Update: {
          address?: string | null
          airbnb_link?: string | null
          amenities?: string[] | null
          base_nightly_price?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          booking_link?: string | null
          city?: string | null
          cleaning_fee?: number | null
          commission_rate?: number | null
          country_code?: string | null
          created_at?: string | null
          created_by?: string | null
          default_checkin_time?: string | null
          default_checkout_time?: string | null
          geo_address?: string | null
          geo_checked_at?: string | null
          geo_source?: string | null
          geo_status?: string | null
          high_demand_events?: Json | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          max_guests?: number | null
          name?: string
          nickname?: string | null
          notes?: string | null
          pricing_activated_at?: string | null
          pricing_activated_by?: string | null
          property_type?: string
          state_code?: string | null
          state_name?: string | null
          status?: string
        }
        Relationships: []
      }
      property_documents: {
        Row: {
          ai_cost: number | null
          ai_error: string | null
          ai_model: string | null
          ai_read_at: string | null
          ai_status: string
          amount: number | null
          category: string
          content_text: string | null
          created_at: string
          created_by: string | null
          document_date: string | null
          expires_at: string | null
          expires_estimated: boolean
          folder: string | null
          file_name: string | null
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
          notes: string | null
          property_id: string
          provider: string | null
          summary: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          ai_cost?: number | null
          ai_error?: string | null
          ai_model?: string | null
          ai_read_at?: string | null
          ai_status?: string
          amount?: number | null
          category?: string
          content_text?: string | null
          created_at?: string
          created_by?: string | null
          document_date?: string | null
          expires_at?: string | null
          expires_estimated?: boolean
          folder?: string | null
          file_name?: string | null
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          notes?: string | null
          property_id: string
          provider?: string | null
          summary?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          ai_cost?: number | null
          ai_error?: string | null
          ai_model?: string | null
          ai_read_at?: string | null
          ai_status?: string
          amount?: number | null
          category?: string
          content_text?: string | null
          created_at?: string
          created_by?: string | null
          document_date?: string | null
          expires_at?: string | null
          expires_estimated?: boolean
          folder?: string | null
          file_name?: string | null
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          notes?: string | null
          property_id?: string
          provider?: string | null
          summary?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_documents_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_calendar_prices: {
        Row: {
          created_at: string | null
          date: string
          id: string
          is_available: boolean | null
          is_blocked: boolean | null
          last_scraped_at: string | null
          min_nights: number | null
          platform: string
          price_per_night: number
          property_id: string | null
        }
        Insert: {
          created_at?: string | null
          date: string
          id?: string
          is_available?: boolean | null
          is_blocked?: boolean | null
          last_scraped_at?: string | null
          min_nights?: number | null
          platform?: string
          price_per_night: number
          property_id?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          is_available?: boolean | null
          is_blocked?: boolean | null
          last_scraped_at?: string | null
          min_nights?: number | null
          platform?: string
          price_per_night?: number
          property_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_calendar_prices_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_insights: {
        Row: {
          ai_analysis: Json
          created_at: string | null
          id: string
          is_latest: boolean | null
          metrics: Json
          property_id: string
          target_period: string
        }
        Insert: {
          ai_analysis: Json
          created_at?: string | null
          id?: string
          is_latest?: boolean | null
          metrics: Json
          property_id: string
          target_period: string
        }
        Update: {
          ai_analysis?: Json
          created_at?: string | null
          id?: string
          is_latest?: boolean | null
          metrics?: Json
          property_id?: string
          target_period?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_insights_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_investments: {
        Row: {
          amount: number
          category_id: string
          created_at: string
          description: string
          id: string
          investment_date: string
          notes: string | null
          property_id: string
          receipt_url: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          category_id: string
          created_at?: string
          description: string
          id?: string
          investment_date: string
          notes?: string | null
          property_id: string
          receipt_url?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          category_id?: string
          created_at?: string
          description?: string
          id?: string
          investment_date?: string
          notes?: string | null
          property_id?: string
          receipt_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_investments_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "investment_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_investments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_pipeline: {
        Row: {
          dados_ate: string | null
          detalhe: Json | null
          etapa: string
          motivo: string | null
          property_id: string
          proxima_tentativa_em: string | null
          status: string
          tentativas: number
          ultima_ok_em: string | null
          updated_at: string
        }
        Insert: {
          dados_ate?: string | null
          detalhe?: Json | null
          etapa: string
          motivo?: string | null
          property_id: string
          proxima_tentativa_em?: string | null
          status?: string
          tentativas?: number
          ultima_ok_em?: string | null
          updated_at?: string
        }
        Update: {
          dados_ate?: string | null
          detalhe?: Json | null
          etapa?: string
          motivo?: string | null
          property_id?: string
          proxima_tentativa_em?: string | null
          status?: string
          tentativas?: number
          ultima_ok_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_pipeline_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_pricing_rules: {
        Row: {
          amostras: number | null
          detalhe: Json | null
          fator: number | null
          origem: string
          property_id: string
          tipo_data: string
          updated_at: string
        }
        Insert: {
          amostras?: number | null
          detalhe?: Json | null
          fator?: number | null
          origem: string
          property_id: string
          tipo_data: string
          updated_at?: string
        }
        Update: {
          amostras?: number | null
          detalhe?: Json | null
          fator?: number | null
          origem?: string
          property_id?: string
          tipo_data?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_pricing_rules_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      push_enviados: {
        Row: {
          aparelhos: number
          chave: string
          corpo: string | null
          enviado_em: string
          id: string
          tipo: string
          titulo: string
          url: string | null
          user_id: string
        }
        Insert: {
          aparelhos?: number
          chave: string
          corpo?: string | null
          enviado_em?: string
          id?: string
          tipo: string
          titulo: string
          url?: string | null
          user_id: string
        }
        Update: {
          aparelhos?: number
          chave?: string
          corpo?: string | null
          enviado_em?: string
          id?: string
          tipo?: string
          titulo?: string
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      push_inscricoes: {
        Row: {
          aparelho: string | null
          auth: string
          criado_em: string
          endpoint: string
          falhas: number
          id: string
          p256dh: string
          ultimo_envio_em: string | null
          user_id: string
        }
        Insert: {
          aparelho?: string | null
          auth: string
          criado_em?: string
          endpoint: string
          falhas?: number
          id?: string
          p256dh: string
          ultimo_envio_em?: string | null
          user_id: string
        }
        Update: {
          aparelho?: string | null
          auth?: string
          criado_em?: string
          endpoint?: string
          falhas?: number
          id?: string
          p256dh?: string
          ultimo_envio_em?: string | null
          user_id?: string
        }
        Relationships: []
      }
      push_preferencias: {
        Row: {
          atualizado_em: string
          preferencias: Json
          user_id: string
        }
        Insert: {
          atualizado_em?: string
          preferencias?: Json
          user_id: string
        }
        Update: {
          atualizado_em?: string
          preferencias?: Json
          user_id?: string
        }
        Relationships: []
      }
      receipt_issuer_settings: {
        Row: {
          address: string | null
          created_at: string
          document: string | null
          email: string | null
          footer_note: string | null
          issuer_name: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          footer_note?: string | null
          issuer_name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          footer_note?: string | null
          issuer_name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reservation_sync_pending: {
        Row: {
          channel: string
          created_at: string
          dedupe_key: string
          id: string
          kind: string
          payload: Json
          platform: string | null
          property_id: string | null
          reservation_id: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
          summary: string | null
          updated_at: string
        }
        Insert: {
          channel: string
          created_at?: string
          dedupe_key: string
          id?: string
          kind: string
          payload?: Json
          platform?: string | null
          property_id?: string | null
          reservation_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          summary?: string | null
          updated_at?: string
        }
        Update: {
          channel?: string
          created_at?: string
          dedupe_key?: string
          id?: string
          kind?: string
          payload?: Json
          platform?: string | null
          property_id?: string | null
          reservation_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          summary?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservation_sync_pending_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_sync_pending_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          automation_metadata: Json | null
          base_revenue: number | null
          check_in_date: string
          check_out_date: string
          checkin_time: string | null
          checkout_time: string | null
          cleaner_user_id: string | null
          cleaning_allocation: string | null
          cleaning_fee: number | null
          cleaning_notes: string | null
          cleaning_payment_status: string | null
          cleaning_rating: number | null
          cleaning_status: string | null
          commission_amount: number | null
          created_at: string | null
          created_by: string | null
          created_by_source: string | null
          external_source: string | null
          external_uid: string | null
          guest_email: string | null
          guest_name: string | null
          guest_phone: string | null
          guest_total_paid: number | null
          id: string
          is_communicated: boolean | null
          is_verified_by_ai: boolean | null
          last_synced_at: string | null
          net_revenue: number | null
          number_of_guests: number | null
          payment_date: string | null
          payment_status: string | null
          platform: string
          platform_verified_data: Json | null
          property_id: string | null
          receipt_sent: boolean | null
          reservation_code: string
          reservation_status: string | null
          total_revenue: number
          verification_notes: string | null
          verified_at: string | null
        }
        Insert: {
          automation_metadata?: Json | null
          base_revenue?: number | null
          check_in_date: string
          check_out_date: string
          checkin_time?: string | null
          checkout_time?: string | null
          cleaner_user_id?: string | null
          cleaning_allocation?: string | null
          cleaning_fee?: number | null
          cleaning_notes?: string | null
          cleaning_payment_status?: string | null
          cleaning_rating?: number | null
          cleaning_status?: string | null
          commission_amount?: number | null
          created_at?: string | null
          created_by?: string | null
          created_by_source?: string | null
          external_source?: string | null
          external_uid?: string | null
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          guest_total_paid?: number | null
          id?: string
          is_communicated?: boolean | null
          is_verified_by_ai?: boolean | null
          last_synced_at?: string | null
          net_revenue?: number | null
          number_of_guests?: number | null
          payment_date?: string | null
          payment_status?: string | null
          platform?: string
          platform_verified_data?: Json | null
          property_id?: string | null
          receipt_sent?: boolean | null
          reservation_code: string
          reservation_status?: string | null
          total_revenue: number
          verification_notes?: string | null
          verified_at?: string | null
        }
        Update: {
          automation_metadata?: Json | null
          base_revenue?: number | null
          check_in_date?: string
          check_out_date?: string
          checkin_time?: string | null
          checkout_time?: string | null
          cleaner_user_id?: string | null
          cleaning_allocation?: string | null
          cleaning_fee?: number | null
          cleaning_notes?: string | null
          cleaning_payment_status?: string | null
          cleaning_rating?: number | null
          cleaning_status?: string | null
          commission_amount?: number | null
          created_at?: string | null
          created_by?: string | null
          created_by_source?: string | null
          external_source?: string | null
          external_uid?: string | null
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          guest_total_paid?: number | null
          id?: string
          is_communicated?: boolean | null
          is_verified_by_ai?: boolean | null
          last_synced_at?: string | null
          net_revenue?: number | null
          number_of_guests?: number | null
          payment_date?: string | null
          payment_status?: string | null
          platform?: string
          platform_verified_data?: Json | null
          property_id?: string | null
          receipt_sent?: boolean | null
          reservation_code?: string
          reservation_status?: string | null
          total_revenue?: number
          verification_notes?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reservations_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      riohhost_chat_history: {
        Row: {
          category: string | null
          created_at: string | null
          id: number
          is_archived: boolean | null
          message: Json
          reaction: string | null
          session_id: string
          user_id: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          id?: number
          is_archived?: boolean | null
          message: Json
          reaction?: string | null
          session_id: string
          user_id?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          id?: number
          is_archived?: boolean | null
          message?: Json
          reaction?: string | null
          session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      sent_alerts: {
        Row: {
          alert_type: string
          destination_id: string
          id: string
          reservation_id: string | null
          sent_at: string | null
        }
        Insert: {
          alert_type: string
          destination_id: string
          id?: string
          reservation_id?: string | null
          sent_at?: string | null
        }
        Update: {
          alert_type?: string
          destination_id?: string
          id?: string
          reservation_id?: string | null
          sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sent_alerts_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "notification_destinations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sent_alerts_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      sent_emails: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          recipient_email: string
          recipient_type: string
          reservation_id: string | null
          sent_at: string
          status: string
          template_id: string | null
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          recipient_email: string
          recipient_type: string
          reservation_id?: string | null
          sent_at?: string
          status?: string
          template_id?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          recipient_email?: string
          recipient_type?: string
          reservation_id?: string | null
          sent_at?: string
          status?: string
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sent_emails_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sent_emails_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          created_at: string | null
          id: string
          permission_type: string
          permission_value: boolean | null
          resource_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          permission_type: string
          permission_value?: boolean | null
          resource_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          permission_type?: string
          permission_value?: boolean | null
          resource_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          created_at: string | null
          created_by: string | null
          email: string
          full_name: string | null
          id: string
          is_active: boolean | null
          is_destination_only: boolean | null
          role: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          email: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_destination_only?: boolean | null
          role?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_destination_only?: boolean | null
          role?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_property_access: {
        Row: {
          access_level: string | null
          created_at: string | null
          id: string
          property_id: string | null
          user_id: string | null
        }
        Insert: {
          access_level?: string | null
          created_at?: string | null
          id?: string
          property_id?: string | null
          user_id?: string | null
        }
        Update: {
          access_level?: string | null
          created_at?: string | null
          id?: string
          property_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_property_access_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_property_access_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      agent_browser_sessions_status: {
        Row: {
          created_at: string | null
          domain: string | null
          expires_at: string | null
          id: string | null
          is_valid: boolean | null
          last_used_at: string | null
          login_lock_until: string | null
          profile_dir: string | null
          session_name: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          domain?: string | null
          expires_at?: string | null
          id?: string | null
          is_valid?: boolean | null
          last_used_at?: string | null
          login_lock_until?: string | null
          profile_dir?: string | null
          session_name?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          domain?: string | null
          expires_at?: string | null
          id?: string | null
          is_valid?: boolean | null
          last_used_at?: string | null
          login_lock_until?: string | null
          profile_dir?: string | null
          session_name?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      chat_usage_stats: {
        Row: {
          ai_messages: number | null
          cleaning_queries: number | null
          financial_queries: number | null
          last_activity: string | null
          negative_reactions: number | null
          positive_reactions: number | null
          reservation_queries: number | null
          total_messages: number | null
          user_id: string | null
          user_messages: number | null
        }
        Relationships: []
      }
      property_pricing_rules_vigentes: {
        Row: {
          amostras: number | null
          detalhe: Json | null
          fator: number | null
          origem: string | null
          property_id: string | null
          tipo_data: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_pricing_rules_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      assign_cleaning_to_cleaner: {
        Args: { cleaner_id: string; reservation_id: string }
        Returns: string
      }
      assign_cleaning_with_permissions: {
        Args: { cleaner_id: string; reservation_id: string }
        Returns: string
      }
      can_manage_property_access: { Args: never; Returns: boolean }
      categorize_message: { Args: { content: string }; Returns: string }
      debug_auth_context: {
        Args: never
        Returns: {
          current_user_id: string
          session_exists: boolean
          user_role: string
        }[]
      }
      fn_get_all_available_reservations:
        | {
            Args: never
            Returns: {
              base_revenue: number
              check_in_date: string
              check_out_date: string
              checkin_time: string
              checkout_time: string
              cleaner_user_id: string
              cleaning_allocation: string
              cleaning_fee: number
              cleaning_notes: string
              cleaning_payment_status: string
              cleaning_rating: number
              cleaning_status: string
              commission_amount: number
              created_at: string
              guest_name: string
              guest_phone: string
              id: string
              is_communicated: boolean
              net_revenue: number
              next_check_in_date: string
              next_checkin_time: string
              number_of_guests: number
              payment_date: string
              payment_status: string
              platform: string
              properties: Json
              property_id: string
              receipt_sent: boolean
              reservation_code: string
              reservation_status: string
              total_revenue: number
            }[]
          }
        | {
            Args: {
              end_date?: string
              property_ids?: string[]
              start_date?: string
            }
            Returns: {
              base_revenue: number
              check_in_date: string
              check_out_date: string
              checkin_time: string
              checkout_time: string
              cleaner_user_id: string
              cleaning_allocation: string
              cleaning_fee: number
              cleaning_notes: string
              cleaning_payment_status: string
              cleaning_rating: number
              cleaning_status: string
              commission_amount: number
              created_at: string
              guest_name: string
              guest_phone: string
              id: string
              is_communicated: boolean
              net_revenue: number
              next_check_in_date: string
              next_checkin_time: string
              number_of_guests: number
              payment_date: string
              payment_status: string
              platform: string
              properties: Json
              property_id: string
              receipt_sent: boolean
              reservation_code: string
              reservation_status: string
              total_revenue: number
            }[]
          }
      fn_get_all_cleaner_reservations: {
        Args: {
          end_date?: string
          property_ids?: string[]
          start_date?: string
        }
        Returns: {
          base_revenue: number
          check_in_date: string
          check_out_date: string
          checkin_time: string
          checkout_time: string
          cleaner_info: Json
          cleaner_user_id: string
          cleaning_allocation: string
          cleaning_fee: number
          cleaning_notes: string
          cleaning_payment_status: string
          cleaning_rating: number
          cleaning_status: string
          commission_amount: number
          created_at: string
          guest_name: string
          guest_phone: string
          id: string
          is_communicated: boolean
          net_revenue: number
          next_check_in_date: string
          next_checkin_time: string
          number_of_guests: number
          payment_date: string
          payment_status: string
          platform: string
          properties: Json
          property_id: string
          receipt_sent: boolean
          reservation_code: string
          reservation_status: string
          total_revenue: number
        }[]
      }
      fn_get_available_reservations: {
        Args: { cleaner_id: string }
        Returns: {
          base_revenue: number
          check_in_date: string
          check_out_date: string
          checkin_time: string
          checkout_time: string
          cleaner_user_id: string
          cleaning_allocation: string
          cleaning_fee: number
          cleaning_notes: string
          cleaning_payment_status: string
          cleaning_rating: number
          cleaning_status: string
          commission_amount: number
          created_at: string
          guest_name: string
          guest_phone: string
          id: string
          is_communicated: boolean
          net_revenue: number
          next_check_in_date: string
          next_checkin_time: string
          number_of_guests: number
          payment_date: string
          payment_status: string
          platform: string
          properties: Json
          property_id: string
          receipt_sent: boolean
          reservation_code: string
          reservation_status: string
          total_revenue: number
        }[]
      }
      fn_get_cleaner_reservations: {
        Args: { cleaner_id: string }
        Returns: {
          base_revenue: number
          check_in_date: string
          check_out_date: string
          checkin_time: string
          checkout_time: string
          cleaner_user_id: string
          cleaning_allocation: string
          cleaning_fee: number
          cleaning_notes: string
          cleaning_payment_status: string
          cleaning_rating: number
          cleaning_status: string
          commission_amount: number
          created_at: string
          guest_name: string
          guest_phone: string
          id: string
          is_communicated: boolean
          net_revenue: number
          next_check_in_date: string
          next_checkin_time: string
          number_of_guests: number
          payment_date: string
          payment_status: string
          platform: string
          properties: Json
          property_id: string
          receipt_sent: boolean
          reservation_code: string
          reservation_status: string
          total_revenue: number
        }[]
      }
      fn_get_cleaner_reservations_for_payment: {
        Args: {
          end_date?: string
          property_ids?: string[]
          start_date?: string
        }
        Returns: {
          base_revenue: number
          check_in_date: string
          check_out_date: string
          checkin_time: string
          checkout_time: string
          cleaner_info: Json
          cleaner_user_id: string
          cleaning_allocation: string
          cleaning_fee: number
          cleaning_notes: string
          cleaning_payment_status: string
          cleaning_rating: number
          cleaning_status: string
          commission_amount: number
          created_at: string
          guest_name: string
          guest_phone: string
          id: string
          is_communicated: boolean
          net_revenue: number
          next_check_in_date: string
          next_checkin_time: string
          number_of_guests: number
          payment_date: string
          payment_status: string
          platform: string
          properties: Json
          property_id: string
          receipt_sent: boolean
          reservation_code: string
          reservation_status: string
          total_revenue: number
        }[]
      }
      fn_get_cleaners_for_properties: {
        Args: { property_ids?: string[] }
        Returns: {
          email: string
          full_name: string
          id: string
          is_active: boolean
          phone: string
          user_id: string
        }[]
      }
      fn_get_property_cleaners_for_user: {
        Args: { p_property_id: string }
        Returns: {
          email: string
          full_name: string
          id: string
          is_active: boolean
          phone: string
          user_id: string
        }[]
      }
      fn_toggle_cleaning_status: {
        Args: { p_reservation_id: string }
        Returns: string
      }
      get_current_user_role: { Args: never; Returns: string }
      get_my_properties_count: { Args: never; Returns: number }
      master_reassign_cleaning: {
        Args: { new_cleaner_id: string; reservation_id: string }
        Returns: string
      }
      master_unassign_cleaning: {
        Args: { reservation_id: string }
        Returns: string
      }
      reassign_cleaning_with_permissions: {
        Args: { new_cleaner_id: string; reservation_id: string }
        Returns: string
      }
      sync_user_can_manage_property: {
        Args: { p_property_id: string }
        Returns: boolean
      }
      sync_user_can_read_property: {
        Args: { p_property_id: string }
        Returns: boolean
      }
      unassign_cleaning_with_permissions: {
        Args: { reservation_id: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
