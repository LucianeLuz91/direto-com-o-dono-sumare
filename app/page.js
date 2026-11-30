'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const CIDADES_FILTRO = [
  'Todas as cidades',
  'Sumaré',
  'São Paulo (Capital)',
  'Campinas',
  'Hortolândia',
  'Valinhos',
  'Vinhedo',
  'Paulínia',
  'Nova Odessa',
  'Americana',
  'Outras cidades da região',
];

const ESTILO_PAGINA = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  color: '#111827',
  backgroundColor: '#f7f8fa',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='560' height='560' viewBox='0 0 560 560'%3E%3Cg fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M65 555 C90 410, 150 295, 215 175' stroke='%23c4b5fd' stroke-opacity='0.26' stroke-width='2'/%3E%3Cpath d='M130 355 C76 332, 70 272, 118 252 C150 276, 148 320, 130 355 Z' fill='%23f5d0fe' fill-opacity='0.24' stroke='%23d8b4fe' stroke-opacity='0.35' stroke-width='1.5'/%3E%3Cpath d='M155 305 C188 255, 245 258, 256 305 C228 335, 182 328, 155 305 Z' fill='%23e9d5ff' fill-opacity='0.22' stroke='%23c084fc' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M195 220 C158 175, 178 122, 226 128 C252 162, 232 204, 195 220 Z' fill='%23fce7f3' fill-opacity='0.28' stroke='%23f472b6' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M215 175 C262 140, 316 165, 304 214 C270 236, 232 214, 215 175 Z' fill='%23f5d0fe' fill-opacity='0.22' stroke='%23e879f9' stroke-opacity='0.3' stroke-width='1.5'/%3E%3Cpath d='M465 555 C440 420, 400 335, 355 250' stroke='%23c4b5fd' stroke-opacity='0.24' stroke-width='2'/%3E%3Cpath d='M410 365 C462 345, 480 290, 438 265 C402 282, 394 328, 410 365 Z' fill='%23ddd6fe' fill-opacity='0.2' stroke='%23c084fc' stroke-opacity='0.28' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E\")",
};

const ESTILO_CONTAINER = {
  maxWidth: '430px',
  width: '100%',
  margin: '0 auto',
  padding: '0 16px',
  boxSizing: 'border-box',
};

const ESTILO_CARTAO = {
  backgroundColor: '#ffffff',
  borderRadius: '28px',
  border: '1px solid #eceef2',
  boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
  padding: '20px',
  boxSizing: 'border-box',
};

function normalizarCategoria(cat) {
  const texto = String(cat || '').toLowerCase();
  if (texto.startsWith('imóv') || texto.startsWith('imov')) return 'Imóveis';
  if (texto.startsWith('veíc') || texto.startsWith('veic')) return 'Veículos';
  return String(cat || '');
}

function formatarPreco(valor) {
  const num = Number(valor || 0);
  if (!num) return 'Sob consulta';
  return `R$ ${num.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

function montarLinkWhatsapp(numero, titulo) {
  const digitos = String(numero || '').replace(/\D/g, '');
  if (!digitos) return '';
  const comPais = digitos.startsWith('55') ? digitos : `55${digitos}`;
  const msg = encodeURIComponent(
    `Olá! Vi o anúncio "${titulo || 'Direto com o Dono'}" no Direto com o Dono e gostaria de mais informações.`
  );
  return `https://wa.me/${comPais}?text=${msg}`;
}

