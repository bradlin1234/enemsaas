"use client";
import { useState, FormEvent, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import "./login.css";

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', color: 'var(--accent-color)' }}>Carregando...</div>}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // Mostra mensagem de sucesso se vier de ?cadastro=ok
  useEffect(() => {
    if (searchParams.get('cadastro') === 'ok') {
      setSucesso('Conta criada com sucesso! Faça login para continuar.');
    }
  }, [searchParams]);

  // Função principal de login
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: senha }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Mensagens de erro amigáveis
        if (res.status === 401) {
          setErro("E-mail ou senha incorretos. Tente novamente.");
        } else {
          setErro(data?.message || "Algo deu errado. Tente novamente.");
        }
        return;
      }

      // Sucesso — redireciona para o dashboard
      router.push("/dashboard");
    } catch {
      setErro("Erro de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // Recuperação de senha via API Supabase
  const handleForgotPassword = async () => {
    if (!email) {
      setErro("Digite seu e-mail acima antes de solicitar a redefinição.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setResetSent(true);
        setErro("");
      } else {
        setErro("Não conseguimos enviar o e-mail. Tente novamente.");
      }
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Efeitos de fundo decorativos */}
      <div className="auth-bg-glow auth-bg-glow--1"></div>
      <div className="auth-bg-glow auth-bg-glow--2"></div>

      <div className="auth-wrapper">
        {/* Logo no topo */}
        <Link href="/" className="auth-logo">
          Aprova<span className="text-accent">ENEM</span>
        </Link>

        <div className="glass-panel auth-card">
          {/* Cabeçalho do card */}
          <div className="auth-header">
            <h1 className="auth-title">Bem-vindo de volta 👋</h1>
            <p className="auth-subtitle">
              Entre na sua conta e continue seus estudos de onde parou.
            </p>
          </div>

          {/* Feedback de cadastro bem-sucedido */}
          {sucesso && (
            <div className="auth-alert auth-alert--success">
              ✅ {sucesso}
            </div>
          )}

          {/* Feedback de reset enviado */}
          {resetSent && (
            <div className="auth-alert auth-alert--success">
              ✅ E-mail de redefinição enviado! Verifique sua caixa de entrada.
            </div>
          )}

          {/* Feedback de erro */}
          {erro && !resetSent && (
            <div className="auth-alert auth-alert--error">⚠️ {erro}</div>
          )}

          <form onSubmit={handleLogin} className="auth-form" noValidate>
            {/* Campo E-mail */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                disabled={loading}
              />
            </div>

            {/* Campo Senha */}
            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="senha" className="form-label">
                  Senha
                </label>
                <button
                  type="button"
                  className="forgot-link"
                  onClick={handleForgotPassword}
                  disabled={loading}
                >
                  Esqueci minha senha
                </button>
              </div>
              <input
                id="senha"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                autoComplete="current-password"
                disabled={loading}
              />
            </div>

            {/* Botão principal */}
            <button
              type="submit"
              className="btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? (
                <span className="loading-dots">Entrando<span>.</span><span>.</span><span>.</span></span>
              ) : (
                "Entrar na conta"
              )}
            </button>
          </form>

          {/* Divisor */}
          <div className="auth-divider">
            <span>ou</span>
          </div>

          {/* Link para cadastro */}
          <p className="auth-switch">
            Ainda não tem conta?{" "}
            <Link href="/cadastro" className="auth-switch-link">
              Criar conta gratuita →
            </Link>
          </p>
        </div>

        {/* Rodapé do auth */}
        <p className="auth-footer-text">
          🔒 Seus dados estão seguros e protegidos com criptografia SSL.
        </p>
      </div>
    </div>
  );
}
