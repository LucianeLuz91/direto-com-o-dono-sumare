'use client';

import Link from 'next/link';

export const ESTILO_FUNDO_ORQUIDEAS = {
  minHeight: '100vh',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
  overflowX: 'hidden',
  color: '#111827',
  backgroundColor: '#f7f8fa',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='560' height='560' viewBox='0 0 560 560'%3E%3Cg fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M65 555 C90 410, 150 295, 215 175' stroke='%23c4b5fd' stroke-opacity='0.26' stroke-width='2'/%3E%3Cpath d='M130 355 C76 332, 70 272, 118 252 C150 276, 148 320, 130 355 Z' fill='%23f5d0fe' fill-opacity='0.24' stroke='%23d8b4fe' stroke-opacity='0.35' stroke-width='1.5'/%3E%3Cpath d='M155 305 C188 255, 245 258, 256 305 C228 335, 182 328, 155 305 Z' fill='%23e9d5ff' fill-opacity='0.22' stroke='%23c084fc' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M195 220 C158 175, 178 122, 226 128 C252 162, 232 204, 195 220 Z' fill='%23fce7f3' fill-opacity='0.28' stroke='%23f472b6' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M215 175 C262 140, 316 165, 304 214 C270 236, 232 214, 215 175 Z' fill='%23f5d0fe' fill-opacity='0.22' stroke='%23e879f9' stroke-opacity='0.3' stroke-width='1.5'/%3E%3Cpath d='M465 555 C440 420, 400 335, 355 250' stroke='%23c4b5fd' stroke-opacity='0.24' stroke-width='2'/%3E%3Cpath d='M410 365 C462 345, 480 290, 438 265 C402 282, 394 328, 410 365 Z' fill='%23ddd6fe' fill-opacity='0.2' stroke='%23c084fc' stroke-opacity='0.28' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E\")",
};

export const ESTILO_CONTAINER_ORQUIDEA = {
  maxWidth: '430px',
  width: '100%',
  margin: '0 auto',
  padding: '0 16px',
  boxSizing: 'border-box',
  position: 'relative',
  zIndex: 2,
};

export const ESTILO_CARTAO_ORQUIDEA = {
  backgroundColor: 'rgba(255, 255, 255, 0.96)',
  borderRadius: '28px',
  border: '1px solid #eceef2',
  boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
  padding: '20px',
  boxSizing: 'border-box',
};

export function FundoOrquideas() {
  return null;
}

export function CabecalhoOrquidea({ direita }) {
  return (
    <header
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.96)',
        borderBottom: '1px solid #e5e7eb',
        padding: '14px 0',
        position: 'relative',
        zIndex: 5,
      }}
    >
      <div
        style={{
          ...ESTILO_CONTAINER_ORQUIDEA,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            minWidth: 0,
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '14px',
              background:
                'linear-gradient(135deg, #10b981 0%, #14b8a6 50%, #7c3aed 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            DD
          </div>
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                margin: 0,
                fontSize: '16px',
                fontWeight: 700,
                color: '#111827',
                lineHeight: 1.2,
              }}
            >
              Direto com o Dono
            </p>
            <p
              style={{
                margin: 0,
                fontSize: '12px',
                fontWeight: 500,
                color: '#7c3aed',
                lineHeight: 1.3,
              }}
            >
              Sumaré, Região e São Paulo
            </p>
          </div>
        </Link>

        {direita ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            {direita}
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <Link
              href="/entrar"
              style={{
                color: '#374151',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
                padding: '8px 10px',
              }}
            >
              Entrar
            </Link>
            <Link
              href="/painel"
              style={{
                borderRadius: '14px',
                backgroundColor: '#059669',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
                padding: '10px 14px',
                lineHeight: 1.2,
              }}
            >
              + Anunciar Grátis
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export function RodapeOrquidea() {
  return (
    <footer
      style={{
        marginTop: '24px',
        backgroundColor: '#0b0f19',
        color: '#ffffff',
        padding: '28px 16px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 5,
      }}
    >
      <p
        style={{
          margin: '0 0 6px',
          fontSize: '15px',
          fontWeight: 700,
          color: '#ffffff',
        }}
      >
        🌸 Direto com o Dono
      </p>
      <p
        style={{
          margin: '0 auto',
          fontSize: '12px',
          color: '#9ca3af',
          maxWidth: '320px',
          lineHeight: 1.5,
        }}
      >
        Plataforma de classificados diretos em Sumaré, região e São Paulo capital. Negocie sempre diretamente com o proprietário.
      </p>
    </footer>
  );
}
