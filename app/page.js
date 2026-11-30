'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return createClient(supabaseUrl, supabaseAnonKey);
}

function formatarPreco(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return 'Sob consulta';
  }

  if (typeof valor === 'number') {
    return valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  const texto = String(valor).trim();
  if (texto.startsWith('R$')) {
    return texto;
  }

  const numeroLimpo = Number(texto.replace(/[^\d.,]/g, '').replace(',', '.'));
  if (!Number.isNaN(numeroLimpo) && numeroLimpo > 0) {
    return numeroLimpo.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  return texto;
}

function formatarWhatsapp(numeroRaw) {
  const digitos = String(numeroRaw || '').replace(/\D/g, '');
  if (!digitos) {
    return '5519999999999';
  }
  if (digitos.startsWith('55') && digitos.length >= 12) {
    return digitos;
  }
  return `55${digitos}`;
}

// Componente de Ilustração de Orquídea em traço artístico (rascunho colorido)
function OrquideaSketch({ color = '#9333ea', accent = '#f59e0b', style = {}, size = 140 }) {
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
        opacity: 0.22,
        ...style,
      }}
    >
      {/* Pétala superior */}
      <path
        d="M100 92 C82 52, 86 20, 100 14 C114 20, 118 52, 100 92 Z"
        stroke={color}
        strokeWidth="2.2"
        fill={color}
        fillOpacity="0.08"
      />
      {/* Pétala lateral esquerda */}
      <path
        d="M94 98 C55 72, 22 76, 16 94 C24 112, 58 114, 94 98 Z"
        stroke={color}
        strokeWidth="2.2"
        fill={color}
        fillOpacity="0.1"
      />
      {/* Pétala lateral direita */}
      <path
        d="M106 98 C145 72, 178 76, 184 94 C176 112, 142 114, 106 98 Z"
        stroke={color}
        strokeWidth="2.2"
        fill={color}
        fillOpacity="0.1"
      />
      {/* Sépala inferior esquerda */}
      <path
        d="M95 106 C65 128, 45 158, 56 172 C72 168, 88 140, 95 106 Z"
        stroke={color}
        strokeWidth="2"
        fill={color}
        fillOpacity="0.06"
      />
      {/* Sépala inferior direita */}
      <path
        d="M105 106 C135 128, 155 158, 144 172 C128 168, 112 140, 105 106 Z"
        stroke={color}
        strokeWidth="2"
        fill={color}
        fillOpacity="0.06"
      />
      {/* Labelo central (coração da orquídea) */}
      <path
        d="M100 96 C86 108, 82 132, 100 144 C118 132, 114 108, 100 96 Z"
        stroke={accent}
        strokeWidth="2.4"
        fill={accent}
        fillOpacity="0.22"
      />
      {/* Traços de rascunho internos */}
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

