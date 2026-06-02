/**
 * src/app/api/redacao/temas/route.ts
 *
 * API Route — Retorna temas de redação disponíveis para prática.
 *
 * Método: GET
 * Query params: (nenhum por enquanto)
 *
 * Respostas:
 * - 200: Array de temas disponíveis
 * - 401: Não autenticado
 * - 500: Erro interno
 *
 * Nota: Os temas são hardcodados nesta versão inicial.
 * Em produção, devem ser migrados para uma tabela no Supabase
 * com RLS para controle de acesso premium/gratuito.
 */

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { errorResponse, successResponse } from '@/lib/utils'
import type { TemaRedacao } from '@/lib/types'

/**
 * Temas curados para prática — mistura de provas reais do ENEM
 * com temas contemporâneos relevantes para 2025/2026.
 */
const TEMAS: TemaRedacao[] = [
  {
    id: '1',
    ano: 2024,
    titulo: 'Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil',
    descricao: 'Reflita sobre a desigualdade de gênero no contexto do trabalho doméstico e de cuidado não remunerado, sua invisibilidade social e econômica, e possíveis políticas públicas para valorizar e redistribuir essas atividades.',
    ativo: true,
  },
  {
    id: '2',
    ano: 2023,
    titulo: 'Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil',
    descricao: 'Analise como o trabalho de cuidado (cuidar de filhos, idosos, doentes) realizado majoritariamente por mulheres é invisibilizado na sociedade e economia brasileira.',
    ativo: true,
  },
  {
    id: '3',
    ano: 2022,
    titulo: 'Desafios da educação de surdos no Brasil',
    descricao: 'Discuta os obstáculos enfrentados pela comunidade surda no acesso à educação de qualidade, considerando aspectos históricos, culturais, linguísticos e de políticas públicas inclusivas.',
    ativo: true,
  },
  {
    id: '4',
    ano: 2021,
    titulo: 'Invisibilidade e registro civil: existir para o Estado',
    descricao: 'Aborde o problema da ausência de documentação civil para parcelas da população brasileira e suas consequências para o exercício da cidadania e acesso a direitos fundamentais.',
    ativo: true,
  },
  {
    id: '5',
    ano: 2020,
    titulo: 'O estigma associado às doenças mentais na sociedade brasileira',
    descricao: 'Analise como o preconceito e a desinformação sobre transtornos mentais afetam a vida dos indivíduos, o acesso ao tratamento e as relações sociais no Brasil.',
    ativo: true,
  },
  {
    id: '6',
    ano: null,
    titulo: 'Impactos da inteligência artificial no mercado de trabalho',
    descricao: 'Discuta como a automação e a IA estão transformando o mercado de trabalho, os desafios para trabalhadores de diferentes setores e possíveis soluções para garantir a inclusão produtiva.',
    ativo: true,
  },
  {
    id: '7',
    ano: null,
    titulo: 'Desafios da segurança alimentar no Brasil contemporâneo',
    descricao: 'Reflita sobre o paradoxo da fome em um país com grande potencial agrícola, considerando desigualdade social, desperdício de alimentos e políticas de combate à insegurança alimentar.',
    ativo: true,
  },
  {
    id: '8',
    ano: null,
    titulo: 'Desinformação e democracia na era digital',
    descricao: 'Analise como a proliferação de fake news e desinformação nas redes sociais impacta a qualidade da democracia brasileira e proponha mecanismos de enfrentamento.',
    ativo: true,
  },
]

export async function GET(request: NextRequest) {
  // Suprime aviso de parâmetro não usado
  void request

  try {
    // Verifica autenticação
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return errorResponse('Autenticação necessária', 401)
    }

    // Retorna apenas temas ativos
    const temasAtivos = TEMAS.filter((t) => t.ativo)

    return successResponse(
      temasAtivos,
      200,
      `${temasAtivos.length} temas disponíveis`
    )
  } catch (err) {
    console.error('[redacao/temas] Erro inesperado:', err)
    return errorResponse('Erro interno do servidor', 500)
  }
}
