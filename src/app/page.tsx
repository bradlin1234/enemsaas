/**
 * Landing Page principal do AprovaENEM
 * Seções: Hero, Social Proof, Funcionalidades, Como Funciona, Preços, Footer
 */

import Image from "next/image";
import "./landing.css";

// Depoimentos com fotos reais geradas
const depoimentos = [
  {
    nome: "Mariana Souza",
    cidade: "São Paulo, SP",
    nota: "892 pts",
    foto: "/avatars/mariana.png",
    texto:
      "Os simulados me mostraram exatamente onde eu errava em Matemática. Em 3 meses, passei de 580 para 892 pontos e fui aprovada na USP.",
  },
  {
    nome: "Lucas Ferreira",
    cidade: "Fortaleza, CE",
    nota: "948 pts",
    foto: "/avatars/lucas.png",
    texto:
      "O feedback detalhado das minhas redações mudou tudo. Minha nota foi de 640 para 920 e consegui a bolsa que sempre sonhei.",
  },
  {
    nome: "Isabela Ramos",
    cidade: "Belo Horizonte, MG",
    nota: "876 pts",
    foto: "/avatars/isabela.png",
    texto:
      "Nunca pensei que estudar seria tão organizado. O guia de estudos personalizado foi um divisor de águas pra mim.",
  },
];

// Features da plataforma
const features = [
  {
    foto: "/features/simulado.png",
    titulo: "Simulados Inteligentes",
    descricao:
      "Mais de 4.000 questões organizadas por área do conhecimento, dificuldade e edição do ENEM. O sistema aprende seu nível e adapta os simulados automaticamente.",
    badge: "4.000+ questões",
  },
  {
    foto: "/features/redacao.png",
    titulo: "Correção de Redação com Professor Especializado",
    descricao:
      "Envie sua redação e receba uma análise detalhada nas 5 competências do ENEM, com sugestões de melhoria, nota estimada e orientações de professor especialista.",
    badge: "Feedback completo",
  },
  {
    foto: "/features/guia.png",
    titulo: "Guia de Estudos Personalizado",
    descricao:
      "Com base nos seus simulados, o sistema cria um cronograma semanal focado nos seus pontos fracos, maximizando seu tempo de estudo.",
    badge: "Personalizado para você",
  },
];

// Steps de como funciona
const steps = [
  {
    numero: "01",
    titulo: "Cadastre-se gratuitamente",
    descricao:
      "Crie sua conta em menos de 1 minuto. Sem cartão de crédito para começar.",
  },
  {
    numero: "02",
    titulo: "Faça seu diagnóstico",
    descricao:
      "Responda um simulado inicial de 20 questões para mapearmos suas forças e fraquezas.",
  },
  {
    numero: "03",
    titulo: "Receba seu plano de estudos",
    descricao:
      "O sistema gera seu cronograma personalizado e você começa a evoluir no dia seguinte.",
  },
];

