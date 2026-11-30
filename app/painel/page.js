'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const BUCKET_VERIFICACAO = 'documentos';
const BUCKET_ANUNCIOS = 'fotos-anuncios';

const CIDADES_DISPONIVEIS = [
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
  padding: '24px',
  boxSizing: 'border-box',
};

const ESTILO_LABEL = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 600,
  color: '#1f2937',
  marginBottom: '6px',
};

const ESTILO_INPUT = {
  width: '100%',
  borderRadius: '14px',
  border: '1px solid #d1d5db',
  backgroundColor: '#ffffff',
  padding: '12px 16px',
  fontSize: '14px',
  color: '#111827',
  boxSizing: 'border-box',
};

function estiloBotao({ bg = '#059669', color = '#ffffff', border = 'none', full = true }) {
  return {
    width: full ? '100%' : 'auto',
    borderRadius: '14px',
    backgroundColor: bg,
    color,
    border,
    padding: '13px 16px',
    fontSize: '14px',
    fontWeight: 600,
    textAlign: 'center',
    textDecoration: 'none',
    cursor: 'pointer',
    boxSizing: 'border-box',
    display: 'inline-block',
  };
}

function rotuloVerificacao(status) {
  switch (status) {
    case 'verificado':
      return {
        texto: 'Dono Verificado',
        corFundo: '#d1fae5',
        corTexto: '#065f46',
      };
    case 'em_analise':
      return {
        texto: 'Em Análise',
        corFundo: '#fef3c7',
        corTexto: '#92400e',
      };
    case 'recusado':
      return {
        texto: 'Recusado',
        corFundo: '#ffe4e6',
        corTexto: '#be123c',
      };
    default:
      return {
        texto: 'Pendente',
        corFundo: '#f1f5f9',
        corTexto: '#334155',
      };
  }
}

