/**
 * src/lib/supabase/database.types.ts
 *
 * Tipos TypeScript gerados para o esquema do banco de dados Supabase.
 *
 * ⚠️  Em produção, estes tipos devem ser gerados automaticamente via CLI:
 *     npx supabase gen types typescript --project-id SEU_PROJETO_ID > src/lib/supabase/database.types.ts
 *
 * Os tipos aqui definidos manualmente refletem o schema.sql e garantem
 * type-safety nas queries ao Supabase.
 */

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
      profiles: {
        Row: {
          id: string
          email: string
          nome: string
          avatar_url: string | null
          status_assinatura: 'gratuito' | 'premium' | 'cancelado' | 'expirado'
          data_expiracao: string | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          nome: string
          avatar_url?: string | null
          status_assinatura?: 'gratuito' | 'premium' | 'cancelado' | 'expirado'
          data_expiracao?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          nome?: string
          avatar_url?: string | null
          status_assinatura?: 'gratuito' | 'premium' | 'cancelado' | 'expirado'
          data_expiracao?: string | null
          created_at?: string
        }
      }
      questoes: {
        Row: {
          id: string
          ano: number
          materia: string
          enunciado: string
          imagem_url: string | null
          alt_a: string
          alt_b: string
          alt_c: string
          alt_d: string
          alt_e: string
          correta: 'A' | 'B' | 'C' | 'D' | 'E'
          explicacao: string | null
          created_at: string
        }
        Insert: {
          id?: string
          ano: number
          materia: string
          enunciado: string
          imagem_url?: string | null
          alt_a: string
          alt_b: string
          alt_c: string
          alt_d: string
          alt_e: string
          correta: 'A' | 'B' | 'C' | 'D' | 'E'
          explicacao?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          ano?: number
          materia?: string
          enunciado?: string
          imagem_url?: string | null
          alt_a?: string
          alt_b?: string
          alt_c?: string
          alt_d?: string
          alt_e?: string
          correta?: 'A' | 'B' | 'C' | 'D' | 'E'
          explicacao?: string | null
          created_at?: string
        }
      }
      simulados: {
        Row: {
          id: string
          usuario_id: string
          data: string
          questoes_ids: string[]
          respostas: Json
          acertos: number
          total: number
          created_at: string
        }
        Insert: {
          id?: string
          usuario_id: string
          data?: string
          questoes_ids: string[]
          respostas: Json
          acertos: number
          total: number
          created_at?: string
        }
        Update: {
          id?: string
          usuario_id?: string
          data?: string
          questoes_ids?: string[]
          respostas?: Json
          acertos?: number
          total?: number
          created_at?: string
        }
      }
      redacoes: {
        Row: {
          id: string
          usuario_id: string
          tema: string
          texto: string
          nota_total: number
          nota_c1: number
          nota_c2: number
          nota_c3: number
          nota_c4: number
          nota_c5: number
          feedback_ia: string
          highlights_json: Json
          created_at: string
        }
        Insert: {
          id?: string
          usuario_id: string
          tema: string
          texto: string
          nota_total: number
          nota_c1: number
          nota_c2: number
          nota_c3: number
          nota_c4: number
          nota_c5: number
          feedback_ia: string
          highlights_json: Json
          created_at?: string
        }
        Update: {
          id?: string
          usuario_id?: string
          tema?: string
          texto?: string
          nota_total?: number
          nota_c1?: number
          nota_c2?: number
          nota_c3?: number
          nota_c4?: number
          nota_c5?: number
          feedback_ia?: string
          highlights_json?: Json
          created_at?: string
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
      status_assinatura: 'gratuito' | 'premium' | 'cancelado' | 'expirado'
      alternativa: 'A' | 'B' | 'C' | 'D' | 'E'
    }
  }
}