export default function LandingPage() {
  return (
    <>
      {/* ===== HEADER (só aparece na landing) ===== */}
      <header className="site-header">
        <div className="container">
          <a href="/" className="logo">
            Aprova<span className="text-accent">ENEM</span>
          </a>
          <nav className="site-nav">
            <a href="#funcionalidades">Funcionalidades</a>
            <a href="#planos">Planos</a>
            <a href="#como-funciona">Como Funciona</a>
            <a href="/login">Entrar</a>
            <a href="/cadastro" className="btn-primary nav-cta">
              Assinar: R$ 17,99
            </a>
          </nav>
        </div>
      </header>

      {/* ===== HERO SECTION ===== */}
      <section className="hero">
        <div className="container hero-inner">
          {/* Badge de urgência */}
          <div className="hero-badge">
            <span className="badge-dot"></span>
            ENEM 2026: Inscrições em breve. Comece agora.
          </div>

          <h1 className="hero-headline">
            Sua aprovação no ENEM 2026
            <br />
            <span className="text-accent">começa aqui.</span>
          </h1>

          <p className="hero-sub">
            Simulados adaptativos, correção de redação e um plano de estudos
            personalizado para você. Mais de{" "}
            <strong>300 estudantes</strong> já conquistaram suas vagas com a gente.
          </p>

          <div className="cta-wrapper">
            <a href="/cadastro" className="btn-primary btn-hero">
              Começar agora por R$ 17,99/mês
            </a>
            <p className="hero-guarantee">
              Cancele quando quiser · Sem fidelidade · 1 dia grátis
            </p>
          </div>

          {/* Contador */}
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">300+</span>
              <span className="stat-label">Estudantes aprovados</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">4.000+</span>
              <span className="stat-label">Questões no banco</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">98%</span>
              <span className="stat-label">Taxa de satisfação</span>
            </div>
          </div>
        </div>

        <div className="hero-glow"></div>
      </section>

      {/* ===== SOCIAL PROOF ===== */}
      <section className="social-proof">
        <div className="container">
          <div className="section-label">Quem já passou pelo AprovaENEM</div>
          <h2 className="section-title">
            Estudantes que{" "}
            <span className="text-accent">conquistaram</span> sua aprovação
          </h2>

          <div className="depoimentos-grid">
            {depoimentos.map((d, i) => (
              <div key={i} className="glass-panel depoimento-card">
                <div className="depoimento-header">
                  <div className="depoimento-avatar-photo">
                    <Image
                      src={d.foto}
                      alt={`Foto de ${d.nome}`}
                      width={50}
                      height={50}
                      style={{ borderRadius: "50%", objectFit: "cover" }}
                    />
                  </div>
                  <div>
                    <strong className="depoimento-nome">{d.nome}</strong>
                    <span className="depoimento-cidade">{d.cidade}</span>
                  </div>
                  <span className="depoimento-nota">{d.nota}</span>
                </div>
                <p className="depoimento-texto">"{d.texto}"</p>
                <div className="depoimento-stars">★★★★★</div>
              </div>
            ))}
          </div>

          {/* Avatares empilhados com fotos */}
          <div className="aprovados-row">
            <div className="avatares-stack">
              {["/avatars/mariana.png", "/avatars/lucas.png", "/avatars/isabela.png"].map((src, i) => (
                <span key={i} className="avatar-circle avatar-photo">
                  <Image src={src} alt="Estudante aprovado" width={40} height={40} style={{ borderRadius: "50%", objectFit: "cover" }} />
                </span>
              ))}
              {["A", "B", "C"].map((l, i) => (
                <span key={`l${i}`} className="avatar-circle avatar-letter">{l}</span>
              ))}
            </div>
            <p className="aprovados-text">
              +300 estudantes aprovados em 2024 e 2025
            </p>
          </div>
        </div>
      </section>

      {/* ===== FUNCIONALIDADES ===== */}
      <section className="features" id="funcionalidades">
        <div className="container">
          <div className="section-label">O que você tem acesso</div>
          <h2 className="section-title">
            Tudo que você precisa para{" "}
            <span className="text-accent">passar no ENEM</span>
          </h2>

          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="glass-panel feature-card">
                <div className="feature-icon-wrapper">
                  <span className="feature-badge">{f.badge}</span>
                </div>
                <div className="feature-image-container">
                  <Image src={f.foto} alt={f.titulo} width={300} height={180} className="feature-image" />
                </div>
                <h3>{f.titulo}</h3>
                <p>{f.descricao}</p>
                <div className="feature-link">
                  Saiba mais <span>→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== COMO FUNCIONA ===== */}
      <section className="how-it-works" id="como-funciona">
        <div className="container">
          <div className="section-label">Processo simples</div>
          <h2 className="section-title">
            Do zero à aprovação em{" "}
            <span className="text-accent">3 passos</span>
          </h2>

          <div className="steps-container">
            {steps.map((step, i) => (
              <div key={i} className="step-item">
                <div className="step-number">{step.numero}</div>
                <div className="step-connector">
                  {i < steps.length - 1 && (
                    <div className="connector-line"></div>
                  )}
                </div>
                <div className="glass-panel step-card">
                  <div className="step-num-badge">{step.numero}</div>
                  <h3>{step.titulo}</h3>
                  <p>{step.descricao}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PREÇOS ===== */}
      <section className="pricing" id="planos">
        <div className="container">
          <div className="section-label">Investimento</div>
          <h2 className="section-title">
            Menos que um lanche por semana.{" "}
            <span className="text-accent">Uma aprovação para a vida.</span>
          </h2>
          <p className="pricing-subtitle">
            Acesso completo a todas as funcionalidades. Cancele quando quiser.
          </p>

          <div className="pricing-card glass-panel">
            <div className="pricing-ribbon">Mais popular</div>

            <div className="pricing-plan-name">Plano Premium</div>
            <div className="price">
              R$ 17
              <span className="price-cents">,99</span>
              <span className="price-period">/mês</span>
            </div>
            <p className="pricing-value-note">
              Equivale a <strong>R$ 0,60/dia</strong> (menos que um café).
            </p>

            <ul className="pricing-features">
              <li>
                <span className="check-icon">✓</span> Acesso ilimitado a 4.000+ questões
              </li>
              <li>
                <span className="check-icon">✓</span> Simulados adaptativos por área do conhecimento
              </li>
              <li>
                <span className="check-icon">✓</span> Correção de redação com professor especializado (ilimitado)
              </li>
              <li>
                <span className="check-icon">✓</span> Guia de estudos personalizado semanal
              </li>
              <li>
                <span className="check-icon">✓</span> Relatório de desempenho detalhado
              </li>
              <li>
                <span className="check-icon">✓</span> Acesso a gabaritos comentados
              </li>
              <li>
                <span className="check-icon">✓</span> Suporte via chat em dias úteis
              </li>
              <li>
                <span className="check-icon">✓</span> Cancele quando quiser, sem burocracia
              </li>
            </ul>

            <a href="/cadastro" className="btn-primary btn-pricing">
              Assinar agora por R$ 17,99/mês
            </a>

            <p className="pricing-guarantee">
              Pagamento 100% seguro · SSL
            </p>
          </div>

          {/* Comparativo */}
          <div className="pricing-compare">
            <p>
              Cursinho presencial: <del>R$ 800–2.000/mês</del>
            </p>
            <p>
              AprovaENEM Premium: <strong className="text-accent">R$ 17,99/mês</strong>
            </p>
          </div>
        </div>
      </section>

      {/* ===== CTA FINAL ===== */}
      <section className="cta-final">
        <div className="container">
          <div className="glass-panel cta-final-card">
            <div className="cta-final-glow"></div>
            <h2>
              Sua vaga na faculdade dos sonhos{" "}
              <span className="text-accent">está a um clique.</span>
            </h2>
            <p>
              Junte-se a mais de 300 estudantes que já transformaram seus
              estudos. O ENEM 2026 está chegando.
            </p>
            <a href="/cadastro" className="btn-primary btn-hero">
              Começar agora com 1 dia grátis
            </a>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div className="logo">
              Aprova<span className="text-accent">ENEM</span>
            </div>
            <p>
              A plataforma mais completa de preparação para o ENEM 2026.
            </p>
          </div>

          <div className="footer-links">
            <div className="footer-col">
              <strong>Plataforma</strong>
              <a href="#funcionalidades">Funcionalidades</a>
              <a href="#planos">Planos</a>
              <a href="#como-funciona">Como Funciona</a>
            </div>
            <div className="footer-col">
              <strong>Conta</strong>
              <a href="/login">Entrar</a>
              <a href="/cadastro">Criar conta</a>
            </div>
            <div className="footer-col">
              <strong>Legal</strong>
              <a href="#">Termos de Uso</a>
              <a href="#">Política de Privacidade</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom container">
          <p>
            © 2026 AprovaENEM. Todos os direitos reservados. Feito para
            estudantes brasileiros.
          </p>
        </div>
      </footer>
    </>
  );
}
