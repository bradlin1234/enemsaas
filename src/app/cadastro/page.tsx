"use client";
/**
 * Tela de Cadastro do AprovaENEM
 * - Formulário glassmorphism com validação de campos
 * - Campos: Nome, E-mail, Senha, Confirmar Senha
 * - Chama POST /api/auth/register
 * - Link "Já tenho conta" → /login
 */

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import "./cadastro.css";

export default function CadastroPage() {
  const router = useRouter();
  const supabase = createClient();

  // Estado do formulário
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  // Força da senha — calcula nível 0-4
  const calcularForcaSenha = (s: string): number => {
    let forca = 0;
    if (s.length >= 8) forca++;
    if (/[A-Z]/.test(s)) forca++;
    if (/[0-9]/.test(s)) forca++;
    if (/[^A-Za-z0-9]/.test(s)) forca++;
    return forca;
  };

  const forcaSenha = calcularForcaSenha(senha);
  const labelsForca = ["Muito fraca", "Fraca", "Razoável", "Boa", "Forte"];
  const coresForca = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#16a34a"];

  // Validações do formulário
  const validar = (): string | null => {
    if (!nome.trim() || nome.trim().split(" ").length < 2) {
      return "Por favor, insira seu nome completo (nome e sobrenome).";
    }
    if (!email.includes("@") || !email.includes(".")) {
      return "Por favor, insira um e-mail válido.";
    }
    if (senha.length < 8) {
      return "A senha deve ter pelo menos 8 caracteres.";
    }
    if (senha !== confirmarSenha) {
      return "As senhas não coincidem. Verifique e tente novamente.";
    }
    return null;
  };

  // Submissão do formulário
  const handleCadastro = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");

    const erroValidacao = validar();
    if (erroValidacao) {
      setErro(erroValidacao);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim(),
          email,
          password: senha,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          setErro("Este e-mail já está cadastrado. Tente fazer login.");
        } else {
          setErro(data?.message || "Algo deu errado. Tente novamente.");
        }
        return;
      }

      // Faz login automático após cadastro
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });

      if (loginError || !loginData.session) {
        // Se login automático falhar, vai para login com mensagem de sucesso
        router.push("/login?cadastro=ok");
      } else {
        // Login automático funcionou — vai direto para o dashboard
        router.push("/dashboard");
      }
    } catch {
      setErro("Erro de conexão. Verifique sua internet e tente novamente.");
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
        {/* Logo */}
        <Link href="/" className="auth-logo">
          Aprova<span className="text-accent">ENEM</span>
        </Link>

        <div className="glass-panel auth-card auth-card--wide">
          {/* Cabeçalho */}
          <div className="auth-header">
            <h1 className="auth-title">Comece sua jornada 🚀</h1>
            <p className="auth-subtitle">
              Crie sua conta grátis e tenha acesso a 7 dias de Premium sem
              cobrar nada.
            </p>
          </div>

          {/* Alerta de erro */}
          {erro && (
            <div className="auth-alert auth-alert--error">⚠️ {erro}</div>
          )}

          <form onSubmit={handleCadastro} className="auth-form" noValidate>
            {/* Nome completo */}
            <div className="form-group">
              <label htmlFor="nome" className="form-label">
                Nome Completo
              </label>
              <input
                id="nome"
                type="text"
                className="form-input"
                placeholder="Ana Beatriz Santos"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
                autoComplete="name"
                disabled={loading}
              />
            </div>

            {/* E-mail */}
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

            {/* Senha */}
            <div className="form-group">
              <label htmlFor="senha" className="form-label">
                Senha
              </label>
              <input
                id="senha"
                type="password"
                className="form-input"
                placeholder="Mínimo 8 caracteres"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                autoComplete="new-password"
                disabled={loading}
              />
              {/* Indicador de força da senha */}
              {senha.length > 0 && (
                <div className="senha-forca">
                  <div className="forca-bars">
                    {[1, 2, 3, 4].map((nivel) => (
                      <div
                        key={nivel}
                        className="forca-bar"
                        style={{
                          background:
                            forcaSenha >= nivel
                              ? coresForca[forcaSenha]
                              : "rgba(197,198,199,0.1)",
                        }}
                      ></div>
                    ))}
                  </div>
                  <span
                    className="forca-label"
                    style={{ color: coresForca[forcaSenha] }}
                  >
                    {labelsForca[forcaSenha]}
                  </span>
                </div>
              )}
            </div>

            {/* Confirmar Senha */}
            <div className="form-group">
              <label htmlFor="confirmar-senha" className="form-label">
                Confirmar Senha
              </label>
              <input
                id="confirmar-senha"
                type="password"
                className={`form-input ${
                  confirmarSenha.length > 0 && confirmarSenha !== senha
                    ? "form-input--error"
                    : confirmarSenha.length > 0 && confirmarSenha === senha
                    ? "form-input--success"
                    : ""
                }`}
                placeholder="Repita a senha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                required
                autoComplete="new-password"
                disabled={loading}
              />
              {confirmarSenha.length > 0 && confirmarSenha !== senha && (
                <span className="field-error-text">
                  As senhas não coincidem
                </span>
              )}
            </div>

            {/* Termos */}
            <p className="auth-terms">
              Ao criar sua conta, você concorda com nossos{" "}
              <Link href="#" className="terms-link">
                Termos de Uso
              </Link>{" "}
              e{" "}
              <Link href="#" className="terms-link">
                Política de Privacidade
              </Link>
              .
            </p>

            {/* Botão de cadastro */}
            <button
              type="submit"
              className="btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? (
                <span className="loading-dots">
                  Criando conta<span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              ) : (
                "🎓 Criar conta gratuita"
              )}
            </button>
          </form>

          {/* Benefícios rápidos */}
          <div className="cadastro-benefits">
            <span>✅ 7 dias grátis</span>
            <span>✅ Sem cartão de crédito</span>
            <span>✅ Cancele quando quiser</span>
          </div>

          {/* Divisor */}
          <div className="auth-divider">
            <span>já tem conta?</span>
          </div>

          {/* Link de login */}
          <p className="auth-switch">
            <Link href="/login" className="auth-switch-link">
              ← Entrar na minha conta
            </Link>
          </p>
        </div>

        <p className="auth-footer-text">
          🔒 Seus dados estão seguros e protegidos com criptografia SSL.
        </p>
      </div>
    </div>
  );
}
