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
  backgroundColor: 'transparent',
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
                whiteSpace: 'nowrap',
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
                whiteSpace: 'nowrap',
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