function formatarCpf(valor) {
  const digitos = (valor || '').replace(/\D/g, '').slice(0, 11);
  return digitos
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function extrairCaminhoStorage(valorOuUrl) {
  if (!valorOuUrl) return '';
  if (!valorOuUrl.startsWith('http')) return valorOuUrl;
  const marcador = `/object/public/${BUCKET_VERIFICACAO}/`;
  const idx = valorOuUrl.indexOf(marcador);
  if (idx !== -1) {
    return decodeURIComponent(valorOuUrl.slice(idx + marcador.length).split('?')[0]);
  }
  return '';
}

async function resolverUrlImagem(valorOuUrl) {
  if (!valorOuUrl) return '';
  const caminho = extrairCaminhoStorage(valorOuUrl);
  if (caminho) {
    const { data: signed } = await supabase.storage
      .from(BUCKET_VERIFICACAO)
      .createSignedUrl(caminho, 3600);
    if (signed?.signedUrl) return signed.signedUrl;
  }
  return valorOuUrl.startsWith('http') ? valorOuUrl : '';
}

export default function PainelPage() {
  const [userId, setUserId] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const [perfil, setPerfil] = useState({
    plano: 'gratuito',
    plano_expira_em: null,
    limite_anuncios: 1,
    nome: '',
    whatsapp: '',
    cpf: '',
    status_verificacao: 'pendente',
    documento_url: '',
    selfie_url: '',
  });
  const [anuncios, setAnuncios] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Identificação e verificação
  const [nomePerfil, setNomePerfil] = useState('');
  const [whatsappPerfil, setWhatsappPerfil] = useState('');
  const [cpfIdentidade, setCpfIdentidade] = useState('');
  const [arquivoDocumento, setArquivoDocumento] = useState(null);
  const [previewDocumento, setPreviewDocumento] = useState('');
  const [documentoGuardado, setDocumentoGuardado] = useState('');
  const [arquivoSelfie, setArquivoSelfie] = useState(null);
  const [previewSelfie, setPreviewSelfie] = useState('');
  const [selfieGuardada, setSelfieGuardada] = useState('');
  const [salvandoIdentidade, setSalvandoIdentidade] = useState(false);
  const [msgIdentidade, setMsgIdentidade] = useState('');

  // Publicar novo anúncio
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Imóveis');
  const [cidade, setCidade] = useState('Sumaré');
  const [bairro, setBairro] = useState('');
  const [preco, setPreco] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [arquivoAnuncio, setArquivoAnuncio] = useState(null);
  const [previewAnuncio, setPreviewAnuncio] = useState('');
  const [imagemUrl, setImagemUrl] = useState('');
  const [descricao, setDescricao] = useState('');
  const [salvandoAnuncio, setSalvandoAnuncio] = useState(false);
  const [msgAnuncio, setMsgAnuncio] = useState('');

  // Concluir negócio
  const [anuncioConcluindo, setAnuncioConcluindo] = useState(null);

  // Configuração e pagamento Pix / Cartão
  const [planoSelecionado, setPlanoSelecionado] = useState(null);
  const [cpfPagamento, setCpfPagamento] = useState('');
  const [chavePixReferencia, setChavePixReferencia] = useState('');
  const [carregandoPix, setCarregandoPix] = useState(false);
  const [carregandoCartao, setCarregandoCartao] = useState(false);
  const [erroPix, setErroPix] = useState('');
  const [dadosPix, setDadosPix] = useState(null);
  const [copiado, setCopiado] = useState(false);

  async function carregarDados() {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data?.user) {
        setCarregando(false);
        return;
      }

      const user = data.user;
      setUserId(user.id);
      setUserEmail(user.email || '');

      let { data: dadosPerfil } = await supabase
        .from('perfis')
        .select(
          'nome, whatsapp, cpf, plano, plano_expira_em, limite_anuncios, status_verificacao, documento_url, selfie_url'
        )
        .eq('id', user.id)
        .maybeSingle();

      if (!dadosPerfil) {
        const perfilInicial = {
          id: user.id,
          nome: user.user_metadata?.nome || user.user_metadata?.full_name || '',
          whatsapp: '',
          cpf: '',
          plano: 'gratuito',
          limite_anuncios: 1,
          status_verificacao: 'pendente',
          documento_url: '',
          selfie_url: '',
        };

        const { data: criado } = await supabase
          .from('perfis')
          .upsert(perfilInicial, { onConflict: 'id' })
          .select(
            'nome, whatsapp, cpf, plano, plano_expira_em, limite_anuncios, status_verificacao, documento_url, selfie_url'
          )
          .maybeSingle();

        dadosPerfil = criado || perfilInicial;
      }

      const expirou =
        dadosPerfil.plano_expira_em &&
        new Date(dadosPerfil.plano_expira_em) < new Date();

      const cpfSalvo = formatarCpf(dadosPerfil.cpf || '');

      const perfilNormalizado = {
        plano: expirou ? 'gratuito' : dadosPerfil.plano || 'gratuito',
        plano_expira_em: dadosPerfil.plano_expira_em || null,
        limite_anuncios: expirou ? 1 : dadosPerfil.limite_anuncios || 1,
        nome: dadosPerfil.nome || '',
        whatsapp: dadosPerfil.whatsapp || '',
        cpf: cpfSalvo,
        status_verificacao: dadosPerfil.status_verificacao || 'pendente',
        documento_url: dadosPerfil.documento_url || '',
        selfie_url: dadosPerfil.selfie_url || '',
      };

      setPerfil(perfilNormalizado);
      setNomePerfil(perfilNormalizado.nome);
      setWhatsappPerfil(perfilNormalizado.whatsapp);
      setCpfIdentidade(cpfSalvo);
      setCpfPagamento((atual) => atual || cpfSalvo);
      setDocumentoGuardado(perfilNormalizado.documento_url);
      setSelfieGuardada(perfilNormalizado.selfie_url);

      const [urlDocVisivel, urlSelfieVisivel] = await Promise.all([
        resolverUrlImagem(perfilNormalizado.documento_url),
        resolverUrlImagem(perfilNormalizado.selfie_url),
      ]);

      setPreviewDocumento(urlDocVisivel);
      setPreviewSelfie(urlSelfieVisivel);

      if (!whatsapp && perfilNormalizado.whatsapp) {
        setWhatsapp(perfilNormalizado.whatsapp);
      }

      const { data: listaAnuncios } = await supabase
        .from('anuncio')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setAnuncios(listaAnuncios || []);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function selecionarArquivoFoto(e, tipo) {
    const file = e.target.files?.[0];
    if (!file) return;

    const urlTemporaria = URL.createObjectURL(file);
    if (tipo === 'documento') {
      setArquivoDocumento(file);
      setPreviewDocumento(urlTemporaria);
    } else if (tipo === 'selfie') {
      setArquivoSelfie(file);
      setPreviewSelfie(urlTemporaria);
    } else if (tipo === 'anuncio') {
      setArquivoAnuncio(file);
      setPreviewAnuncio(urlTemporaria);
    }
  }

  async function enviarArquivoParaStorage(file, prefixo, bucket = BUCKET_VERIFICACAO) {
    const extensao = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const caminho = `${userId}/${prefixo}-${Date.now()}.${extensao}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(caminho, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type || 'image/jpeg',
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    if (bucket === BUCKET_ANUNCIOS) {
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(caminho);
      return pub?.publicUrl || caminho;
    }

    return caminho;
  }

  async function encerrarSessao() {
    await supabase.auth.signOut();
    window.location.href = '/entrar';
  }

  async function salvarIdentidade(e) {
    e.preventDefault();
    if (!userId) return;

    setMsgIdentidade('');
    const cpfLimpo = cpfIdentidade.replace(/\D/g, '');

    if (!nomePerfil.trim()) {
      setMsgIdentidade('Informe o seu nome completo para identificação.');
      return;
    }

    if (cpfLimpo && cpfLimpo.length !== 11) {
      setMsgIdentidade('O CPF deve conter 11 dígitos.');
      return;
    }

    const temDocumento = Boolean(arquivoDocumento || documentoGuardado);
    const temSelfie = Boolean(arquivoSelfie || selfieGuardada);

    if (!temDocumento && !temSelfie) {
      setMsgIdentidade(
        'Adicione ou tire a foto do documento ou da selfie para enviar à verificação.'
      );
      return;
    }

    setSalvandoIdentidade(true);
    try {
      let caminhoDocFinal = documentoGuardado;
      let caminhoSelfieFinal = selfieGuardada;

      if (arquivoDocumento) {
        caminhoDocFinal = await enviarArquivoParaStorage(arquivoDocumento, 'documento');
      }

      if (arquivoSelfie) {
        caminhoSelfieFinal = await enviarArquivoParaStorage(arquivoSelfie, 'selfie');
      }

      const proximoStatus =
        perfil.status_verificacao === 'verificado' ? 'verificado' : 'em_analise';

      const payloadPerfil = {
        id: userId,
        nome: nomePerfil.trim(),
        whatsapp: whatsappPerfil.trim(),
        documento_url: caminhoDocFinal,
        selfie_url: caminhoSelfieFinal,
        status_verificacao: proximoStatus,
      };

      if (cpfLimpo) {
        payloadPerfil.cpf = cpfLimpo;
      }

      const { error } = await supabase
        .from('perfis')
        .upsert(payloadPerfil, { onConflict: 'id' });

      if (error) {
        setMsgIdentidade('Erro ao salvar: ' + error.message);
        return;
      }

      if (cpfLimpo) {
        setCpfPagamento(formatarCpf(cpfLimpo));
      }

      setArquivoDocumento(null);
      setArquivoSelfie(null);
      setMsgIdentidade('Identificação e fotos enviadas com sucesso!');
      await carregarDados();
    } catch (err) {
      setMsgIdentidade(
        'Erro ao enviar foto: ' + (err?.message || 'verifique o bucket no Supabase')
      );
    } finally {
      setSalvandoIdentidade(false);
    }
  }

  const anunciosAtivos = anuncios.filter((a) => a.status === 'ativo').length;
  const vagasDisponiveis = Math.max(0, perfil.limite_anuncios - anunciosAtivos);
  const badgeIdentidade = rotuloVerificacao(perfil.status_verificacao);

  async function publicarAnuncio(e) {
    e.preventDefault();
    setMsgAnuncio('');

    if (vagasDisponiveis <= 0) {
      setMsgAnuncio(
        'Você atingiu o limite de anúncios ativos do seu plano. Pause ou encerre um anúncio para liberar vaga.'
      );
      return;
    }

    setSalvandoAnuncio(true);
    try {
      let urlFinalImagem = imagemUrl.trim();

      if (arquivoAnuncio) {
        urlFinalImagem = await enviarArquivoParaStorage(
          arquivoAnuncio,
          'anuncio',
          BUCKET_ANUNCIOS
        );
      }

      const temDestaque =
        perfil.plano === 'recomendado' || perfil.plano === 'premium';

      const { error } = await supabase.from('anuncio').insert([
        {
          user_id: userId,
          titulo,
          categoria,
          cidade,
          bairro,
          preco: Number(preco) || 0,
          whatsapp,
          imagem_url: urlFinalImagem,
          descricao,
          destaque: temDestaque,
          status: 'ativo',
        },
      ]);

      if (error) {
        setMsgAnuncio('Erro ao publicar anúncio: ' + error.message);
        return;
      }

      setTitulo('');
      setCidade('Sumaré');
      setBairro('');
      setPreco('');
      setArquivoAnuncio(null);
      setPreviewAnuncio('');
      setImagemUrl('');
      setDescricao('');
      setMsgAnuncio('Anúncio publicado com sucesso!');
      await carregarDados();
    } catch (err) {
      setMsgAnuncio(
        'Erro ao enviar foto do anúncio: ' + (err?.message || 'tente novamente')
      );
    } finally {
      setSalvandoAnuncio(false);
    }
  }

  async function excluirOuEncerrar(item) {
    await supabase.from('anuncio').delete().eq('id', item.id);
    await carregarDados();
  }

  async function finalizarNegocio(fechouPeloSite) {
    if (!anuncioConcluindo) return;

    await supabase
      .from('anuncio')
      .update({
        status: 'concluido',
        fechado_pelo_site: fechouPeloSite,
        atualizado_em: new Date().toISOString(),
      })
      .eq('id', anuncioConcluindo.id);

    setAnuncioConcluindo(null);
    await carregarDados();
  }

  async function gerarPagamentoPix(planoId) {
    if (!userId) return;

    const cpfNumerico = (cpfPagamento || cpfIdentidade || '').replace(
      /\D/g,
      ''
    );
    if (cpfNumerico.length !== 11) {
      setErroPix('Informe um CPF válido com 11 dígitos para gerar o Pix.');
      return;
    }

    setPlanoSelecionado(planoId);
    setErroPix('');
    setDadosPix(null);
    setCopiado(false);
    setCarregandoPix(true);

    try {
      const resposta = await fetch('/api/mercadopago/pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planoId,
          userId,
          userEmail,
          cpf: cpfNumerico,
          chavePix: chavePixReferencia.trim() || undefined,
          nome: nomePerfil || perfil.nome,
        }),
      });

      const resultado = await resposta.json();
      if (!resposta.ok) {
        setErroPix(resultado.error || 'Não foi possível gerar o Pix.');
        return;
      }

      setDadosPix(resultado);
    } catch {
      setErroPix('Erro de ligação ao gerar o Pix.');
    } finally {
      setCarregandoPix(false);
    }
  }

  async function pagarComCartao(planoId) {
    if (!userId) return;
    setErroPix('');
    setCarregandoCartao(true);

    try {
      const resposta = await fetch('/api/mercadopago/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planoId, userId, userEmail }),
      });

      const resultado = await resposta.json();
      if (!resposta.ok || !resultado.init_point) {
        setErroPix(resultado.error || 'Não foi possível abrir o checkout.');
        return;
      }

      window.location.href = resultado.init_point;
    } catch {
      setErroPix('Erro ao iniciar o checkout.');
    } finally {
      setCarregandoCartao(false);
    }
  }

  async function copiarCodigoPix() {
    if (!dadosPix?.qrCode) return;
    await navigator.clipboard.writeText(dadosPix.qrCode);
    setCopiado(true);
  }

  if (carregando) {
    return (
      <div
        style={{
          ...ESTILO_PAGINA,
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div style={{ ...ESTILO_CARTAO, padding: '18px 24px', fontSize: '14px', fontWeight: 500 }}>
          Carregando painel...
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div
        style={{
          ...ESTILO_PAGINA,
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div style={{ ...ESTILO_CARTAO, maxWidth: '400px', width: '100%', textAlign: 'center' }}>
          <p style={{ fontSize: '16px', fontWeight: 700, marginTop: 0, marginBottom: '16px' }}>
            Você precisa estar logado para acessar o painel.
          </p>
          <Link href="/entrar" style={estiloBotao({ bg: '#7c3aed' })}>
            Ir para entrar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={ESTILO_PAGINA}>
      <header
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          borderBottom: '1px solid #e5e7eb',
          padding: '16px 0',
        }}
      >
        <div style={{ ...ESTILO_CONTAINER, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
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
            <div>
              <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>
                Direto com o Dono
              </h1>
              <p style={{ margin: 0, fontSize: '13px', fontWeight: 500, color: '#7c3aed', lineHeight: 1.3 }}>
                Sumaré • Cidade das Orquídeas
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Link
              href="/"
              style={{
                borderRadius: '12px',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                padding: '8px 14px',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              ← Vitrine
            </Link>
            <button
              type="button"
              onClick={encerrarSessao}
              style={{
                borderRadius: '12px',
                backgroundColor: '#fff1f2',
                color: '#e11d48',
                padding: '8px 14px',
                fontSize: '13px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Terminar sessão
            </button>
          </div>
        </div>
      </header>

      <main
        style={{
          ...ESTILO_CONTAINER,
          flex: 1,
          paddingTop: '20px',
          paddingBottom: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {/* Identificação e Verificação */}
        <form onSubmit={salvarIdentidade} style={{ ...ESTILO_CARTAO, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span style={{ fontSize: '20px', lineHeight: 1.2 }} aria-hidden="true">
                🛡️
              </span>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
                Identificação e Verificação
              </h2>
            </div>
            <span
              style={{
                borderRadius: '999px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 600,
                backgroundColor: badgeIdentidade.corFundo,
                color: badgeIdentidade.corTexto,
                flexShrink: 0,
              }}
            >
              {badgeIdentidade.texto}
            </span>
          </div>

          <p style={{ margin: 0, fontSize: '14px', color: '#4b5563', lineHeight: 1.55 }}>
            Preencha sua identificação, CPF e envie ou tire a foto do seu{' '}
            <strong style={{ fontWeight: 600, color: '#111827' }}>documento (RG/CNH)</strong> e da sua{' '}
            <strong style={{ fontWeight: 600, color: '#111827' }}>selfie</strong> para ganhar o selo{' '}
            <strong style={{ fontWeight: 600, color: '#111827' }}>Dono Verificado</strong>.
          </p>

          <div>
            <label style={ESTILO_LABEL}>Nome completo</label>
            <input
              type="text"
              value={nomePerfil}
              onChange={(e) => setNomePerfil(e.target.value)}
              placeholder="Seu nome completo"
              style={ESTILO_INPUT}
            />
          </div>

          <div>
            <label style={ESTILO_LABEL}>CPF do titular</label>
            <input
              type="text"
              inputMode="numeric"
              value={cpfIdentidade}
              onChange={(e) => {
                const formatado = formatarCpf(e.target.value);
                setCpfIdentidade(formatado);
                setCpfPagamento(formatado);
              }}
              placeholder="000.000.000-00"
              style={ESTILO_INPUT}
            />
          </div>

          <div>
            <label style={ESTILO_LABEL}>WhatsApp</label>
            <input
              type="text"
              value={whatsappPerfil}
              onChange={(e) => setWhatsappPerfil(e.target.value)}
              placeholder="19995819397"
              style={ESTILO_INPUT}
            />
          </div>

          {/* Foto do documento */}
          <div
            style={{
              borderRadius: '18px',
              border: '1px dashed #cbd5e1',
              backgroundColor: '#f8fafc',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <label style={{ ...ESTILO_LABEL, marginBottom: 0 }}>
              Foto do documento (RG / CNH)
            </label>
            <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
              Escolha um arquivo da galeria ou tire a foto na hora.
            </p>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <label
                style={{
                  ...estiloBotao({ bg: '#ffffff', color: '#111827', border: '1px solid #d1d5db', full: false }),
                  padding: '9px 12px',
                  fontSize: '12px',
                  flex: 1,
                }}
              >
                📁 Adicionar arquivo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => selecionarArquivoFoto(e, 'documento')}
                  style={{ display: 'none' }}
                />
              </label>

              <label
                style={{
                  ...estiloBotao({ bg: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', full: false }),
                  padding: '9px 12px',
                  fontSize: '12px',
                  flex: 1,
                }}
              >
                📷 Tirar foto
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => selecionarArquivoFoto(e, 'documento')}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            {arquivoDocumento && (
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: '#059669' }}>
                Selecionado: {arquivoDocumento.name}
              </p>
            )}

            {previewDocumento && (
              <img
                src={previewDocumento}
                alt="Prévia do documento"
                onError={() => setPreviewDocumento('')}
                style={{
                  width: '100%',
                  maxHeight: '180px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                }}
              />
            )}

            {!previewDocumento && documentoGuardado && !arquivoDocumento && (
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 500, color: '#047857' }}>
                ✓ Documento enviado para análise
              </p>
            )}
          </div>

          {/* Selfie com documento */}
          <div
            style={{
              borderRadius: '18px',
              border: '1px dashed #cbd5e1',
              backgroundColor: '#f8fafc',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <label style={{ ...ESTILO_LABEL, marginBottom: 0 }}>
              Selfie com documento
            </label>
            <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
              Envie uma foto da galeria ou abra a câmera frontal para tirar sua selfie.
            </p>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <label
                style={{
                  ...estiloBotao({ bg: '#ffffff', color: '#111827', border: '1px solid #d1d5db', full: false }),
                  padding: '9px 12px',
                  fontSize: '12px',
                  flex: 1,
                }}
              >
                📁 Adicionar arquivo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => selecionarArquivoFoto(e, 'selfie')}
                  style={{ display: 'none' }}
                />
              </label>

              <label
                style={{
                  ...estiloBotao({ bg: '#f3e8ff', color: '#7e22ce', border: '1px solid #e9d5ff', full: false }),
                  padding: '9px 12px',
                  fontSize: '12px',
                  flex: 1,
                }}
              >
                🤳 Tirar selfie
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={(e) => selecionarArquivoFoto(e, 'selfie')}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            {arquivoSelfie && (
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: '#7e22ce' }}>
                Selecionado: {arquivoSelfie.name}
              </p>
            )}

            {previewSelfie && (
              <img
                src={previewSelfie}
                alt="Prévia da selfie"
                onError={() => setPreviewSelfie('')}
                style={{
                  width: '100%',
                  maxHeight: '180px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                }}
              />
            )}

            {!previewSelfie && selfieGuardada && !arquivoSelfie && (
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 500, color: '#7e22ce' }}>
                ✓ Selfie enviada para análise
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={salvandoIdentidade}
            style={estiloBotao({ bg: '#141720' })}
          >
            {salvandoIdentidade ? 'Enviando fotos...' : 'Enviar Identificação e Fotos'}
          </button>

          {msgIdentidade && (
            <p
              style={{
                margin: 0,
                fontSize: '13px',
                fontWeight: 500,
                color: '#047857',
                backgroundColor: '#ecfdf5',
                borderRadius: '12px',
                padding: '10px 14px',
              }}
            >
              {msgIdentidade}
            </p>
          )}
        </form>

        {/* Seu Plano Atual */}
        <section style={{ ...ESTILO_CARTAO, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px', lineHeight: 1 }} aria-hidden="true">
              💎
            </span>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827', lineHeight: 1.25 }}>
              Seu Plano Atual
            </h2>
          </div>

          <div>
            <span
              style={{
                display: 'inline-block',
                borderRadius: '999px',
                backgroundColor: '#f3e8ff',
                color: '#7e22ce',
                padding: '4px 14px',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              {perfil.plano} ({perfil.limite_anuncios} {perfil.limite_anuncios === 1 ? 'ANÚNCIO' : 'ANÚNCIOS'})
            </span>
          </div>

          <p style={{ margin: 0, fontSize: '14px', color: '#4b5563', lineHeight: 1.55 }}>
            Você utilizou{' '}
            <strong style={{ fontWeight: 600, color: '#111827' }}>
              {anunciosAtivos} de {perfil.limite_anuncios}
            </strong>{' '}
            anúncios ativos disponíveis no seu plano atual.
            {perfil.plano_expira_em && (
              <>
                {' '}
                Válido até{' '}
                <strong style={{ fontWeight: 600, color: '#111827' }}>
                  {new Date(perfil.plano_expira_em).toLocaleDateString('pt-BR')}
                </strong>
                .
              </>
            )}
          </p>

          <a href="#planos-section" style={estiloBotao({ bg: '#7c3aed' })}>
            Ver Planos Grátis, Recomendado e Premium
          </a>
        </section>

        {/* Publicar Novo Anúncio */}
        <form onSubmit={publicarAnuncio} style={{ ...ESTILO_CARTAO, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 700, color: '#111827', lineHeight: 1.25 }}>
            Publicar Novo Anúncio
          </h2>

          <div>
            <label style={ESTILO_LABEL}>Título do Anúncio</label>
            <input
              required
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: Casa 3 dormitórios no Nova Veneza"
              style={ESTILO_INPUT}
            />
          </div>

          <div>
            <label style={ESTILO_LABEL}>Categoria</label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              style={ESTILO_INPUT}
            >
              <option value="Imóveis">Imóvel</option>
              <option value="Veículos">Veículo</option>
            </select>
          </div>

          <div>
            <label style={ESTILO_LABEL}>Cidade</label>
            <select
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              style={ESTILO_INPUT}
            >
              {CIDADES_DISPONIVEIS.map((nomeCidade) => (
                <option key={nomeCidade} value={nomeCidade}>
                  {nomeCidade}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={ESTILO_LABEL}>Bairro em {cidade}</label>
            <input
              required
              type="text"
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
              placeholder="Ex: Centro, Matão, Nova Veneza"
              style={ESTILO_INPUT}
            />
          </div>

          <div>
            <label style={ESTILO_LABEL}>Valor</label>
            <input
              required
              type="number"
              step="0.01"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              placeholder="Ex: 350000"
              style={ESTILO_INPUT}
            />
          </div>

          <div>
            <label style={ESTILO_LABEL}>WhatsApp do Proprietário (botão direto)</label>
            <input
              required
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="19995819397"
              style={ESTILO_INPUT}
            />
          </div>

          {/* Foto do imóvel ou veículo */}
          <div
            style={{
              borderRadius: '18px',
              border: '1px dashed #cbd5e1',
              backgroundColor: '#f8fafc',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <label style={{ ...ESTILO_LABEL, marginBottom: 0 }}>
              Fotografia Principal do Imóvel ou Veículo
            </label>
            <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
              Envie uma foto da galeria ou tire a foto na hora.
            </p>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <label
                style={{
                  ...estiloBotao({ bg: '#ffffff', color: '#111827', border: '1px solid #d1d5db', full: false }),
                  padding: '9px 12px',
                  fontSize: '12px',
                  flex: 1,
                }}
              >
                📁 Adicionar arquivo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => selecionarArquivoFoto(e, 'anuncio')}
                  style={{ display: 'none' }}
                />
              </label>

              <label
                style={{
                  ...estiloBotao({ bg: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', full: false }),
                  padding: '9px 12px',
                  fontSize: '12px',
                  flex: 1,
                }}
              >
                📷 Tirar foto
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => selecionarArquivoFoto(e, 'anuncio')}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            {arquivoAnuncio && (
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: '#059669' }}>
                Selecionado: {arquivoAnuncio.name}
              </p>
            )}

            {previewAnuncio && (
              <img
                src={previewAnuncio}
                alt="Prévia da foto do anúncio"
                onError={() => setPreviewAnuncio('')}
                style={{
                  width: '100%',
                  maxHeight: '180px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                }}
              />
            )}
          </div>

          <div>
            <label style={ESTILO_LABEL}>Descrição Detalhada</label>
            <textarea
              required
              rows={4}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva os detalhes do imóvel ou veículo, estado de conservação, documentação..."
              style={ESTILO_INPUT}
            />
          </div>

          <button
            type="submit"
            disabled={salvandoAnuncio || vagasDisponiveis <= 0}
            style={estiloBotao({ bg: '#059669' })}
          >
            {salvandoAnuncio ? 'Publicando...' : 'Publicar Anúncio Agora'}
          </button>

          {msgAnuncio && (
            <p
              style={{
                margin: 0,
                fontSize: '13px',
                fontWeight: 500,
                color: '#92400e',
                backgroundColor: '#fffbeb',
                borderRadius: '12px',
                padding: '10px 14px',
              }}
            >
              {msgAnuncio}
            </p>
          )}
        </form>

        {/* Os Meus Anúncios */}
        <section style={{ ...ESTILO_CARTAO, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827', lineHeight: 1.25 }}>
            Os Meus Anúncios ({anuncios.length})
          </h2>

          {anuncios.length === 0 ? (
            <div
              style={{
                borderRadius: '18px',
                border: '1px solid #f1f3f7',
                backgroundColor: '#fafafa',
                padding: '16px',
                fontSize: '14px',
                color: '#6b7280',
              }}
            >
              Ainda não publicaste nenhum anúncio.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {anuncios.map((item) => (
                <div
                  key={item.id}
                  style={{
                    borderRadius: '18px',
                    border: '1px solid #eef0f4',
                    backgroundColor: '#ffffff',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: '#7c3aed' }}>
                      {item.categoria}
                    </p>
                    <p style={{ margin: '2px 0', fontSize: '15px', fontWeight: 700, color: '#111827' }}>
                      {item.titulo}
                    </p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>
                      {item.bairro || item.cidade || 'Sumaré'} · R${' '}
                      {Number(item.preco || 0).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                      })}{' '}
                      · WhatsApp: {item.whatsapp}
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 }}>
                    {item.status !== 'concluido' && (
                      <button
                        type="button"
                        onClick={() => setAnuncioConcluindo(item)}
                        style={{
                          borderRadius: '10px',
                          backgroundColor: '#ecfdf5',
                          color: '#059669',
                          padding: '6px 12px',
                          fontSize: '12px',
                          fontWeight: 600,
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        Concluir
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => excluirOuEncerrar(item)}
                      style={{
                        borderRadius: '10px',
                        backgroundColor: '#ffe4e6',
                        color: '#e11d48',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {anuncioConcluindo && (
            <div
              style={{
                borderRadius: '18px',
                border: '1px solid #a7f3d0',
                backgroundColor: '#ecfdf5',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#064e3b' }}>
                Concluir &ldquo;{anuncioConcluindo.titulo}&rdquo;?
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => finalizarNegocio(true)}
                  style={{
                    borderRadius: '10px',
                    backgroundColor: '#059669',
                    color: '#ffffff',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Sim, pelo site
                </button>
                <button
                  type="button"
                  onClick={() => finalizarNegocio(false)}
                  style={{
                    borderRadius: '10px',
                    backgroundColor: '#374151',
                    color: '#ffffff',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Por fora
                </button>
                <button
                  type="button"
                  onClick={() => setAnuncioConcluindo(null)}
                  style={{
                    borderRadius: '10px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #d1d5db',
                    color: '#374151',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Planos e Configuração de Pix + CPF */}
        <section id="planos-section" style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '8px' }}>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '8px', padding: '0 4px' }}>
            <div>
              <span
                style={{
                  display: 'inline-block',
                  borderRadius: '999px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #f1f3f7',
                  padding: '4px 14px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#6d28d9',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)',
                }}
              >
                🌸 Planos transparentes para Sumaré
              </span>
            </div>
            <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#111827', lineHeight: 1.25 }}>
              Escolha o plano ideal para o seu anúncio
            </h2>
            <p style={{ margin: 0, fontSize: '14px', color: '#4b5563', lineHeight: 1.55 }}>
              Comece gratuitamente com limite de 1 anúncio ou impulsione suas vendas e locações com valores acessíveis e sem comissão de corretagem.
            </p>
          </div>

          {/* Configuração de CPF e Pix */}
          <div style={{ ...ESTILO_CARTAO, display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px', lineHeight: 1 }} aria-hidden="true">
                ⚡
              </span>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                Configuração do Pix e CPF
              </h3>
            </div>

            <div>
              <label style={ESTILO_LABEL}>CPF do pagador (11 dígitos para Pix)</label>
              <input
                type="text"
                inputMode="numeric"
                value={cpfPagamento}
                onChange={(e) => setCpfPagamento(formatarCpf(e.target.value))}
                placeholder="000.000.000-00"
                style={ESTILO_INPUT}
              />
            </div>

            <div>
              <label style={ESTILO_LABEL}>Chave Pix / identificação de referência (opcional)</label>
              <input
                type="text"
                value={chavePixReferencia}
                onChange={(e) => setChavePixReferencia(e.target.value)}
                placeholder="Ex: CPF, e-mail ou celular para recibo"
                style={ESTILO_INPUT}
              />
            </div>
          </div>

          {/* Plano Grátis Limitado */}
          <div style={{ ...ESTILO_CARTAO, display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                Grátis Limitado
              </h3>
              <span
                style={{
                  borderRadius: '999px',
                  backgroundColor: '#f3f4f6',
                  padding: '4px 12px',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#6b7280',
                  textTransform: 'uppercase',
                }}
              >
                Essencial
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#111827', lineHeight: 1 }}>
              R$ 0 <span style={{ fontSize: '13px', fontWeight: 400, color: '#6b7280' }}>para começar</span>
            </p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', fontSize: '13px', color: '#4b5563', display: 'flex', flexDirection: 'column', gap: '8px', lineHeight: 1.45 }}>
              <li>✓ Até 1 anúncio ativo (imóvel ou veículo)</li>
              <li>✓ Contato direto no WhatsApp sem comissão</li>
              <li>✓ Presença na vitrine de Sumaré/SP</li>
            </ul>
            <div style={estiloBotao({ bg: '#059669' })}>
              {perfil.plano === 'gratuito' ? 'Plano Ativo' : 'Plano Base'}
            </div>
          </div>

          {/* Plano Recomendado */}
          <div style={{ ...ESTILO_CARTAO, border: '2px solid #7c3aed', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                Recomendado
              </h3>
              <span
                style={{
                  borderRadius: '999px',
                  backgroundColor: '#f3e8ff',
                  padding: '4px 12px',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#7e22ce',
                  textTransform: 'uppercase',
                }}
              >
                Mais escolhido
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#111827', lineHeight: 1 }}>
              R$ 29,90 <span style={{ fontSize: '13px', fontWeight: 400, color: '#6b7280' }}>/ 30 dias</span>
            </p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', fontSize: '13px', color: '#4b5563', display: 'flex', flexDirection: 'column', gap: '8px', lineHeight: 1.45 }}>
              <li>✓ Até 3 anúncios ativos simultâneos por 30 dias</li>
              <li>✓ Selo Destaque na vitrine principal</li>
              <li>✓ Troca livre de anúncios sem comissão</li>
            </ul>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => gerarPagamentoPix('recomendado')}
                style={{ ...estiloBotao({ bg: '#7c3aed', full: true }), flex: 1 }}
              >
                {carregandoPix && planoSelecionado === 'recomendado' ? 'Gerando Pix...' : 'Pagar com Pix'}
              </button>
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => pagarComCartao('recomendado')}
                style={estiloBotao({
                  bg: '#faf5ff',
                  color: '#6d28d9',
                  border: '1px solid #ddd6fe',
                  full: false,
                })}
              >
                Cartão
              </button>
            </div>
          </div>

          {/* Plano Premium Acessível */}
          <div style={{ ...ESTILO_CARTAO, border: '2px solid #f59e0b', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                Premium Acessível
              </h3>
              <span
                style={{
                  borderRadius: '999px',
                  backgroundColor: '#fef3c7',
                  padding: '4px 12px',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#b45309',
                  textTransform: 'uppercase',
                }}
              >
                Máximo alcance
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#111827', lineHeight: 1 }}>
              R$ 59,90 <span style={{ fontSize: '13px', fontWeight: 400, color: '#6b7280' }}>/ 30 dias</span>
            </p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', fontSize: '13px', color: '#4b5563', display: 'flex', flexDirection: 'column', gap: '8px', lineHeight: 1.45 }}>
              <li>✓ Até 10 anúncios ativos simultâneos por 30 dias</li>
              <li>✓ Destaque em todas as buscas e categorias</li>
              <li>✓ Selo Dono Verificado em destaque</li>
            </ul>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => gerarPagamentoPix('premium')}
                style={{ ...estiloBotao({ bg: '#d97706', full: true }), flex: 1 }}
              >
                {carregandoPix && planoSelecionado === 'premium' ? 'Gerando Pix...' : 'Assinar com Pix'}
              </button>
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => pagarComCartao('premium')}
                style={estiloBotao({
                  bg: '#fffbeb',
                  color: '#b45309',
                  border: '1px solid #fde68a',
                  full: false,
                })}
              >
                Cartão
              </button>
            </div>
          </div>

          {erroPix && (
            <div
              style={{
                borderRadius: '18px',
                backgroundColor: '#fff1f2',
                border: '1px solid #fecdd3',
                padding: '16px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#be123c',
              }}
            >
              {erroPix}
            </div>
          )}

          {dadosPix && (
            <div style={{ ...ESTILO_CARTAO, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#111827' }}>
                Pix gerado para liberar os 30 dias
              </p>
              <p style={{ margin: 0, fontSize: '13px', color: '#4b5563' }}>
                Escaneie o QR Code ou copie o código abaixo para pagar no seu banco.
              </p>

              {dadosPix.qrCodeBase64 && (
                <img
                  src={`data:image/png;base64,${dadosPix.qrCodeBase64}`}
                  alt="QR Code Pix"
                  style={{
                    display: 'block',
                    margin: '0 auto',
                    width: '176px',
                    height: '176px',
                    borderRadius: '18px',
                    border: '1px solid #e5e7eb',
                    backgroundColor: '#ffffff',
                    padding: '8px',
                  }}
                />
              )}

              {dadosPix.qrCode && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <textarea
                    readOnly
                    rows={3}
                    value={dadosPix.qrCode}
                    style={{
                      ...ESTILO_INPUT,
                      backgroundColor: '#f9fafb',
                      fontSize: '12px',
                    }}
                  />
                  <button
                    type="button"
                    onClick={copiarCodigoPix}
                    style={estiloBotao({ bg: '#059669' })}
                  >
                    {copiado ? 'Código Pix copiado!' : 'Copiar código Pix'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer
        style={{
          marginTop: '32px',
          backgroundColor: '#0b0f19',
          color: '#ffffff',
          padding: '28px 16px',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: '0 0 6px', fontSize: '15px', fontWeight: 700, color: '#ffffff' }}>
          🌸 Direto com o Dono Sumaré
        </p>
        <p
          style={{
            margin: '0 auto',
            fontSize: '12px',
            color: '#9ca3af',
            maxWidth: '300px',
            lineHeight: 1.5,
          }}
        >
          Plataforma de classificados locais em Sumaré/SP — Cidade das Orquídeas. Negocie sempre diretamente com o proprietário.
        </p>
      </footer>
    </div>
  );
}