function CartaoAnuncio({ item }) {
  const [imgErro, setImgErro] = useState(false);
  const temFoto = Boolean(item?.imagem_url) && !imgErro;
  const linkZap = montarLinkWhatsapp(item?.whatsapp, item?.titulo);
  const catNormalizada = normalizarCategoria(item?.categoria);

  return (
    <article
      style={{
        ...ESTILO_CARTAO,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {temFoto && (
        <img
          src={item.imagem_url}
          alt={item.titulo || 'Foto do anúncio'}
          onError={() => setImgErro(true)}
          style={{
            width: '100%',
            height: '190px',
            objectFit: 'cover',
            borderRadius: '18px',
            border: '1px solid #eef0f4',
          }}
        />
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <span
          style={{
            borderRadius: '999px',
            backgroundColor: '#f3e8ff',
            color: '#7e22ce',
            padding: '4px 12px',
            fontSize: '11px',
            fontWeight: 700,
          }}
        >
          {catNormalizada || item?.categoria || 'Anúncio'}
        </span>

        {item?.destaque && (
          <span
            style={{
              borderRadius: '999px',
              backgroundColor: '#fef3c7',
              color: '#b45309',
              padding: '4px 10px',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            ★ Destaque
          </span>
        )}
      </div>

      <div>
        <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>
          {item?.titulo || 'Sem título'}
        </h3>
        <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>
          {[item?.bairro, item?.cidade || 'Sumaré'].filter(Boolean).join(' • ')}
        </p>
      </div>

      <p style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#059669' }}>
        {formatarPreco(item?.preco)}
      </p>

      {item?.descricao && (
        <p style={{ margin: 0, fontSize: '13px', color: '#4b5563', lineHeight: 1.5 }}>
          {item.descricao}
        </p>
      )}

      {linkZap && (
        <a
          href={linkZap}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'block',
            width: '100%',
            borderRadius: '14px',
            backgroundColor: '#059669',
            color: '#ffffff',
            padding: '12px 16px',
            fontSize: '14px',
            fontWeight: 600,
            textAlign: 'center',
            textDecoration: 'none',
            boxSizing: 'border-box',
          }}
        >
          💬 Chamar no WhatsApp
        </a>
      )}
    </article>
  );
}

export default function VitrinePage() {
  const [anuncios, setAnuncios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todos');
  const [cidadeSelecionada, setCidadeSelecionada] = useState('Todas as cidades');

  useEffect(() => {
    if (!supabase) {
      setCarregando(false);
      return;
    }

    async function carregar() {
      try {
        const { data, error } = await supabase
          .from('anuncio')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data)) {
          setAnuncios(data);
        }
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, []);

  const negociosFechadosSite = (Array.isArray(anuncios) ? anuncios : []).filter(
    (item) => item?.status === 'concluido' && item?.fechado_pelo_site
  ).length;

  const anunciosVisiveis = (Array.isArray(anuncios) ? anuncios : []).filter(
    (item) => {
      if (!item) return false;
      const statusOk = !item.status || item.status === 'ativo';
      const catItem = normalizarCategoria(item.categoria);
      const catFiltro =
        categoriaAtiva === 'Todos'
          ? 'Todos'
          : normalizarCategoria(categoriaAtiva);
      const catOk = catFiltro === 'Todos' || catItem === catFiltro;

      const cidadeOk =
        cidadeSelecionada === 'Todas as cidades' ||
        !item.cidade ||
        item.cidade === cidadeSelecionada;

      const termo = String(busca || '').trim().toLowerCase();
      const buscaOk =
        !termo ||
        [item.titulo, item.bairro, item.cidade, item.descricao]
          .filter(Boolean)
          .some((campo) => String(campo).toLowerCase().includes(termo));

      return statusOk && catOk && cidadeOk && buscaOk;
    }
  );

  return (
    <div style={ESTILO_PAGINA}>
      <header
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          borderBottom: '1px solid #e5e7eb',
          padding: '14px 0',
        }}
      >
        <div
          style={{
            ...ESTILO_CONTAINER,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #10b981 0%, #14b8a6 50%, #7c3aed 100%)',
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
              <p style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
                Direto com o Dono
              </p>
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 500, color: '#7c3aed', lineHeight: 1.3 }}>
                Sumaré, Região e São Paulo
              </p>
            </div>
          </div>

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
        </div>
      </header>

      <main
        style={{
          ...ESTILO_CONTAINER,
          flex: 1,
          paddingTop: '24px',
          paddingBottom: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <section style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <span
              style={{
                display: 'inline-block',
                borderRadius: '999px',
                backgroundColor: '#ffffff',
                border: '1px solid #f1f3f7',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#7c3aed',
              }}
            >
              🌸 Anunciantes verificados • Zero comissão
            </span>
          </div>

          <h1 style={{ margin: 0, fontSize: '30px', fontWeight: 800, color: '#111827', lineHeight: 1.15 }}>
            Imóveis e veículos <span style={{ color: '#059669' }}>direto</span> com o proprietário
          </h1>

          <p style={{ margin: 0, fontSize: '14px', color: '#4b5563', lineHeight: 1.55 }}>
            Negocie diretamente com donos verificados em Sumaré, Campinas, Hortolândia, Valinhos, Vinhedo, região e São Paulo capital. Mais transparência, agilidade e segurança sem intermediários.
          </p>
        </section>

        {/* Busca e filtros */}
        <section style={{ ...ESTILO_CARTAO, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="🔍 Buscar por bairro, cidade ou modelo..."
            style={{
              width: '100%',
              borderRadius: '14px',
              border: '1px solid #d1d5db',
              padding: '12px 14px',
              fontSize: '14px',
              color: '#111827',
              boxSizing: 'border-box',
            }}
          />

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['Todos', 'Imóveis', 'Veículos'].map((cat) => {
              const ativo = categoriaAtiva === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoriaAtiva(cat)}
                  style={{
                    flex: 1,
                    borderRadius: '14px',
                    border: ativo ? 'none' : '1px solid #e5e7eb',
                    backgroundColor: ativo ? '#059669' : '#ffffff',
                    color: ativo ? '#ffffff' : '#111827',
                    padding: '10px 12px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {cat === 'Todos' ? '✨ Todos' : cat === 'Imóveis' ? '🏠 Imóveis' : '🚗 Veículos'}
                </button>
              );
            })}
          </div>

          <select
            value={cidadeSelecionada}
            onChange={(e) => setCidadeSelecionada(e.target.value)}
            style={{
              width: '100%',
              borderRadius: '14px',
              border: '1px solid #d1d5db',
              backgroundColor: '#ffffff',
              padding: '12px 14px',
              fontSize: '14px',
              color: '#111827',
              boxSizing: 'border-box',
            }}
          >
            {CIDADES_FILTRO.map((cidade) => (
              <option key={cidade} value={cidade}>
                📍 {cidade}
              </option>
            ))}
          </select>
        </section>

        {/* Selos rápidos */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <span style={{ backgroundColor: '#ffffff', border: '1px solid #eceef2', borderRadius: '999px', padding: '6px 14px', fontSize: '12px', fontWeight: 500, color: '#374151' }}>
            🛡️ Proprietários com identidade verificada
          </span>
          <span style={{ backgroundColor: '#ffffff', border: '1px solid #eceef2', borderRadius: '999px', padding: '6px 14px', fontSize: '12px', fontWeight: 500, color: '#374151' }}>
            💬 Negociação direta no WhatsApp
          </span>
          <span style={{ backgroundColor: '#ffffff', border: '1px solid #eceef2', borderRadius: '999px', padding: '6px 14px', fontSize: '12px', fontWeight: 500, color: '#374151' }}>
            🌸 Sumaré, região e São Paulo capital
          </span>
          {negociosFechadosSite > 0 && (
            <span style={{ backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '999px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, color: '#047857' }}>
              ✓ {negociosFechadosSite} {negociosFechadosSite === 1 ? 'negócio fechado' : 'negócios fechados'} direto pelo site
            </span>
          )}
        </div>

        {/* Lista de anúncios */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#111827' }}>
              Destaques na Região e São Paulo
            </h2>
            <span
              style={{
                borderRadius: '999px',
                backgroundColor: '#d1fae5',
                color: '#065f46',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              {anunciosVisiveis.length}{' '}
              {anunciosVisiveis.length === 1 ? 'anúncio encontrado' : 'anúncios encontrados'}
            </span>
          </div>

          {carregando ? (
            <div style={{ ...ESTILO_CARTAO, textAlign: 'center', fontSize: '14px', color: '#4b5563' }}>
              Carregando anúncios...
            </div>
          ) : anunciosVisiveis.length === 0 ? (
            <div style={{ ...ESTILO_CARTAO, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '28px' }}>🌸</div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                Seja um dos primeiros a anunciar nesta cidade!
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#4b5563', lineHeight: 1.5 }}>
                Nenhum anúncio corresponde à sua busca no momento. Publique gratuitamente o seu imóvel ou veículo.
              </p>
              <Link
                href="/painel"
                style={{
                  display: 'block',
                  borderRadius: '14px',
                  backgroundColor: '#7c3aed',
                  color: '#ffffff',
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Publicar Meu Primeiro Anúncio
              </Link>
            </div>
          ) : (
            anunciosVisiveis.map((item, idx) => (
              <CartaoAnuncio key={item.id ?? idx} item={item} />
            ))
          )}
        </section>
      </main>

      <footer
        style={{
          marginTop: '24px',
          backgroundColor: '#0b0f19',
          color: '#ffffff',
          padding: '28px 16px',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: '0 0 6px', fontSize: '15px', fontWeight: 700, color: '#ffffff' }}>
          🌸 Direto com o Dono
        </p>
        <p style={{ margin: '0 auto', fontSize: '12px', color: '#9ca3af', maxWidth: '320px', lineHeight: 1.5 }}>
          Plataforma de classificados diretos em Sumaré, região e São Paulo capital. Negocie sempre diretamente com o proprietário.
        </p>
      </footer>
    </div>
  );
}
