'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import {
  CabecalhoOrquidea,
  FundoOrquideas,
  RodapeOrquidea,
  SecaoPlanos,
} from '../componentes/VisualOrquidea';

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return createClient(supabaseUrl, supabaseAnonKey);
}

function normalizarWhatsappBR(numero) {
  const apenasDigitos = String(numero || '').replace(/\D/g, '');
  if (!apenasDigitos) return '5519999999999';
  return apenasDigitos.startsWith('55') ? apenasDigitos : `55${apenasDigitos}`;
}

export default function Painel() {
  const router = useRouter();
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [meusAnuncios, setMeusAnuncios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [processandoPlano, setProcessandoPlano] = useState(false);

  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Imóvel');
  const [bairro, setBairro] = useState('');
  const [preco, setPreco] = useState('');
  const [whatsappAnuncio, setWhatsappAnuncio] = useState('');
  const [descricao, setDescricao] = useState('');
  const [fotoAnuncio, setFotoAnuncio] = useState(null);
  const [enviandoAnuncio, setEnviandoAnuncio] = useState(false);

  const [docIdentidade, setDocIdentidade] = useState(null);
  const [enviandoDoc, setEnviandoDoc] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    const supabase = getSupabase();
    if (!supabase) {
      setCarregando(false);
      return;
    }

    const { data: authData } = await supabase.auth.getUser();
    if (!authData?.user) {
      router.push('/entrar');
      return;
    }

    const user = authData.user;
    setUsuario(user);

    const { data: perfilData } = await supabase
      .from('perfis')
      .select('*')
      .eq('id', user.id)
      .single();

    const meta = user.user_metadata || {};
    const perfilResolvido = perfilData || {
      id: user.id,
      nome: meta.nome || '',
      whatsapp: meta.whatsapp || '',
      cpf: meta.cpf || '',
      plano: 'gratis',
      verificado: false,
      documento_url: null,
    };

    setPerfil(perfilResolvido);
    if (!whatsappAnuncio && perfilResolvido.whatsapp) {
      setWhatsappAnuncio(perfilResolvido.whatsapp);
    }

    const { data: anunciosData } = await supabase
      .from('anuncio')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    setMeusAnuncios(anunciosData || []);
    setCarregando(false);
  }

  function obterLimitePlano(planoAtual) {
    if (planoAtual === 'premium') return Infinity;
    if (planoAtual === 'recomendado') return 5;
    return 1;
  }

  async function enviarDocumento(e) {
    e.preventDefault();
    if (!docIdentidade || !usuario) return;

    const supabase = getSupabase();
    if (!supabase) {
      alert('Configuração do Supabase indisponível no momento.');
      return;
    }

    setEnviandoDoc(true);

    const extensao = docIdentidade.name.split('.').pop();
    const caminho = `${usuario.id}/documento.${extensao}`;

    const { error: uploadError } = await supabase.storage
      .from('documentos')
      .upload(caminho, docIdentidade, { upsert: true });

    if (!uploadError) {
      await supabase
        .from('perfis')
        .upsert({
          id: usuario.id,
          nome: perfil?.nome || usuario.user_metadata?.nome || '',
          whatsapp: perfil?.whatsapp || usuario.user_metadata?.whatsapp || '',
          cpf: perfil?.cpf || usuario.user_metadata?.cpf || '',
          plano: perfil?.plano || 'gratis',
          documento_url: caminho,
          verificado: perfil?.verificado || false,
        });
      alert('Documento enviado com sucesso! Seu perfil agora consta como Em análise para verificação.');
      carregarDados();
    } else {
      alert('Erro ao enviar documento: ' + uploadError.message);
    }
    setEnviandoDoc(false);
  }

  async function criarAnuncio(e) {
    e.preventDefault();
    if (!usuario) return;

    const supabase = getSupabase();
    if (!supabase) {
      alert('Configuração do Supabase indisponível no momento.');
      return;
    }

    const planoAtual = perfil?.plano || 'gratis';
    const limite = obterLimitePlano(planoAtual);

    if (meusAnuncios.length >= limite) {
      alert(
        planoAtual === 'gratis'
          ? 'No plano Grátis Limitado você pode ter até 1 anúncio ativo. Escolha o plano Recomendado ou Premium abaixo!'
          : 'Você atingiu o limite de 5 anúncios do plano Recomendado. Faça upgrade para o plano Premium com anúncios ilimitados!'
      );
      return;
    }

    setEnviandoAnuncio(true);
    let urlPublica = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80';

    if (fotoAnuncio) {
      const ext = fotoAnuncio.name.split('.').pop();
      const nomeArquivo = `${usuario.id}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('fotos-anuncios')
        .upload(nomeArquivo, fotoAnuncio);

      if (!upErr) {
        const { data: pubData } = supabase.storage
          .from('fotos-anuncios')
          .getPublicUrl(nomeArquivo);
        urlPublica = pubData.publicUrl;
      }
    }

    const zapLimpo = normalizarWhatsappBR(whatsappAnuncio || perfil?.whatsapp);
    const temDestaque = planoAtual === 'recomendado' || planoAtual === 'premium';

    const { error } = await supabase.from('anuncio').insert({
      user_id: usuario.id,
      titulo,
      categoria,
      bairro: bairro || 'Sumaré/SP',
      preco,
      descricao,
      whatsapp: zapLimpo,
      imagem_url: urlPublica,
      destaque: temDestaque,
    });

    if (error) {
      alert('Erro ao publicar: ' + error.message);
    } else {
      setTitulo('');
      setBairro('');
      setPreco('');
      setDescricao('');
      setFotoAnuncio(null);
      carregarDados();
    }
    setEnviandoAnuncio(false);
  }

  async function excluirAnuncio(id) {
    if (!confirm('Desejas mesmo remover este anúncio?')) return;

    const supabase = getSupabase();
    if (!supabase) {
      alert('Configuração do Supabase indisponível no momento.');
      return;
    }

    await supabase.from('anuncio').delete().eq('id', id);
    carregarDados();
  }

  async function sair() {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push('/');
  }

  async function lidarComPlano(plano) {
    const planoId = typeof plano === 'string' ? plano : plano?.id;

    if (!planoId || planoId === 'gratis') {
      const el = document.getElementById('novo-anuncio');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (!usuario?.id) {
      alert('Faça login novamente para escolher um plano.');
      router.push('/entrar');
      return;
    }

    try {
      setProcessandoPlano(true);
      const res = await fetch('/api/mercadopago/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planoId,
          userId: usuario.id,
          userEmail: usuario.email,
        }),
      });

      const data = await res.json();

      if (res.ok && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        alert(data.error || 'Não foi possível abrir o checkout do Mercado Pago.');
      }
    } catch {
      alert('Erro de conexão ao iniciar o pagamento.');
    } finally {
      setProcessandoPlano(false);
    }
  }

  if (carregando) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#faf8f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#475569',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        🌸 A carregar painel...
      </div>
    );
  }

  const planoAtual = perfil?.plano || 'gratis';
  const limiteAnuncios = obterLimitePlano(planoAtual);
  const textoPlano =
    planoAtual === 'premium'
      ? 'Premium Acessível (Ilimitado)'
      : planoAtual === 'recomendado'
      ? 'Recomendado (Até 5 anúncios)'
      : 'Grátis Limitado (1 anúncio)';

  const cardStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: '20px',
    border: '1px solid rgba(147, 51, 234, 0.14)',
    padding: '24px',
    boxShadow: '0 10px 26px rgba(15, 23, 42, 0.05)',
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
  };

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
      <FundoOrquideas />

      <CabecalhoOrquidea
        direita={
          <>
            <Link
              href="/"
              style={{
                textDecoration: 'none',
                color: '#065f46',
                fontWeight: '700',
                fontSize: '13px',
                padding: '8px 12px',
                borderRadius: '10px',
                backgroundColor: '#ecfdf5',
                whiteSpace: 'nowrap',
              }}
            >
              ← Vitrine
            </Link>
            <button
              type="button"
              onClick={sair}
              style={{
                backgroundColor: '#fef2f2',
                color: '#dc2626',
                border: '1px solid #fecaca',
                borderRadius: '10px',
                padding: '8px 12px',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Terminar sessão
            </button>
          </>
        }
      />

      <main style={{ position: 'relative', zIndex: 10, maxWidth: '1040px', margin: '0 auto', padding: '36px 20px 24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '22px',
            marginBottom: '28px',
          }}
        >
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h2 style={{ fontSize: '17px', fontWeight: '800', margin: 0 }}>🛡️ Verificação de Identidade</h2>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  backgroundColor: perfil?.verificado ? '#dcfce7' : perfil?.documento_url ? '#fef3c7' : '#f1f5f9',
                  color: perfil?.verificado ? '#166534' : perfil?.documento_url ? '#92400e' : '#475569',
                }}
              >
                {perfil?.verificado ? '✅ Verificado' : perfil?.documento_url ? '⏳ Em análise' : 'Pendente'}
              </span>
            </div>
            <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 14px', lineHeight: 1.5 }}>
              Envie seu documento para ganhar o selo <strong>Dono Verificado</strong> e passar mais confiança em negociações diretas no WhatsApp.
            </p>
            {!perfil?.verificado && (
              <form onSubmit={enviarDocumento} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  required
                  onChange={(e) => setDocIdentidade(e.target.files[0])}
                  style={{ fontSize: '12px', color: '#475569' }}
                />
                <button
                  type="submit"
                  disabled={enviandoDoc}
                  style={{
                    backgroundColor: '#0f172a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '11px',
                    padding: '10px 14px',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  {enviandoDoc ? 'A enviar...' : 'Enviar Documento'}
                </button>
              </form>
            )}
          </div>

          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '17px', fontWeight: '800', margin: 0 }}>💎 Seu Plano Atual</h2>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  textTransform: 'uppercase',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  backgroundColor: '#f3e8ff',
                  color: '#7e22ce',
                }}
              >
                {textoPlano}
              </span>
            </div>
            <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 16px', lineHeight: 1.5 }}>
              {limiteAnuncios === Infinity
                ? 'Você tem anúncios ilimitados e destaque contínuo em Sumaré.'
                : `Você utilizou ${meusAnuncios.length} de ${limiteAnuncios} ${
                    limiteAnuncios === 1 ? 'anúncio disponível' : 'anúncios disponíveis'
                  } no seu plano atual.`}
            </p>
            <a
              href="#planos"
              style={{
                display: 'inline-block',
                textDecoration: 'none',
                background: 'linear-gradient(135deg, #7e22ce 0%, #9333ea 100%)',
                color: '#ffffff',
                fontWeight: '700',
                fontSize: '13px',
                padding: '10px 16px',
                borderRadius: '11px',
              }}
            >
              {processandoPlano ? 'A redirecionar...' : 'Ver Planos Grátis, Recomendado e Premium'}
            </a>
          </div>
        </div>

        <section id="novo-anuncio" style={{ ...cardStyle, marginBottom: '28px' }}>
          <h2 style={{ fontSize: '19px', fontWeight: '800', margin: '0 0 16px' }}>Publicar Novo Anúncio</h2>
          <form
            onSubmit={criarAnuncio}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '14px',
            }}
          >
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '5px' }}>
                Título do Anúncio
              </label>
              <input
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Casa 3 dormitórios no Nova Veneza ou Honda Civic 2020"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '5px' }}>
                Categoria
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                style={inputStyle}
              >
                <option value="Imóvel">Imóvel</option>
                <option value="Veículo">Veículo</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '5px' }}>
                Bairro em Sumaré
              </label>
              <input
                type="text"
                required
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                placeholder="Ex: Centro, Matão, Nova Veneza"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '5px' }}>
                Valor
              </label>
              <input
                type="text"
                required
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                placeholder="Ex: R$ 350.000 ou R$ 68.000"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '5px' }}>
                WhatsApp do Proprietário (botão direto)
              </label>
              <input
                type="text"
                required
                value={whatsappAnuncio}
                onChange={(e) => setWhatsappAnuncio(e.target.value)}
                placeholder="Ex: 19999999999"
                style={inputStyle}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '5px' }}>
                Fotografia Principal
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFotoAnuncio(e.target.files[0])}
                style={{ fontSize: '12px', color: '#475569', paddingTop: '6px' }}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '5px' }}>
                Descrição Detalhada
              </label>
              <textarea
                rows={3}
                required
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descreva os detalhes do imóvel ou veículo, estado de conservação, documentação..."
                style={inputStyle}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <button
                type="submit"
                disabled={enviandoAnuncio}
                style={{
                  background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 22px',
                  fontSize: '14px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
                }}
              >
                {enviandoAnuncio ? 'A publicar...' : 'Publicar Anúncio Agora'}
              </button>
            </div>
          </form>
        </section>

        <section>
          <h2 style={{ fontSize: '19px', fontWeight: '800', margin: '0 0 14px' }}>
            Os Meus Anúncios ({meusAnuncios.length})
          </h2>
          {meusAnuncios.length === 0 ? (
            <div style={{ ...cardStyle, fontSize: '14px', color: '#64748b' }}>
              Ainda não publicaste nenhum anúncio.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {meusAnuncios.map((item) => (
                <div
                  key={item.id}
                  style={{
                    ...cardStyle,
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#7e22ce' }}>{item.categoria}</span>
                    <h3 style={{ fontSize: '16px', fontWeight: '800', margin: '3px 0' }}>{item.titulo}</h3>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
                      {item.bairro} • <strong>{item.preco}</strong> • WhatsApp: <strong>{item.whatsapp}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => excluirAnuncio(item.id)}
                    style={{
                      backgroundColor: '#fef2f2',
                      color: '#dc2626',
                      border: '1px solid #fecaca',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Excluir
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <SecaoPlanos planoAtual={planoAtual} onSelecionarPlano={lidarComPlano} />

      <RodapeOrquidea />
    </div>
  );
}
