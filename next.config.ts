import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  // Headers de segurança HTTP aplicados a todas as respostas
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // Impede que o site seja carregado em iframes (proteção contra clickjacking)
          { key: 'X-Frame-Options', value: 'DENY' },
          // Impede que o browser adivinhe o tipo MIME dos arquivos
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Força HTTPS por 1 ano e inclui subdomínios
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          // Controla o que é enviado no header Referrer
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Desativa recursos perigosos não utilizados
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          // Content Security Policy — permite apenas recursos do próprio domínio e Supabase
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // unsafe-eval necessário para Next.js
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https:",
              "connect-src 'self' https://*.supabase.co https://api.moonshot.cn",
              "frame-ancestors 'none'",
            ].join('; '),
          },
        ],
      },
    ]
  },
};

export default nextConfig;