export default function Home() {
  const [anuncios, setAnuncios] = useState([]);
  const [negociosFechados, setNegociosFechados] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erroConfig, setErroConfig] = useState(false);
  const [buscaBairro, setBuscaBairro] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [filtroCidade, setFiltroCidade] = useState('Todas');

  useEffect(() => {
    buscarAnuncios();
  }, []);

  async function buscarAnuncios() {
    const supabase = getSupabase();
    if (!supabase) {
      setErroConfig(true);
      setCarregando(false);
      return;
    }

    const { data, error } = await supabase
      .from('anuncios')
      .select('*')
      .eq('status', 'ativo')
      .order('destaque', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && data) {
      setAnuncios(data);
    }

    const { count } = await supabase
      .from('anuncio')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'concluido')
      .eq('fechado_pelo_site', true);

    if (typeof count === 'number') {
      setNegociosFechados(count);
    }

    setCarregando(false);
  }

  const anunciosFiltrados = anuncios.filter((item) => {
    const cat = String(item.categoria || '').toLowerCase();
    const bateCategoria =
      filtroCategoria === 'Todos' ||
      (filtroCategoria === 'Imóveis' &&
        (cat === 'imóvel' || cat === 'imovel' || cat === 'imóveis' || cat === 'imoveis')) ||
      (filtroCategoria === 'Veículos' &&
        (cat === 'veículo' || cat === 'veiculo' || cat === 'veículos' || cat === 'veiculos'));

    const cidadeItem = String(item.cidade || 'Sumaré').toLowerCase();
    const bateCidade =
      filtroCidade === 'Todas' || cidadeItem === filtroCidade.toLowerCase();

    const termo = buscaBairro.trim().toLowerCase();
    const bateBusca =
      !termo ||
      (item.bairro && item.bairro.toLowerCase().includes(termo)) ||
      (item.cidade && item.cidade.toLowerCase().includes(termo)) ||
      (item.titulo && item.titulo.toLowerCase().includes(termo));

    return bateCategoria && bateCidade && bateBusca;
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#faf8f6',
        color: '#1e293b',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        position: 'relative',
        overflowX: 'hidden',
      }}
    >
      {/* Fundo Artístico com Rascunhos de Orquídeas Multicoloridas (Cidade das Orquídeas) */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <OrquideaSketch color="#9333ea" accent="#f59e0b" size={210} style={{ top: '-20px', left: '-30px', transform: 'rotate(-15deg)' }} />
        <OrquideaSketch color="#db2777" accent="#fbbf24" size={180} style={{ top: '90px', right: '-25px', transform: 'rotate(22deg)' }} />
        <OrquideaSketch color="#059669" accent="#f43f5e" size={160} style={{ top: '340px', left: '4%', transform: 'rotate(35deg)' }} />
        <OrquideaSketch color="#d97706" accent="#9333ea" size={190} style={{ top: '480px', right: '3%', transform: 'rotate(-28deg)' }} />
        <OrquideaSketch color="#7c3aed" accent="#ec4899" size={220} style={{ bottom: '80px', left: '-20px', transform: 'rotate(18deg)' }} />
        <OrquideaSketch color="#e11d48" accent="#f59e0b" size={175} style={{ bottom: '20px', right: '6%', transform: 'rotate(-12deg)' }} />
      </div>

      {/* Cabeçalho Sofisticado */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          backgroundColor: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(147, 51, 234, 0.12)',
          padding: '14px 20px',
        }}
      >
        <div
          style={{
            maxWidth: '1120px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #065f46 0%, #059669 60%, #9333ea 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '800',
                fontSize: '16px',
                letterSpacing: '0.5px',
                boxShadow: '0 4px 12px rgba(6, 95, 70, 0.25)',
              }}
            >
              DD
            </div>
            <div>
              <div style={{ fontWeight: '800', fontSize: '18px', color: '#0f172a', lineHeight: 1.1 }}>
                Direto com o Dono
              </div>
              <div style={{ fontSize: '12px', color: '#7e22ce', fontWeight: '600' }}>
                Sumaré, Região e São Paulo
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Link
              href="/entrar"
              style={{
                textDecoration: 'none',
                color: '#334155',
                fontWeight: '600',
                fontSize: '14px',
                padding: '9px 14px',
                borderRadius: '10px',
              }}
            >
              Entrar
            </Link>
            <Link
              href="/entrar"
              style={{
                textDecoration: 'none',
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                color: '#ffffff',
                fontWeight: '700',
                fontSize: '14px',
                padding: '10px 18px',
                borderRadius: '12px',
                boxShadow: '0 4px 14px rgba(5, 150, 105, 0.3)',
              }}
            >
              + Anunciar Grátis
            </Link>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main style={{ position: 'relative', zIndex: 10 }}>
        {/* Seção Hero Elegante */}
        <section
          style={{
            maxWidth: '1120px',
            margin: '0 auto',
            padding: '48px 20px 32px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(147, 51, 234, 0.08)',
              border: '1px solid rgba(147, 51, 234, 0.22)',
              color: '#6b21a8',
              padding: '6px 16px',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: '700',
              marginBottom: '18px',
            }}
          >
            <span>🌸</span>
            <span>Anunciantes verificados • Zero comissão</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(28px, 5vw, 46px)',
              fontWeight: '900',
              color: '#0f172a',
              lineHeight: 1.15,
              maxWidth: '780px',
              margin: '0 auto 16px',
              letterSpacing: '-0.02em',
            }}
          >
            Imóveis e veículos{' '}
            <span
              style={{
                background: 'linear-gradient(90deg, #059669, #7e22ce)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              direto com o proprietário
            </span>
          </h1>

          <p
            style={{
              fontSize: '16px',
              color: '#475569',
              maxWidth: '640px',
              margin: '0 auto 30px',
              lineHeight: 1.6,
            }}
          >
            Negocie diretamente com donos verificados em Sumaré, Campinas, Hortolândia, Valinhos, Vinhedo, região e São Paulo capital. Mais transparência, agilidade e segurança sem intermediários.
          </p>

          {/* Barra de Pesquisa e Filtros Sofisticada */}
          <div
            style={{
              maxWidth: '780px',
              margin: '0 auto 28px',
              backgroundColor: '#ffffff',
              padding: '14px',
              borderRadius: '20px',
              boxShadow: '0 12px 32px rgba(15, 23, 42, 0.07)',
              border: '1px solid rgba(226, 232, 240, 0.9)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <input
              type="text"
              value={buscaBairro}
              onChange={(e) => setBuscaBairro(e.target.value)}
              placeholder="🔍 Buscar por bairro, cidade ou modelo (ex: Nova Veneza, Campinas, São Paulo, Civic...)"
              style={{
                width: '100%',
                padding: '13px 16px',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                fontSize: '15px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {['Todos', 'Imóveis', 'Veículos'].map((cat) => {
                const ativo = filtroCategoria === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFiltroCategoria(cat)}
                    style={{
                      padding: '9px 20px',
                      borderRadius: '11px',
                      border: ativo ? 'none' : '1px solid #e2e8f0',
                      background: ativo
                        ? 'linear-gradient(135deg, #065f46 0%, #059669 100%)'
                        : '#f8fafc',
                      color: ativo ? '#ffffff' : '#334155',
                      fontWeight: '700',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    {cat === 'Imóveis' ? '🏠 Imóveis' : cat === 'Veículos' ? '🚗 Veículos' : '✨ Todos'}
                  </button>
                );
              })}

              <select
                value={filtroCidade}
                onChange={(e) => setFiltroCidade(e.target.value)}
                style={{
                  padding: '9px 14px',
                  borderRadius: '11px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontWeight: '700',
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                <option value="Todas">📍 Todas as cidades</option>
                <option value="Sumaré">Sumaré</option>
                <option value="São Paulo (Capital)">São Paulo (Capital)</option>
                <option value="Campinas">Campinas</option>
                <option value="Hortolândia">Hortolândia</option>
                <option value="Valinhos">Valinhos</option>
                <option value="Vinhedo">Vinhedo</option>
                <option value="Paulínia">Paulínia</option>
                <option value="Nova Odessa">Nova Odessa</option>
                <option value="Americana">Americana</option>
                <option value="Outras cidades da região">Outras cidades da região</option>
              </select>
            </div>
          </div>

          {/* Selos de Confiança e Prova Social */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '16px',
              fontSize: '13px',
              color: '#475569',
              fontWeight: '600',
            }}
          >
            <span style={{ backgroundColor: 'rgba(255,255,255,0.8)', padding: '6px 14px', borderRadius: '999px', border: '1px solid #e2e8f0' }}>
              🛡️ Proprietários com identidade verificada
            </span>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.8)', padding: '6px 14px', borderRadius: '999px', border: '1px solid #e2e8f0' }}>
              💬 Negociação direta no WhatsApp
            </span>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.8)', padding: '6px 14px', borderRadius: '999px', border: '1px solid #e2e8f0' }}>
              🌸 Sumaré, região e São Paulo capital
            </span>
            {negociosFechados > 0 && (
              <span style={{ backgroundColor: '#ecfdf5', color: '#065f46', padding: '6px 14px', borderRadius: '999px', border: '1px solid #a7f3d0', fontWeight: '700' }}>
                ✅ {negociosFechados} {negociosFechados === 1 ? 'negócio fechado' : 'negócios fechados'} direto pelo site
              </span>
            )}
          </div>
        </section>

        {/* Vitrine de Destaques */}
        <section style={{ maxWidth: '1120px', margin: '0 auto', padding: '16px 20px 64px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '22px',
              borderBottom: '1px solid rgba(148, 163, 184, 0.25)',
              paddingBottom: '12px',
            }}
          >
            <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
              {filtroCidade === 'Todas' ? 'Destaques na Região e São Paulo' : `Destaques em ${filtroCidade}`}
            </h2>
            <span
              style={{
                fontSize: '13px',
                fontWeight: '700',
                color: '#059669',
                backgroundColor: '#ecfdf5',
                padding: '5px 12px',
                borderRadius: '999px',
              }}
            >
              {anunciosFiltrados.length}{' '}
              {anunciosFiltrados.length === 1 ? 'anúncio encontrado' : 'anúncios encontrados'}
            </span>
          </div>

          {carregando ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#64748b', fontSize: '15px' }}>
              A carregar oportunidades...
            </div>
          ) : erroConfig ? (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #fecaca',
                borderRadius: '18px',
                padding: '28px',
                textAlign: 'center',
                maxWidth: '560px',
                margin: '0 auto',
                boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
              }}
            >
              <p style={{ fontWeight: '700', color: '#991b1b', marginBottom: '6px' }}>
                Não foi possível carregar os anúncios agora.
              </p>
              <p style={{ fontSize: '13px', color: '#64748b' }}>
                Verifique as variáveis <code>NEXT_PUBLIC_SUPABASE_URL</code> e{' '}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> na Vercel e faça um Redeploy.
              </p>
            </div>
          ) : anunciosFiltrados.length === 0 ? (
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                border: '1px solid rgba(147, 51, 234, 0.16)',
                borderRadius: '20px',
                padding: '44px 24px',
                textAlign: 'center',
                maxWidth: '540px',
                margin: '0 auto',
                boxShadow: '0 10px 28px rgba(15, 23, 42, 0.05)',
              }}
            >
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>🌸</div>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' }}>
                Seja um dos primeiros a anunciar nesta cidade!
              </h3>
              <p style={{ fontSize: '14px', color: '#475569', marginBottom: '20px' }}>
                Nenhum anúncio corresponde à sua busca no momento. Publique gratuitamente o seu imóvel ou veículo.
              </p>
              <Link
                href="/entrar"
                style={{
                  display: 'inline-block',
                  textDecoration: 'none',
                  background: 'linear-gradient(135deg, #7e22ce 0%, #9333ea 100%)',
                  color: '#ffffff',
                  fontWeight: '700',
                  fontSize: '14px',
                  padding: '12px 24px',
                  borderRadius: '12px',
                  boxShadow: '0 4px 14px rgba(147, 51, 234, 0.3)',
                }}
              >
                Publicar Meu Primeiro Anúncio
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '22px',
              }}
            >
              {anunciosFiltrados.map((item) => {
                const whatsappLimpo = formatarWhatsapp(item.whatsapp);
                return (
                  <article
                    key={item.id}
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '20px',
                      overflow: 'hidden',
                      border: item.destaque
                        ? '2px solid #f59e0b'
                        : '1px solid rgba(226, 232, 240, 0.95)',
                      boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <div style={{ position: 'relative', height: '200px', backgroundColor: '#e2e8f0' }}>
                      <img
                        src={
                          item.imagem_url ||
                          'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80'
                        }
                        alt={item.titulo}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          backgroundColor: 'rgba(15, 23, 42, 0.82)',
                          color: '#ffffff',
                          fontSize: '12px',
                          fontWeight: '700',
                          padding: '5px 11px',
                          borderRadius: '999px',
                        }}
                      >
                        {item.categoria}
                      </span>
                      {item.destaque && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '12px',
                            right: '12px',
                            backgroundColor: '#f59e0b',
                            color: '#0f172a',
                            fontSize: '11px',
                            fontWeight: '800',
                            padding: '5px 10px',
                            borderRadius: '999px',
                          }}
                        >
                          ⭐ Destaque
                        </span>
                      )}
                    </div>

                    <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ fontSize: '12px', color: '#7e22ce', fontWeight: '700', marginBottom: '4px' }}>
                        📍 {item.bairro ? `${item.bairro} • ` : ''}{item.cidade || 'Sumaré'}/SP
                      </div>
                      <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>
                        {item.titulo}
                      </h3>
                      <div style={{ fontSize: '20px', fontWeight: '900', color: '#059669', marginBottom: '10px' }}>
                        {formatarPreco(item.preco)}
                      </div>
                      <p
                        style={{
                          fontSize: '13px',
                          color: '#475569',
                          lineHeight: 1.5,
                          marginBottom: '16px',
                          flex: 1,
                        }}
                      >
                        {item.descricao}
                      </p>

                      <a
                        href={`https://wa.me/${whatsappLimpo}?text=${encodeURIComponent(
                          `Olá! Vi seu anúncio "${item.titulo}" (${item.cidade || 'Sumaré'}) no Direto com o Dono e tenho interesse.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'block',
                          textAlign: 'center',
                          textDecoration: 'none',
                          background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                          color: '#ffffff',
                          fontWeight: '700',
                          fontSize: '14px',
                          padding: '11px 16px',
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)',
                        }}
                      >
                        💬 Falar Direto com o Dono
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Rodapé Elegante */}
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
            🌸 Direto com o Dono
          </div>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
            Plataforma de classificados diretos em Sumaré, região e São Paulo capital. Negocie sempre diretamente com o proprietário.
          </p>
        </div>
      </footer>
    </div>
  );
}
