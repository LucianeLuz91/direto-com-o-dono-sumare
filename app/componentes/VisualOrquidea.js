'use client';

import Link from 'next/link';

export const PLANOS_SUMARE = [
  {
    id: 'gratis',
    nome: 'Grátis Limitado',
    preco: 'R$ 0',
    periodo: 'para começar',
    destaque: false,
    badge: 'Essencial',
    descricao: 'Ideal para testar a plataforma e publicar o seu primeiro anúncio direto com o dono em Sumaré.',
    beneficios: [
      'Até 1 anúncio ativo (imóvel ou veículo)',
      'Contato direto no WhatsApp sem comissão',
      'Presença na vitrine de Sumaré/SP',
    ],
    cta: 'Começar Grátis',
  },
  {
    id: 'recomendado',
    nome: 'Recomendado',
    preco: 'R$ 29,90',
    periodo: '/mês',
    destaque: true,
    badge: 'Mais escolhido',
    descricao: 'Mais visibilidade nos bairros de Sumaré, selo de destaque e espaço para fechar negócio mais rápido.',
    beneficios: [
      'Até 5 anúncios ativos simultâneos',
      'Selo Destaque na vitrine principal',
      'Prioridade na busca por bairro em Sumaré',
      'Suporte direto para verificação de perfil',
    ],
    cta: 'Escolher Recomendado',
  },
  {
    id: 'premium',
    nome: 'Premium Acessível',
    preco: 'R$ 49,90',
    periodo: '/mês',
    destaque: false,
    badge: 'Máximo alcance',
    descricao: 'Valor acessível para proprietários com vários imóveis ou veículos que querem destaque máximo contínuo.',
    beneficios: [
      'Anúncios ilimitados em Imóveis e Veículos',
      'Destaque em todas as buscas e categorias',
      'Selo Dono Verificado em destaque',
      'Divulgação prioritária em Sumaré e região',
    ],
    cta: 'Assinar Premium',
  },
];

export function OrquideaSketch({ color = '#9333ea', accent = '#f59e0b', style = {}, size = 160 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        opacity: 0.16,
        ...style,
      }}
    >
      <path
        d="M100 92 C82 52, 86 20, 100 14 C114 20, 118 52, 100 92 Z"
        stroke={color}
        strokeWidth="2.2"
        fill={color}
        fillOpacity="0.08"
      />
      <path
        d="M94 98 C55 72, 22 76, 16 94 C24 112, 58 114, 94 98 Z"
        stroke={color}
        strokeWidth="2.2"
        fill={color}
        fillOpacity="0.1"
      />
      <path
        d="M106 98 C145 72, 178 76, 184 94 C176 112, 142 114, 106 98 Z"
        stroke={color}
        strokeWidth="2.2"
        fill={color}
        fillOpacity="0.1"
      />
      <path
        d="M95 106 C65 128, 45 158, 56 172 C72 168, 88 140, 95 106 Z"
        stroke={color}
        strokeWidth="2"
        fill={color}
        fillOpacity="0.06"
      />
      <path
        d="M105 106 C135 128, 155 158, 144 172 C128 168, 112 140, 105 106 Z"
        stroke={color}
        strokeWidth="2"
        fill={color}
        fillOpacity="0.06"
      />
      <path
        d="M100 96 C86 108, 82 132, 100 144 C118 132, 114 108, 100 96 Z"
        stroke={accent}
        strokeWidth="2.4"
        fill={accent}
        fillOpacity="0.22"
      />
      <path
        d="M100 32 L100 84 M40 94 L84 98 M160 94 L116 98 M100 106 L100 132"
        stroke={color}
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <circle cx="100" cy="100" r="6" fill={accent} />
    </svg>
  );
}

export function FundoOrquideas() {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
      <OrquideaSketch color="#9333ea" accent="#f59e0b" size={210} style={{ top: '-20px', left: '-30px', transform: 'rotate(-15deg)' }} />
      <OrquideaSketch color="#db2777" accent="#fbbf24" size={180} style={{ top: '90px', right: '-25px', transform: 'rotate(22deg)' }} />
      <OrquideaSketch color="#059669" accent="#f43f5e" size={160} style={{ top: '340px', left: '4%', transform: 'rotate(35deg)' }} />
      <OrquideaSketch color="#d97706" accent="#9333ea" size={190} style={{ top: '480px', right: '3%', transform: 'rotate(-28deg)' }} />
      <OrquideaSketch color="#7c3aed" accent="#ec4899" size={220} style={{ bottom: '80px', left: '-20px', transform: 'rotate(18deg)' }} />
      <OrquideaSketch color="#e11d48" accent="#f59e0b" size={175} style={{ bottom: '20px', right: '6%', transform: 'rotate(-12deg)' }} />
    </div>
  );
}

