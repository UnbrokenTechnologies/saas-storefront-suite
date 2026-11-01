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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          city: string | null
          country: string
          created_at: string
          customer_id: string
          full_name: string | null
          id: string
          is_default: boolean
          label: string | null
          line1: string | null
          line2: string | null
          phone: string | null
          pincode: string | null
          state: string | null
          tenant_id: string
        }
        Insert: {
          city?: string | null
          country?: string
          created_at?: string
          customer_id: string
          full_name?: string | null
          id?: string
          is_default?: boolean
          label?: string | null
          line1?: string | null
          line2?: string | null
          phone?: string | null
          pincode?: string | null
          state?: string | null
          tenant_id: string
        }
        Update: {
          city?: string | null
          country?: string
          created_at?: string
          customer_id?: string
          full_name?: string | null
          id?: string
          is_default?: boolean
          label?: string | null
          line1?: string | null
          line2?: string | null
          phone?: string | null
          pincode?: string | null
          state?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "addresses_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity: string | null
          entity_id: string | null
          id: string
          ip: string | null
          new_data: Json | null
          old_data: Json | null
          tenant_id: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          entity?: string | null
          entity_id?: string | null
          id?: string
          ip?: string | null
          new_data?: Json | null
          old_data?: Json | null
          tenant_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity?: string | null
          entity_id?: string | null
          id?: string
          ip?: string | null
          new_data?: Json | null
          old_data?: Json | null
          tenant_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          address: string | null
          created_at: string
          id: string
          is_active: boolean
          manager_name: string | null
          name: string
          phone: string | null
          tenant_id: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          manager_name?: string | null
          name: string
          phone?: string | null
          tenant_id: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          manager_name?: string | null
          name?: string
          phone?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "branches_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          logo_url: string | null
          name: string
          slug: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          slug: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          slug?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brands_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          category_ids: string[]
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          first_order_only: boolean
          free_shipping: boolean
          id: string
          is_active: boolean
          max_discount: number | null
          min_purchase: number
          per_customer_limit: number | null
          product_ids: string[]
          starts_at: string | null
          tenant_id: string
          usage_limit: number | null
          used_count: number
        }
        Insert: {
          category_ids?: string[]
          code: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          first_order_only?: boolean
          free_shipping?: boolean
          id?: string
          is_active?: boolean
          max_discount?: number | null
          min_purchase?: number
          per_customer_limit?: number | null
          product_ids?: string[]
          starts_at?: string | null
          tenant_id: string
          usage_limit?: number | null
          used_count?: number
        }
        Update: {
          category_ids?: string[]
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          first_order_only?: boolean
          free_shipping?: boolean
          id?: string
          is_active?: boolean
          max_discount?: number | null
          min_purchase?: number
          per_customer_limit?: number | null
          product_ids?: string[]
          starts_at?: string | null
          tenant_id?: string
          usage_limit?: number | null
          used_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "coupons_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          created_at: string
          customer_group: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          loyalty_points: number
          phone: string | null
          referral_code: string | null
          referred_by: string | null
          tenant_id: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          customer_group?: string
          email?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          loyalty_points?: number
          phone?: string | null
          referral_code?: string | null
          referred_by?: string | null
          tenant_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          customer_group?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          loyalty_points?: number
          phone?: string | null
          referral_code?: string | null
          referred_by?: string | null
          tenant_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          movement_type: string
          note: string | null
          product_id: string
          quantity: number
          reference: string | null
          stock_after: number | null
          tenant_id: string
          variant_id: string | null
          warehouse_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          movement_type: string
          note?: string | null
          product_id: string
          quantity: number
          reference?: string | null
          stock_after?: number | null
          tenant_id: string
          variant_id?: string | null
          warehouse_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          movement_type?: string
          note?: string | null
          product_id?: string
          quantity?: number
          reference?: string | null
          stock_after?: number | null
          tenant_id?: string
          variant_id?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_transactions: {
        Row: {
          balance_after: number
          created_at: string
          customer_id: string
          id: string
          order_id: string | null
          points: number
          reason: string | null
          tenant_id: string
        }
        Insert: {
          balance_after: number
          created_at?: string
          customer_id: string
          id?: string
          order_id?: string | null
          points: number
          reason?: string | null
          tenant_id: string
        }
        Update: {
          balance_after?: number
          created_at?: string
          customer_id?: string
          id?: string
          order_id?: string | null
          points?: number
          reason?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          tenant_id: string | null
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          tenant_id?: string | null
          title: string
          type?: string
          user_id?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          tenant_id?: string | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          name: string
          order_id: string
          product_id: string | null
          quantity: number
          sku: string | null
          tax_amount: number
          tenant_id: string
          total: number
          unit_price: number
          variant_id: string | null
          vendor_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          order_id: string
          product_id?: string | null
          quantity?: number
          sku?: string | null
          tax_amount?: number
          tenant_id: string
          total?: number
          unit_price?: number
          variant_id?: string | null
          vendor_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          order_id?: string
          product_id?: string | null
          quantity?: number
          sku?: string | null
          tax_amount?: number
          tenant_id?: string
          total?: number
          unit_price?: number
          variant_id?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          billing_address: Json | null
          branch_id: string | null
          coupon_code: string | null
          courier: string | null
          created_at: string
          customer_id: string | null
          discount_total: number
          grand_total: number
          id: string
          notes: string | null
          order_number: string
          parent_order_id: string | null
          payment_method: string
          payment_reference: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          points_used: number
          shipping_address: Json | null
          shipping_total: number
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          tax_total: number
          tenant_id: string
          tracking_number: string | null
          updated_at: string
          vendor_id: string | null
          wallet_used: number
        }
        Insert: {
          billing_address?: Json | null
          branch_id?: string | null
          coupon_code?: string | null
          courier?: string | null
          created_at?: string
          customer_id?: string | null
          discount_total?: number
          grand_total?: number
          id?: string
          notes?: string | null
          order_number: string
          parent_order_id?: string | null
          payment_method?: string
          payment_reference?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          points_used?: number
          shipping_address?: Json | null
          shipping_total?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          tax_total?: number
          tenant_id: string
          tracking_number?: string | null
          updated_at?: string
          vendor_id?: string | null
          wallet_used?: number
        }
        Update: {
          billing_address?: Json | null
          branch_id?: string | null
          coupon_code?: string | null
          courier?: string | null
          created_at?: string
          customer_id?: string | null
          discount_total?: number
          grand_total?: number
          id?: string
          notes?: string | null
          order_number?: string
          parent_order_id?: string | null
          payment_method?: string
          payment_reference?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          points_used?: number
          shipping_address?: Json | null
          shipping_total?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          tax_total?: number
          tenant_id?: string
          tracking_number?: string | null
          updated_at?: string
          vendor_id?: string | null
          wallet_used?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_parent_order_id_fkey"
            columns: ["parent_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      product_variants: {
        Row: {
          attributes: Json
          created_at: string
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          price: number | null
          product_id: string
          sku: string | null
          stock: number
          tenant_id: string
        }
        Insert: {
          attributes?: Json
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          price?: number | null
          product_id: string
          sku?: string | null
          stock?: number
          tenant_id: string
        }
        Update: {
          attributes?: Json
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          price?: number | null
          product_id?: string
          sku?: string | null
          stock?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variants_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          approval_status: string
          barcode: string | null
          brand_id: string | null
          category_id: string | null
          created_at: string
          description: string | null
          dimensions: Json | null
          hsn_code: string | null
          id: string
          images: string[]
          is_active: boolean
          is_featured: boolean
          low_stock_threshold: number
          name: string
          purchase_price: number | null
          regular_price: number
          sale_price: number | null
          seo_description: string | null
          seo_title: string | null
          short_description: string | null
          sku: string | null
          slug: string
          stock: number
          tags: string[]
          tax_rate: number
          tenant_id: string
          updated_at: string
          vendor_id: string | null
          weight: number | null
        }
        Insert: {
          approval_status?: string
          barcode?: string | null
          brand_id?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          dimensions?: Json | null
          hsn_code?: string | null
          id?: string
          images?: string[]
          is_active?: boolean
          is_featured?: boolean
          low_stock_threshold?: number
          name: string
          purchase_price?: number | null
          regular_price?: number
          sale_price?: number | null
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string | null
          sku?: string | null
          slug: string
          stock?: number
          tags?: string[]
          tax_rate?: number
          tenant_id: string
          updated_at?: string
          vendor_id?: string | null
          weight?: number | null
        }
        Update: {
          approval_status?: string
          barcode?: string | null
          brand_id?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          dimensions?: Json | null
          hsn_code?: string | null
          id?: string
          images?: string[]
          is_active?: boolean
          is_featured?: boolean
          low_stock_threshold?: number
          name?: string
          purchase_price?: number | null
          regular_price?: number
          sale_price?: number | null
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string | null
          sku?: string | null
          slug?: string
          stock?: number
          tags?: string[]
          tax_rate?: number
          tenant_id?: string
          updated_at?: string
          vendor_id?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      return_requests: {
        Row: {
          comments: string | null
          customer_id: string | null
          id: string
          images: string[]
          order_id: string
          order_item_id: string | null
          reason: string
          refund_amount: number | null
          requested_at: string
          status: Database["public"]["Enums"]["return_status"]
          tenant_id: string
          updated_at: string
        }
        Insert: {
          comments?: string | null
          customer_id?: string | null
          id?: string
          images?: string[]
          order_id: string
          order_item_id?: string | null
          reason: string
          refund_amount?: number | null
          requested_at?: string
          status?: Database["public"]["Enums"]["return_status"]
          tenant_id: string
          updated_at?: string
        }
        Update: {
          comments?: string | null
          customer_id?: string | null
          id?: string
          images?: string[]
          order_id?: string
          order_item_id?: string | null
          reason?: string
          refund_amount?: number | null
          requested_at?: string
          status?: Database["public"]["Enums"]["return_status"]
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "return_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_requests_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      store_settings: {
        Row: {
          contact: Json
          footer_text: string | null
          hero: Json
          homepage_sections: Json
          loyalty_config: Json
          policies: Json
          primary_color: string
          secondary_color: string
          seo: Json
          social_links: Json
          tenant_id: string
          updated_at: string
        }
        Insert: {
          contact?: Json
          footer_text?: string | null
          hero?: Json
          homepage_sections?: Json
          loyalty_config?: Json
          policies?: Json
          primary_color?: string
          secondary_color?: string
          seo?: Json
          social_links?: Json
          tenant_id: string
          updated_at?: string
        }
        Update: {
          contact?: Json
          footer_text?: string | null
          hero?: Json
          homepage_sections?: Json
          loyalty_config?: Json
          policies?: Json
          primary_color?: string
          secondary_color?: string
          seo?: Json
          social_links?: Json
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          branch_limit: number | null
          code: string
          contact_sales: boolean
          created_at: string
          customer_limit: number | null
          features: Json
          id: string
          is_active: boolean
          is_recommended: boolean
          monthly_price: number
          name: string
          product_limit: number | null
          sort_order: number
          staff_limit: number | null
          store_limit: number
          tagline: string | null
          updated_at: string
          vendor_limit: number | null
          warehouse_limit: number | null
        }
        Insert: {
          branch_limit?: number | null
          code: string
          contact_sales?: boolean
          created_at?: string
          customer_limit?: number | null
          features?: Json
          id?: string
          is_active?: boolean
          is_recommended?: boolean
          monthly_price?: number
          name: string
          product_limit?: number | null
          sort_order?: number
          staff_limit?: number | null
          store_limit?: number
          tagline?: string | null
          updated_at?: string
          vendor_limit?: number | null
          warehouse_limit?: number | null
        }
        Update: {
          branch_limit?: number | null
          code?: string
          contact_sales?: boolean
          created_at?: string
          customer_limit?: number | null
          features?: Json
          id?: string
          is_active?: boolean
          is_recommended?: boolean
          monthly_price?: number
          name?: string
          product_limit?: number | null
          sort_order?: number
          staff_limit?: number | null
          store_limit?: number
          tagline?: string | null
          updated_at?: string
          vendor_limit?: number | null
          warehouse_limit?: number | null
        }
        Relationships: []
      }
      tenant_subscriptions: {
        Row: {
          auto_renew: boolean
          created_at: string
          expires_at: string
          feature_overrides: Json
          id: string
          limit_overrides: Json
          next_billing_date: string | null
          payment_provider: string | null
          payment_reference: string | null
          plan_id: string
          started_at: string
          status: Database["public"]["Enums"]["subscription_status"]
          tenant_id: string
          updated_at: string
        }
        Insert: {
          auto_renew?: boolean
          created_at?: string
          expires_at?: string
          feature_overrides?: Json
          id?: string
          limit_overrides?: Json
          next_billing_date?: string | null
          payment_provider?: string | null
          payment_reference?: string | null
          plan_id: string
          started_at?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          tenant_id: string
          updated_at?: string
        }
        Update: {
          auto_renew?: boolean
          created_at?: string
          expires_at?: string
          feature_overrides?: Json
          id?: string
          limit_overrides?: Json
          next_billing_date?: string | null
          payment_provider?: string | null
          payment_reference?: string | null
          plan_id?: string
          started_at?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_subscriptions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_users: {
        Row: {
          branch_id: string | null
          created_at: string
          id: string
          is_active: boolean
          permissions: string[]
          role: Database["public"]["Enums"]["staff_role"]
          tenant_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          branch_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          permissions?: string[]
          role?: Database["public"]["Enums"]["staff_role"]
          tenant_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          branch_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          permissions?: string[]
          role?: Database["public"]["Enums"]["staff_role"]
          tenant_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_users_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          address: string | null
          business_name: string
          created_at: string
          custom_domain: string | null
          email: string | null
          favicon_url: string | null
          gstin: string | null
          id: string
          logo_url: string | null
          owner_id: string
          phone: string | null
          slug: string
          status: Database["public"]["Enums"]["tenant_status"]
          updated_at: string
        }
        Insert: {
          address?: string | null
          business_name: string
          created_at?: string
          custom_domain?: string | null
          email?: string | null
          favicon_url?: string | null
          gstin?: string | null
          id?: string
          logo_url?: string | null
          owner_id: string
          phone?: string | null
          slug: string
          status?: Database["public"]["Enums"]["tenant_status"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          business_name?: string
          created_at?: string
          custom_domain?: string | null
          email?: string | null
          favicon_url?: string | null
          gstin?: string | null
          id?: string
          logo_url?: string | null
          owner_id?: string
          phone?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["tenant_status"]
          updated_at?: string
        }
        Relationships: []
      }
      vendor_ledger: {
        Row: {
          balance_after: number
          commission_amount: number
          commission_rate: number
          created_at: string
          entry_type: string
          gross_amount: number
          id: string
          net_amount: number
          note: string | null
          order_id: string | null
          tenant_id: string
          vendor_id: string
        }
        Insert: {
          balance_after?: number
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          entry_type: string
          gross_amount?: number
          id?: string
          net_amount?: number
          note?: string | null
          order_id?: string | null
          tenant_id: string
          vendor_id: string
        }
        Update: {
          balance_after?: number
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          entry_type?: string
          gross_amount?: number
          id?: string
          net_amount?: number
          note?: string | null
          order_id?: string | null
          tenant_id?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_ledger_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_ledger_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_ledger_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_wallets: {
        Row: {
          balance: number
          created_at: string
          id: string
          lifetime_earnings: number
          tenant_id: string
          vendor_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          id?: string
          lifetime_earnings?: number
          tenant_id: string
          vendor_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          id?: string
          lifetime_earnings?: number
          tenant_id?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_wallets_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_wallets_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: true
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_withdrawals: {
        Row: {
          account_details: string | null
          admin_note: string | null
          amount: number
          created_at: string
          id: string
          method: string | null
          processed_at: string | null
          status: string
          tenant_id: string
          vendor_id: string
        }
        Insert: {
          account_details?: string | null
          admin_note?: string | null
          amount: number
          created_at?: string
          id?: string
          method?: string | null
          processed_at?: string | null
          status?: string
          tenant_id: string
          vendor_id: string
        }
        Update: {
          account_details?: string | null
          admin_note?: string | null
          amount?: number
          created_at?: string
          id?: string
          method?: string | null
          processed_at?: string | null
          status?: string
          tenant_id?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_withdrawals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_withdrawals_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors: {
        Row: {
          address: string | null
          bank_account: string | null
          banner_url: string | null
          business_name: string
          commission_rate: number
          created_at: string
          documents: Json
          email: string | null
          gst: string | null
          id: string
          ifsc: string | null
          logo_url: string | null
          owner_name: string | null
          pan: string | null
          phone: string | null
          slug: string
          status: Database["public"]["Enums"]["vendor_status"]
          tenant_id: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address?: string | null
          bank_account?: string | null
          banner_url?: string | null
          business_name: string
          commission_rate?: number
          created_at?: string
          documents?: Json
          email?: string | null
          gst?: string | null
          id?: string
          ifsc?: string | null
          logo_url?: string | null
          owner_name?: string | null
          pan?: string | null
          phone?: string | null
          slug: string
          status?: Database["public"]["Enums"]["vendor_status"]
          tenant_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          bank_account?: string | null
          banner_url?: string | null
          business_name?: string
          commission_rate?: number
          created_at?: string
          documents?: Json
          email?: string | null
          gst?: string | null
          id?: string
          ifsc?: string | null
          logo_url?: string | null
          owner_name?: string | null
          pan?: string | null
          phone?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["vendor_status"]
          tenant_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendors_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          id: string
          note: string | null
          reference: string | null
          tenant_id: string
          type: Database["public"]["Enums"]["wallet_txn_type"]
          wallet_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          id?: string
          note?: string | null
          reference?: string | null
          tenant_id: string
          type: Database["public"]["Enums"]["wallet_txn_type"]
          wallet_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          id?: string
          note?: string | null
          reference?: string | null
          tenant_id?: string
          type?: Database["public"]["Enums"]["wallet_txn_type"]
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance: number
          created_at: string
          customer_id: string
          id: string
          tenant_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          customer_id: string
          id?: string
          tenant_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          customer_id?: string
          id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallets_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouses: {
        Row: {
          address: string | null
          branch_id: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          address?: string | null
          branch_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          address?: string | null
          branch_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "warehouses_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouses_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_tenant_with_trial: {
        Args: { _business_name: string; _plan_code?: string; _slug: string }
        Returns: string
      }
      get_current_tenant_id: { Args: never; Returns: string }
      has_tenant_role: {
        Args: {
          _roles: Database["public"]["Enums"]["staff_role"][]
          _tenant_id: string
        }
        Returns: boolean
      }
      is_my_customer: { Args: { _customer_id: string }; Returns: boolean }
      is_my_vendor: { Args: { _vendor_id: string }; Returns: boolean }
      is_super_admin: { Args: never; Returns: boolean }
      is_tenant_member: { Args: { _tenant_id: string }; Returns: boolean }
      tenant_active_plan: {
        Args: { _tenant_id: string }
        Returns: {
          branch_limit: number | null
          code: string
          contact_sales: boolean
          created_at: string
          customer_limit: number | null
          features: Json
          id: string
          is_active: boolean
          is_recommended: boolean
          monthly_price: number
          name: string
          product_limit: number | null
          sort_order: number
          staff_limit: number | null
          store_limit: number
          tagline: string | null
          updated_at: string
          vendor_limit: number | null
          warehouse_limit: number | null
        }
        SetofOptions: {
          from: "*"
          to: "subscription_plans"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      tenant_has_feature: {
        Args: { _feature: string; _tenant_id: string }
        Returns: boolean
      }
      tenant_limit: {
        Args: { _key: string; _tenant_id: string }
        Returns: number
      }
      tenant_subscription_active: {
        Args: { _tenant_id: string }
        Returns: boolean
      }
    }
    Enums: {
      order_status:
        | "pending"
        | "confirmed"
        | "processing"
        | "packed"
        | "shipped"
        | "out_for_delivery"
        | "delivered"
        | "cancelled"
        | "return_requested"
        | "returned"
        | "refund_pending"
        | "refunded"
      payment_status:
        | "unpaid"
        | "paid"
        | "failed"
        | "refunded"
        | "partially_refunded"
      return_status:
        | "requested"
        | "approved"
        | "rejected"
        | "pickup_scheduled"
        | "received"
        | "refund_processing"
        | "refunded"
      staff_role:
        | "owner"
        | "admin"
        | "store_manager"
        | "order_manager"
        | "inventory_manager"
        | "accountant"
        | "marketing"
        | "support"
        | "custom"
      subscription_status:
        | "trial"
        | "active"
        | "past_due"
        | "cancelled"
        | "expired"
        | "suspended"
      tenant_status: "active" | "suspended" | "pending" | "cancelled"
      vendor_status: "pending" | "approved" | "rejected" | "suspended"
      wallet_txn_type:
        | "credit"
        | "debit"
        | "cashback"
        | "refund"
        | "referral"
        | "adjustment"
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
      order_status: [
        "pending",
        "confirmed",
        "processing",
        "packed",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "return_requested",
        "returned",
        "refund_pending",
        "refunded",
      ],
      payment_status: [
        "unpaid",
        "paid",
        "failed",
        "refunded",
        "partially_refunded",
      ],
      return_status: [
        "requested",
        "approved",
        "rejected",
        "pickup_scheduled",
        "received",
        "refund_processing",
        "refunded",
      ],
      staff_role: [
        "owner",
        "admin",
        "store_manager",
        "order_manager",
        "inventory_manager",
        "accountant",
        "marketing",
        "support",
        "custom",
      ],
      subscription_status: [
        "trial",
        "active",
        "past_due",
        "cancelled",
        "expired",
        "suspended",
      ],
      tenant_status: ["active", "suspended", "pending", "cancelled"],
      vendor_status: ["pending", "approved", "rejected", "suspended"],
      wallet_txn_type: [
        "credit",
        "debit",
        "cashback",
        "refund",
        "referral",
        "adjustment",
      ],
    },
  },
} as const
