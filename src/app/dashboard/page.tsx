'use client';

/**
 * Dashboard do AprovaENEM — Ambiente de Estudo
 * - Design imersivo para foco nos estudos
 * - Dados reais do Supabase
 * - Timer Pomodoro embutido
 * - Seção de música para estudar (Spotify — futuro)
 * - Logout funcional
 * - Avatar com upload de foto de perfil
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import './dashboard.css';

const TEMAS_DESTAQUE = [
  { area: 'mat', badge: 'MAT', nome: 'Funções e Gráficos', freq: 'Alta frequência' },
  { area: 'hum', badge: 'HUM', nome: 'Golpe Militar e Redemocratização', freq: 'Alta frequência' },
  { area: 'nat', badge: 'NAT', nome: 'Genética e Biotecnologia', freq: 'Muito cobrado' },
  { area: 'lin', badge: 'LIN', nome: 'Figuras de Linguagem', freq: 'Alta frequência' },
  { area: 'mat', badge: 'MAT', nome: 'Estatística e Probabilidade', freq: 'Muito cobrado' },
  { area: 'nat', badge: 'NAT', nome: 'Física Moderna', freq: 'Alta frequência' },
];

type NavKey = 'inicio' | 'simulados' | 'redacao' | 'musica';

interface UserProfile {
  nome: string;
  email: string;
  status_assinatura: string;
  avatar_url: string | null;
}

interface DashboardStats {
  mediaSimulados: string;
  ultimaRedacao: string;
  questoesResolvidas: number;
  horasFoco: string;
}

// Pomodoro Timer
function PomodoroTimer() {
  const [modo, setModo] = useState<'foco' | 'pausa'>('foco');
  const [segundos, setSegundos] = useState(25 * 60);
  const [ativo, setAtivo] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const DURACAO = { foco: 25 * 60, pausa: 5 * 60 };

  useEffect(() => {
    if (ativo) {
      intervalRef.current = setInterval(() => {
        setSegundos((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current!);
            setAtivo(false);
            const proximo = modo === 'foco' ? 'pausa' : 'foco';
            setModo(proximo);
            setSegundos(DURACAO[proximo]);
            return DURACAO[proximo];
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current!);
    }
    return () => clearInterval(intervalRef.current!);
  }, [ativo, modo]);

  const resetar = () => {
    setAtivo(false);
    setSegundos(DURACAO[modo]);
  };

  const trocarModo = (m: 'foco' | 'pausa') => {
    setAtivo(false);
    setModo(m);
    setSegundos(DURACAO[m]);
  };

  const min = Math.floor(segundos / 60).toString().padStart(2, '0');
  const seg = (segundos % 60).toString().padStart(2, '0');
  const progresso = ((DURACAO[modo] - segundos) / DURACAO[modo]) * 100;

  return (
    <div className="pomodoro-card">
      <div className="pomodoro-header">
        <span className="pomodoro-title">Temporizador de Estudo</span>
        <div className="pomodoro-modos">
          <button
            className={`modo-btn ${modo === 'foco' ? 'active' : ''}`}
            onClick={() => trocarModo('foco')}
          >
            Foco
          </button>
          <button
            className={`modo-btn ${modo === 'pausa' ? 'active' : ''}`}
            onClick={() => trocarModo('pausa')}
          >
            Pausa
          </button>
        </div>
      </div>

      <div className="pomodoro-circle-wrap">
        <svg className="pomodoro-svg" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" className="pomodoro-track" />
          <circle
            cx="60" cy="60" r="54"
            className="pomodoro-progress"
            style={{
              strokeDasharray: `${2 * Math.PI * 54}`,
              strokeDashoffset: `${2 * Math.PI * 54 * (1 - progresso / 100)}`,
            }}
          />
        </svg>
        <div className="pomodoro-time-display">
          <span className="pomodoro-time">{min}:{seg}</span>
          <span className="pomodoro-mode-label">{modo === 'foco' ? '🎯 Foco' : '☕ Pausa'}</span>
        </div>
      </div>

      <div className="pomodoro-controls">
        <button className="pomo-ctrl-btn" onClick={resetar}>↺</button>
        <button
          className={`pomo-play-btn ${ativo ? 'pausado' : ''}`}
          onClick={() => setAtivo(!ativo)}
        >
          {ativo ? '⏸ Pausar' : '▶ Iniciar'}
        </button>
      </div>
    </div>
  );
}

// Seção de Música para Estudar (YouTube Lo-Fi Player)
function MusicaEstudo() {
  return (
    <div className="musica-card">
      <div className="musica-header">
        <span className="musica-title">Música para Estudar</span>
        <span className="musica-badge musica-badge-live">● AO VIVO</span>
      </div>
      <div className="musica-player-body">
        <div className="youtube-player-wrapper">
          <iframe
            src="https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=0&rel=0&modestbranding=1"
            title="Lofi Girl — beats to relax/study to"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <p className="musica-player-desc">
          🎧 Lo-Fi Girl — beats para relaxar e estudar
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();

  const [activeNav, setActiveNav] = useState<NavKey>('inicio');
  const [usuario, setUsuario] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    mediaSimulados: '--',
    ultimaRedacao: '--',
    questoesResolvidas: 0,
    horasFoco: '--',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const agora = new Date();
  const dataFormatada = agora.toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  const saudacao = () => {
    const h = agora.getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  // Buscar estatísticas reais do Supabase
  const carregarStats = useCallback(async (uid: string) => {
    try {
      // 1) Questões resolvidas — soma de 'total' em todos os simulados do usuário
      const { data: simulados } = await supabase
        .from('simulados')
        .select('acertos, total')
        .eq('usuario_id', uid);

      let questoesResolvidas = 0;
      let mediaSimulados = '--';

      if (simulados && simulados.length > 0) {
        questoesResolvidas = simulados.reduce((acc, s) => acc + (s.total || 0), 0);

        // Média de acertos/total em porcentagem convertida p/ escala 0-1000
        const somaAcertos = simulados.reduce((acc, s) => acc + (s.acertos || 0), 0);
        const somaTotal = simulados.reduce((acc, s) => acc + (s.total || 0), 0);
        if (somaTotal > 0) {
          const media = Math.round((somaAcertos / somaTotal) * 1000);
          mediaSimulados = `${media}`;
        }
      }

      // 2) Última redação — nota da redação mais recente
      let ultimaRedacao = '--';
      const { data: redacao } = await supabase
        .from('redacoes')
        .select('nota_total')
        .eq('usuario_id', uid)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (redacao && redacao.nota_total != null) {
        ultimaRedacao = `${redacao.nota_total}`;
      }

      setStats({
        mediaSimulados,
        ultimaRedacao,
        questoesResolvidas,
        horasFoco: '--',
      });
    } catch {
      // Se der erro, mantém tudo como '--' / 0
      setStats({
        mediaSimulados: '--',
        ultimaRedacao: '--',
        questoesResolvidas: 0,
        horasFoco: '--',
      });
    }
  }, [supabase]);

  useEffect(() => {
    async function carregar() {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) { router.replace('/login'); return; }

      setUserId(user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('nome, status_assinatura, avatar_url')
        .eq('id', user.id)
        .single();

      setUsuario({
        nome: (profile as any)?.nome || user.email?.split('@')[0] || 'Estudante',
        email: user.email || '',
        status_assinatura: (profile as any)?.status_assinatura || 'gratuito',
        avatar_url: (profile as any)?.avatar_url || null,
      });

      // Carregar stats reais
      await carregarStats(user.id);

      setLoading(false);
    }
    carregar();
  }, []);

  // Upload de avatar
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    // Validar tipo e tamanho
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      alert('Formato inválido. Use JPG, PNG, WebP ou GIF.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert('Imagem muito grande. Máximo 2MB.');
      return;
    }

    setAvatarUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${userId}/avatar.${fileExt}`;

      // Upload para o bucket 'avatars'
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        console.error('Erro upload:', uploadError);
        alert('Erro ao enviar foto. Tente novamente.');
        return;
      }

      // Gerar URL pública
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const publicUrl = urlData?.publicUrl;
      if (!publicUrl) {
        alert('Erro ao gerar URL da foto.');
        return;
      }

      // Adicionar timestamp para cache-busting
      const avatarUrl = `${publicUrl}?t=${Date.now()}`;

      // Salvar URL no perfil
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', userId);

      if (updateError) {
        console.error('Erro ao atualizar perfil:', updateError);
        alert('Foto enviada, mas erro ao salvar no perfil.');
        return;
      }

      // Atualizar estado local
      setUsuario(prev => prev ? { ...prev, avatar_url: avatarUrl } : prev);
    } catch (err) {
      console.error('Erro inesperado:', err);
      alert('Erro inesperado. Tente novamente.');
    } finally {
      setAvatarUploading(false);
      // Limpar input para permitir novo upload do mesmo arquivo
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      await supabase.auth.signOut();
    } finally {
      router.replace('/login');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-root" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="loading-spinner">
          <div className="spinner-ring"></div>
          <p style={{ color: 'var(--text-main)', marginTop: '1rem', fontSize: '0.9rem' }}>
            Carregando seu ambiente de estudo...
          </p>
        </div>
      </div>
    );
  }

  const primeiroNome = usuario?.nome?.split(' ')[0] || 'Estudante';
  const iniciais = usuario?.nome?.split(' ').map(n => n[0]).slice(0, 2).join('') || 'ES';

  return (
    <div className={`dashboard-root ${sidebarOpen ? 'sidebar-open' : ''}`}>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ---- Barra Lateral ---- */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          Aprova<span>ENEM</span>
        </div>

        <div className="sidebar-profile">
          {/* Avatar com upload de foto */}
          <div
            className="avatar-wrapper"
            onClick={() => fileInputRef.current?.click()}
            title="Clique para alterar sua foto"
          >
            {usuario?.avatar_url ? (
              <img
                src={usuario.avatar_url}
                alt="Foto de perfil"
                className="avatar-photo"
              />
            ) : (
              <div className="avatar-initials">{iniciais}</div>
            )}
            <div className={`avatar-edit-badge ${avatarUploading ? 'uploading' : ''}`}>
              {avatarUploading ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" strokeDasharray="31.4" strokeDashoffset="10">
                    <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite" />
                  </circle>
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                </svg>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="avatar-file-input"
              onChange={handleAvatarUpload}
              disabled={avatarUploading}
            />
          </div>
          {editingName ? (
            <form className="name-edit-form" onSubmit={async (e) => {
              e.preventDefault();
              if (!tempName.trim() || !userId) return;
              setSavingName(true);
              await supabase.from('profiles').update({ nome: tempName.trim() }).eq('id', userId);
              setUsuario(prev => prev ? { ...prev, nome: tempName.trim() } : prev);
              setEditingName(false);
              setSavingName(false);
            }}>
              <input
                ref={nameInputRef}
                className="name-edit-input"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={() => { if (!savingName) setEditingName(false); }}
                autoFocus
                maxLength={50}
                disabled={savingName}
              />
              <button type="submit" className="name-edit-save" disabled={savingName}>
                {savingName ? '...' : '✓'}
              </button>
            </form>
          ) : (
            <div
              className="sidebar-username editable"
              onClick={() => { setTempName(usuario?.nome || ''); setEditingName(true); }}
              title="Clique para editar seu nome"
            >
              {usuario?.nome}
              <svg className="name-edit-icon" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
              </svg>
            </div>
          )}
          <div className="sidebar-useremail">{usuario?.email}</div>
          <div className={`plano-badge ${usuario?.status_assinatura === 'premium' ? 'premium' : 'gratuito'}`}>
            {usuario?.status_assinatura === 'premium' ? '⭐ Premium' : 'Gratuito'}
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-btn ${activeNav === 'inicio' ? 'active' : ''}`}
            onClick={() => { setActiveNav('inicio'); setSidebarOpen(false); }}
          >
            <span className="nav-icon">⊞</span> Início
          </button>

          <Link href="/simulado" style={{ textDecoration: 'none' }}>
            <div className={`nav-btn ${activeNav === 'simulados' ? 'active' : ''}`}>
              <span className="nav-icon">📋</span> Simulados
            </div>
          </Link>

          <Link href="/redacao" style={{ textDecoration: 'none' }}>
            <div className={`nav-btn ${activeNav === 'redacao' ? 'active' : ''}`}>
              <span className="nav-icon">✏️</span> Redação
            </div>
          </Link>

          <button
            className={`nav-btn ${activeNav === 'musica' ? 'active' : ''}`}
            onClick={() => { setActiveNav('musica'); setSidebarOpen(false); }}
          >
            <span className="nav-icon">🎵</span>
            <span>Música</span>
          </button>

          <div className="sidebar-divider" />

          <button className="nav-btn nav-btn-logout" onClick={handleLogout} disabled={logoutLoading}>
            <span className="nav-icon">⎋</span>
            {logoutLoading ? 'Saindo...' : 'Sair'}
          </button>
        </nav>

        {/* Dica de estudo do dia */}
        <div className="sidebar-tip">
          <span className="tip-icon">💡</span>
          <p>Estudar em blocos de 25 minutos aumenta o foco em até 40%.</p>
        </div>
      </aside>

      {/* ---- Conteúdo Principal ---- */}
      <main className="main-content">

        {/* Topbar mobile */}
        <div className="topbar-mobile">
          <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
          <span className="topbar-logo">Aprova<span>ENEM</span></span>
        </div>

        {/* Cabeçalho */}
        <div className="dashboard-header">
          <div className="dashboard-greeting">
            <p className="greeting-date">{dataFormatada.charAt(0).toUpperCase() + dataFormatada.slice(1)}</p>
            <h1>{saudacao()}, {primeiroNome}! 👋</h1>
            <p className="greeting-sub">Pronto para mais um dia de estudos? Você está no caminho certo.</p>
          </div>
          <div className="header-actions">
            <div className="focus-indicator">
              <span className="focus-dot"></span>
              Modo Estudo
            </div>
          </div>
        </div>

        {/* Cards de Ação Rápida */}
        <div className="quick-actions">
          <Link href="/simulado" style={{ textDecoration: 'none' }}>
            <div className="action-card action-simulado">
              <div className="action-icon">📋</div>
              <div className="action-info">
                <strong>Iniciar Simulado</strong>
                <span>Questões reais do ENEM</span>
              </div>
              <div className="action-arrow">→</div>
            </div>
          </Link>

          <Link href="/redacao" style={{ textDecoration: 'none' }}>
            <div className="action-card action-redacao">
              <div className="action-icon">✏️</div>
              <div className="action-info">
                <strong>Enviar Redação</strong>
                <span>Feedback especializado</span>
              </div>
              <div className="action-arrow">→</div>
            </div>
          </Link>

          <div className="action-card action-musica" onClick={() => setActiveNav('musica')} style={{ cursor: 'pointer' }}>
            <div className="action-icon">🎵</div>
            <div className="action-info">
              <strong>Música para Estudar</strong>
              <span>Lo-Fi para concentração</span>
            </div>
            <div className="action-arrow">→</div>
          </div>
        </div>

        {/* Grid Principal */}
        <div className="study-grid">

          {/* Meu Desempenho — DADOS REAIS */}
          <div className="dashboard-section performance-section" style={{ gridColumn: '1 / -1' }}>
            <div className="section-title">
              <span className="section-dot"></span>
              Meu Desempenho
            </div>
            <div className="performance-stats">
               <div className="perf-card">
                  <span className="perf-label">Média em Simulados</span>
                  <span className="perf-value">
                    {stats.mediaSimulados === '--' ? '--' : <>{stats.mediaSimulados} <small>pts</small></>}
                  </span>
               </div>
               <div className="perf-card">
                  <span className="perf-label">Última Redação</span>
                  <span className="perf-value">
                    {stats.ultimaRedacao === '--' ? '--' : <>{stats.ultimaRedacao} <small>pts</small></>}
                  </span>
               </div>
               <div className="perf-card">
                  <span className="perf-label">Questões Resolvidas</span>
                  <span className="perf-value">{stats.questoesResolvidas}</span>
               </div>
               <div className="perf-card">
                  <span className="perf-label">Horas de Foco</span>
                  <span className="perf-value">{stats.horasFoco}</span>
               </div>
            </div>
          </div>

          {/* Pomodoro Timer */}
          <PomodoroTimer />

          {/* Temas em Destaque */}
          <div className="dashboard-section">
            <div className="section-title">
              <span className="section-dot"></span>
              Temas em Destaque — ENEM 2026
            </div>
            <div className="temas-list">
              {TEMAS_DESTAQUE.map((t, i) => (
                <div key={i} className="tema-item">
                  <span className={`tema-badge badge-${t.area}`}>{t.badge}</span>
                  <span className="tema-nome">{t.nome}</span>
                  <span className="tema-freq-dot">•</span>
                  <span className="tema-freq">{t.freq}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Seção de Música */}
          {activeNav === 'musica' ? (
            <MusicaEstudo />
          ) : (
            <div className="dashboard-section study-tip-card">
              <div className="section-title">
                <span className="section-dot"></span>
                Estratégia do Dia
              </div>
              <div className="study-tips">
                <div className="study-tip-item">
                  <span className="tip-num">1</span>
                  <div>
                    <strong>Técnica Pomodoro</strong>
                    <p>Use o temporizador ao lado: 25 min de foco, 5 de pausa. Faça 4 ciclos e tire uma pausa maior.</p>
                  </div>
                </div>
                <div className="study-tip-item">
                  <span className="tip-num">2</span>
                  <div>
                    <strong>Priorize os Temas Mais Cobrados</strong>
                    <p>Foco nos temas ao lado — eles representam mais de 60% das questões de cada edição.</p>
                  </div>
                </div>
                <div className="study-tip-item">
                  <span className="tip-num">3</span>
                  <div>
                    <strong>Treine a Redação Semanalmente</strong>
                    <p>A redação vale 1.000 pontos. Uma boa redação pode elevar sua nota geral em até 200 pts.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