export function CabecalhoOrquidea({ direita }) {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(147, 51, 234, 0.14)',
        padding: '12px 18px',
      }}
    >
      <div
        style={{
          maxWidth: '1120px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #065f46 0%, #059669 58%, #9333ea 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '800',
              fontSize: '15px',
              letterSpacing: '0.5px',
              boxShadow: '0 4px 12px rgba(6, 95, 70, 0.25)',
              flexShrink: 0,
            }}
          >
            DD
          </div>
          <div>
            <div style={{ fontWeight: '800', fontSize: '17px', color: '#0f172a', lineHeight: 1.1 }}>
              Direto com o Dono
            </div>
            <div style={{ fontSize: '12px', color: '#7e22ce', fontWeight: '600' }}>
              Sumaré • Cidade das Orquídeas
            </div>
          </div>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>{direita}</div>
      </div>
    </header>
  );
}

export function SecaoPlanos({ whatsappNumero = '5519999999999', planoAtual = null, onSelecionarPlano = null }) {
  return (
    <section id="planos" style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 20px 64px' }}>
      <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 32px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(5, 150, 105, 0.1)',
            border: '1px solid rgba(5, 150, 105, 0.24)',
            color: '#065f46',
            padding: '6px 16px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: '700',
            marginBottom: '12px',
          }}
        >
          <span>🌸</span>
          <span>Planos transparentes para Sumaré</span>
        </div>
        <h2 style={{ fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: '900', color: '#0f172a', margin: '0 0 10px' }}>
          Escolha o plano ideal para o seu anúncio
        </h2>
        <p style={{ fontSize: '15px', color: '#475569', margin: 0, lineHeight: 1.55 }}>
          Comece gratuitamente com limite de 1 anúncio ou impulsione suas vendas e locações com valores acessíveis e sem comissão de corretagem.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(275px, 1fr))',
          gap: '22px',
          alignItems: 'stretch',
        }}
      >
        {PLANOS_SUMARE.map((plano) => {
          const isRecomendado = plano.destaque;
          const isAtual = planoAtual === plano.id;
          const mensagemZap = encodeURIComponent(
            `Olá! Tenho interesse no plano ${plano.nome} (${plano.preco}${plano.periodo}) no Direto com o Dono Sumaré.`
          );

          return (
            <div
              key={plano.id}
              style={{
                backgroundColor: isRecomendado ? '#ffffff' : 'rgba(255, 255, 255, 0.94)',
                borderRadius: '22px',
                padding: '24px',
                border: isRecomendado ? '2px solid #9333ea' : '1px solid rgba(203, 213, 225, 0.9)',
                boxShadow: isRecomendado
                  ? '0 16px 36px rgba(147, 51, 234, 0.14)'
                  : '0 10px 24px rgba(15, 23, 42, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>{plano.nome}</span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '800',
                      textTransform: 'uppercase',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      backgroundColor: isRecomendado ? '#f3e8ff' : plano.id === 'premium' ? '#fef3c7' : '#ecfdf5',
                      color: isRecomendado ? '#7e22ce' : plano.id === 'premium' ? '#92400e' : '#065f46',
                    }}
                  >
                    {plano.badge}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a' }}>{plano.preco}</span>
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>{plano.periodo}</span>
                </div>

                <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5, margin: '0 0 18px' }}>
                  {plano.descricao}
                </p>

                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 22px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
                  {plano.beneficios.map((item) => (
                    <li key={item} style={{ fontSize: '13px', color: '#334155', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <span style={{ color: '#059669', fontWeight: '800' }}>✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {onSelecionarPlano ? (
                <button
                  type="button"
                  onClick={() => onSelecionarPlano(plano)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: '800',
                    fontSize: '14px',
                    background: isRecomendado
                      ? 'linear-gradient(135deg, #7e22ce 0%, #9333ea 100%)'
                      : plano.id === 'premium'
                      ? 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)'
                      : 'linear-gradient(135deg, #065f46 0%, #059669 100%)',
                    color: plano.id === 'premium' ? '#0f172a' : '#ffffff',
                  }}
                >
                  {isAtual ? 'Plano Ativo' : plano.cta}
                </button>
              ) : plano.id === 'gratis' ? (
                <Link
                  href="/entrar"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    textDecoration: 'none',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    fontWeight: '800',
                    fontSize: '14px',
                    background: 'linear-gradient(135deg, #065f46 0%, #059669 100%)',
                    color: '#ffffff',
                  }}
                >
                  {plano.cta}
                </Link>
              ) : (
                <a
                  href={`https://wa.me/${whatsappNumero}?text=${mensagemZap}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    textDecoration: 'none',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    fontWeight: '800',
                    fontSize: '14px',
                    background: isRecomendado
                      ? 'linear-gradient(135deg, #7e22ce 0%, #9333ea 100%)'
                      : 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
                    color: isRecomendado ? '#ffffff' : '#0f172a',
                  }}
                >
                  {plano.cta}
                </a>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function RodapeOrquidea() {
  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 10,
        backgroundColor: '#0f172a',
        color: '#cbd5e1',
        padding: '32px 20px',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ fontWeight: '800', fontSize: '16px', color: '#ffffff', marginBottom: '6px' }}>
          🌸 Direto com o Dono Sumaré
        </div>
        <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
          Plataforma de classificados locais em Sumaré/SP — Cidade das Orquídeas. Negocie sempre diretamente com o proprietário.
        </p>
      </div>
    </footer>
  );
}
