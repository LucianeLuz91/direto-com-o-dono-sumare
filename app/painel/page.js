'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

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

const FUNDO_ORQUIDEAS = {
  backgroundColor: '#f7f8fa',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='560' height='560' viewBox='0 0 560 560'%3E%3Cg fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M65 555 C90 410, 150 295, 215 175' stroke='%23c4b5fd' stroke-opacity='0.26' stroke-width='2'/%3E%3Cpath d='M130 355 C76 332, 70 272, 118 252 C150 276, 148 320, 130 355 Z' fill='%23f5d0fe' fill-opacity='0.24' stroke='%23d8b4fe' stroke-opacity='0.35' stroke-width='1.5'/%3E%3Cpath d='M155 305 C188 255, 245 258, 256 305 C228 335, 182 328, 155 305 Z' fill='%23e9d5ff' fill-opacity='0.22' stroke='%23c084fc' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M195 220 C158 175, 178 122, 226 128 C252 162, 232 204, 195 220 Z' fill='%23fce7f3' fill-opacity='0.28' stroke='%23f472b6' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M215 175 C262 140, 316 165, 304 214 C270 236, 232 214, 215 175 Z' fill='%23f5d0fe' fill-opacity='0.22' stroke='%23e879f9' stroke-opacity='0.3' stroke-width='1.5'/%3E%3Cpath d='M465 555 C440 420, 400 335, 355 250' stroke='%23c4b5fd' stroke-opacity='0.24' stroke-width='2'/%3E%3Cpath d='M410 365 C462 345, 480 290, 438 265 C402 282, 394 328, 410 365 Z' fill='%23ddd6fe' fill-opacity='0.2' stroke='%23c084fc' stroke-opacity='0.28' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E\")",
};

const ESTILO_CARTAO = {
  backgroundColor: '#ffffff',
  borderRadius: '28px',
  border: '1px solid #eceef2',
  boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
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
  const [documentoUrl, setDocumentoUrl] = useState('');
  const [selfieUrl, setSelfieUrl] = useState('');
  const [salvandoIdentidade, setSalvandoIdentidade] = useState(false);
  const [msgIdentidade, setMsgIdentidade] = useState('');

  // Publicar novo anúncio
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Imóveis');
  const [cidade, setCidade] = useState('Sumaré');
  const [bairro, setBairro] = useState('');
  const [preco, setPreco] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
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
      setDocumentoUrl(perfilNormalizado.documento_url);
      setSelfieUrl(perfilNormalizado.selfie_url);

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

  async function encerrarSessao() {
    await supabase.auth.signOut();
    window.location.href = '/entrar';
  }

  async function salvarIdentidade(e) {
    e.preventDefault();
    if (!userId) return;

    setMsgIdentidade('');
    const docLimpo = documentoUrl.trim();
    const selfieLimpa = selfieUrl.trim();
    const cpfLimpo = cpfIdentidade.replace(/\D/g, '');

    if (!nomePerfil.trim()) {
      setMsgIdentidade('Informe o seu nome completo para identificação.');
      return;
    }

    if (cpfLimpo && cpfLimpo.length !== 11) {
      setMsgIdentidade('O CPF deve conter 11 dígitos.');
      return;
    }

    if (!docLimpo && !selfieLimpa) {
      setMsgIdentidade(
        'Informe o link do documento ou da selfie para enviar à verificação.'
      );
      return;
    }

    setSalvandoIdentidade(true);
    try {
      const proximoStatus =
        perfil.status_verificacao === 'verificado' ? 'verificado' : 'em_analise';

      const payloadPerfil = {
        id: userId,
        nome: nomePerfil.trim(),
        whatsapp: whatsappPerfil.trim(),
        documento_url: docLimpo,
        selfie_url: selfieLimpa,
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

      setMsgIdentidade('Identificação e documento salvos com sucesso!');
      await carregarDados();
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
          imagem_url: imagemUrl,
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
      setImagemUrl('');
      setDescricao('');
      setMsgAnuncio('Anúncio publicado com sucesso!');
      await carregarDados();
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
        className="min-h-screen flex items-center justify-center p-6 text-[#374151]"
        style={FUNDO_ORQUIDEAS}
      >
        <div
          className="px-6 py-4 text-[14px] font-medium"
          style={ESTILO_CARTAO}
        >
          Carregando painel...
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6 text-[#111827]"
        style={FUNDO_ORQUIDEAS}
      >
        <div
          className="max-w-[400px] w-full p-6 space-y-4 text-center"
          style={ESTILO_CARTAO}
        >
          <p className="text-[16px] font-bold text-[#111827]">
            Você precisa estar logado para acessar o painel.
          </p>
          <Link
            href="/entrar"
            className="inline-block w-full rounded-[14px] bg-[#7c3aed] px-5 py-3 text-[14px] font-semibold text-white no-underline"
          >
            Ir para entrar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-[#111827] flex flex-col"
      style={FUNDO_ORQUIDEAS}
    >
      <header className="bg-white/95 border-b border-[#e5e7eb]">
        <div className="max-w-[430px] mx-auto px-4 py-4 space-y-3">
          <div className="flex items-center gap-3">
            <div
              className="h-11 w-11 rounded-[14px] text-white font-bold text-[15px] flex items-center justify-center shrink-0"
              style={{
                background:
                  'linear-gradient(135deg, #10b981 0%, #14b8a6 50%, #7c3aed 100%)',
              }}
            >
              DD
            </div>
            <div>
              <h1 className="text-[18px] font-bold text-[#111827] leading-snug">
                Direto com o Dono
              </h1>
              <p className="text-[13px] font-medium text-[#7c3aed] leading-snug">
                Sumaré • Cidade das Orquídeas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="rounded-[12px] bg-[#ecfdf5] text-[#059669] px-3.5 py-2 text-[13px] font-semibold no-underline"
            >
              ← Vitrine
            </Link>
            <button
              type="button"
              onClick={encerrarSessao}
              className="rounded-[12px] bg-[#fff1f2] text-[#e11d48] px-3.5 py-2 text-[13px] font-semibold border-0 cursor-pointer"
            >
              Terminar sessão
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[430px] w-full mx-auto px-4 py-5 space-y-4">
        {/* Identificação e Verificação */}
        <form
          onSubmit={salvarIdentidade}
          className="p-6 space-y-4"
          style={ESTILO_CARTAO}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <span
                className="text-[20px] leading-none mt-0.5"
                aria-hidden="true"
              >
                🛡️
              </span>
              <h2 className="text-[20px] font-bold text-[#111827] leading-[1.2] tracking-[-0.01em]">
                Identificação e Verificação
              </h2>
            </div>
            <span
              className="rounded-full px-3.5 py-1 text-[12px] font-semibold shrink-0"
              style={{
                backgroundColor: badgeIdentidade.corFundo,
                color: badgeIdentidade.corTexto,
              }}
            >
              {badgeIdentidade.texto}
            </span>
          </div>

          <p className="text-[14px] text-[#4b5563] leading-[1.55]">
            Preencha sua identificação, CPF e links de documento/selfie para
            ganhar o selo{' '}
            <strong className="font-semibold text-[#111827]">
              Dono Verificado
            </strong>{' '}
            e transmitir mais confiança no WhatsApp.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
                Nome completo
              </label>
              <input
                type="text"
                value={nomePerfil}
                onChange={(e) => setNomePerfil(e.target.value)}
                placeholder="Seu nome completo"
                style={ESTILO_INPUT}
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
                CPF do titular
              </label>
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
              <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
                WhatsApp
              </label>
              <input
                type="text"
                value={whatsappPerfil}
                onChange={(e) => setWhatsappPerfil(e.target.value)}
                placeholder="19995819397"
                style={ESTILO_INPUT}
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
                Link do documento (RG / CNH)
              </label>
              <input
                type="url"
                value={documentoUrl}
                onChange={(e) => setDocumentoUrl(e.target.value)}
                placeholder="https://..."
                style={ESTILO_INPUT}
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
                Link da selfie com documento
              </label>
              <input
                type="url"
                value={selfieUrl}
                onChange={(e) => setSelfieUrl(e.target.value)}
                placeholder="https://..."
                style={ESTILO_INPUT}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={salvandoIdentidade}
            className="w-full rounded-[14px] bg-[#141720] hover:bg-[#1f2433] py-3.5 px-4 text-[14px] font-semibold text-white disabled:opacity-50 border-0 cursor-pointer"
          >
            {salvandoIdentidade
              ? 'Salvando identificação...'
              : 'Salvar Identificação e Documento'}
          </button>

          {msgIdentidade && (
            <p className="text-[13px] font-medium text-[#047857] bg-[#ecfdf5] rounded-[12px] px-3.5 py-2.5">
              {msgIdentidade}
            </p>
          )}
        </form>

        {/* Seu Plano Atual */}
        <section className="p-6 space-y-3.5" style={ESTILO_CARTAO}>
          <div className="flex items-center gap-2">
            <span className="text-[18px] leading-none" aria-hidden="true">
              💎
            </span>
            <h2 className="text-[18px] font-bold text-[#111827] leading-[1.25]">
              Seu Plano Atual
            </h2>
          </div>

          <span className="inline-block rounded-full bg-[#f3e8ff] text-[#7e22ce] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wide">
            {perfil.plano} ({perfil.limite_anuncios}{' '}
            {perfil.limite_anuncios === 1 ? 'ANÚNCIO' : 'ANÚNCIOS'})
          </span>

          <p className="text-[14px] text-[#4b5563] leading-[1.55]">
            Você utilizou{' '}
            <strong className="font-semibold text-[#111827]">
              {anunciosAtivos} de {perfil.limite_anuncios}
            </strong>{' '}
            anúncios ativos disponíveis no seu plano atual.
            {perfil.plano_expira_em && (
              <>
                {' '}
                Válido até{' '}
                <strong className="font-semibold text-[#111827]">
                  {new Date(perfil.plano_expira_em).toLocaleDateString('pt-BR')}
                </strong>
                .
              </>
            )}
          </p>

          <a
            href="#planos-section"
            className="block w-full text-center rounded-[14px] bg-[#7c3aed] hover:bg-[#6d28d9] py-3.5 px-4 text-[14px] font-semibold text-white leading-[1.35] no-underline"
          >
            Ver Planos Grátis, Recomendado e Premium
          </a>
        </section>

        {/* Publicar Novo Anúncio */}
        <form
          onSubmit={publicarAnuncio}
          className="p-6 space-y-4"
          style={ESTILO_CARTAO}
        >
          <h2 className="text-[19px] font-bold text-[#111827] leading-[1.25]">
            Publicar Novo Anúncio
          </h2>

          <div>
            <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
              Título do Anúncio
            </label>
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
            <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
              Categoria
            </label>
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
            <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
              Cidade
            </label>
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
            <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
              Bairro em {cidade}
            </label>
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
            <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
              Valor
            </label>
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
            <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
              WhatsApp do Proprietário (botão direto)
            </label>
            <input
              required
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="19995819397"
              style={ESTILO_INPUT}
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
              Fotografia Principal (URL)
            </label>
            <input
              type="url"
              value={imagemUrl}
              onChange={(e) => setImagemUrl(e.target.value)}
              placeholder="https://..."
              style={ESTILO_INPUT}
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
              Descrição Detalhada
            </label>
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
            className="w-full rounded-[14px] bg-[#059669] hover:bg-[#047857] py-3.5 px-4 text-[14px] font-semibold text-white disabled:opacity-50 border-0 cursor-pointer"
          >
            {salvandoAnuncio ? 'Publicando...' : 'Publicar Anúncio Agora'}
          </button>

          {msgAnuncio && (
            <p className="text-[13px] font-medium text-[#92400e] bg-[#fffbeb] rounded-[12px] px-3.5 py-2.5">
              {msgAnuncio}
            </p>
          )}
        </form>

        {/* Os Meus Anúncios */}
        <section className="p-6 space-y-3.5" style={ESTILO_CARTAO}>
          <h2 className="text-[18px] font-bold text-[#111827] leading-[1.25]">
            Os Meus Anúncios ({anuncios.length})
          </h2>

          {anuncios.length === 0 ? (
            <div className="rounded-[18px] border border-[#f1f3f7] bg-[#fafafa] p-4 text-[14px] text-[#6b7280]">
              Ainda não publicaste nenhum anúncio.
            </div>
          ) : (
            <div className="space-y-3">
              {anuncios.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[18px] border border-[#eef0f4] bg-white p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-[#7c3aed]">
                      {item.categoria}
                    </p>
                    <p className="text-[15px] font-bold text-[#111827] truncate">
                      {item.titulo}
                    </p>
                    <p className="text-[12px] text-[#6b7280] mt-0.5">
                      {item.bairro || item.cidade || 'Sumaré'} · R${' '}
                      {Number(item.preco || 0).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                      })}{' '}
                      · WhatsApp: {item.whatsapp}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    {item.status !== 'concluido' && (
                      <button
                        type="button"
                        onClick={() => setAnuncioConcluindo(item)}
                        className="rounded-[10px] bg-[#ecfdf5] text-[#059669] px-3 py-1.5 text-[12px] font-semibold border-0 cursor-pointer"
                      >
                        Concluir
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => excluirOuEncerrar(item)}
                      className="rounded-[10px] bg-[#ffe4e6] hover:bg-[#fecdd3] text-[#e11d48] px-3 py-1.5 text-[12px] font-semibold border-0 cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {anuncioConcluindo && (
            <div className="rounded-[18px] border border-[#a7f3d0] bg-[#ecfdf5] p-4 space-y-2.5">
              <p className="text-[13px] font-bold text-[#064e3b]">
                Concluir &ldquo;{anuncioConcluindo.titulo}&rdquo;?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => finalizarNegocio(true)}
                  className="rounded-[10px] bg-[#059669] px-3 py-1.5 text-[12px] font-semibold text-white border-0 cursor-pointer"
                >
                  Sim, pelo site
                </button>
                <button
                  type="button"
                  onClick={() => finalizarNegocio(false)}
                  className="rounded-[10px] bg-[#374151] px-3 py-1.5 text-[12px] font-semibold text-white border-0 cursor-pointer"
                >
                  Por fora
                </button>
                <button
                  type="button"
                  onClick={() => setAnuncioConcluindo(null)}
                  className="rounded-[10px] bg-white border border-[#d1d5db] px-3 py-1.5 text-[12px] font-medium text-[#374151] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Planos e Configuração de Pix + CPF */}
        <section id="planos-section" className="space-y-4 pt-2">
          <div className="text-center space-y-2 px-1">
            <span
              className="inline-block rounded-full bg-white border border-[#f1f3f7] px-3.5 py-1 text-[12px] font-medium text-[#6d28d9]"
              style={{ boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)' }}
            >
              🌸 Planos transparentes para Sumaré
            </span>
            <h2 className="text-[22px] font-bold text-[#111827] leading-[1.25]">
              Escolha o plano ideal para o seu anúncio
            </h2>
            <p className="text-[14px] text-[#4b5563] leading-[1.55]">
              Comece gratuitamente com limite de 1 anúncio ou impulsione suas
              vendas e locações com valores acessíveis e sem comissão de
              corretagem.
            </p>
          </div>

          {/* Cartão de Configuração de CPF e Pix */}
          <div className="p-6 space-y-3.5" style={ESTILO_CARTAO}>
            <div className="flex items-center gap-2">
              <span className="text-[18px] leading-none" aria-hidden="true">
                ⚡
              </span>
              <h3 className="text-[18px] font-bold text-[#111827]">
                Configuração do Pix e CPF
              </h3>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
                CPF do pagador (11 dígitos para Pix)
              </label>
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
              <label className="block text-[13px] font-semibold text-[#1f2937] mb-1.5">
                Chave Pix / identificação de referência (opcional)
              </label>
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
          <div className="p-6 space-y-3.5" style={ESTILO_CARTAO}>
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#111827]">
                Grátis Limitado
              </h3>
              <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-[11px] font-semibold text-[#6b7280] uppercase">
                Essencial
              </span>
            </div>
            <p className="text-[28px] font-bold text-[#111827] leading-none">
              R$ 0{' '}
              <span className="text-[13px] font-normal text-[#6b7280]">
                para começar
              </span>
            </p>
            <ul className="text-[13px] text-[#4b5563] space-y-2 leading-[1.45] list-none p-0 m-0">
              <li>✓ Até 1 anúncio ativo (imóvel ou veículo)</li>
              <li>✓ Contato direto no WhatsApp sem comissão</li>
              <li>✓ Presença na vitrine de Sumaré/SP</li>
            </ul>
            <div className="w-full rounded-[14px] bg-[#059669] py-3 text-center text-[13px] font-semibold text-white">
              {perfil.plano === 'gratuito' ? 'Plano Ativo' : 'Plano Base'}
            </div>
          </div>

          {/* Plano Recomendado */}
          <div
            className="p-6 space-y-3.5"
            style={{
              ...ESTILO_CARTAO,
              border: '2px solid #7c3aed',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#111827]">
                Recomendado
              </h3>
              <span className="rounded-full bg-[#f3e8ff] px-3 py-1 text-[11px] font-bold text-[#7e22ce] uppercase">
                Mais escolhido
              </span>
            </div>
            <p className="text-[28px] font-bold text-[#111827] leading-none">
              R$ 29,90{' '}
              <span className="text-[13px] font-normal text-[#6b7280]">
                / 30 dias
              </span>
            </p>
            <ul className="text-[13px] text-[#4b5563] space-y-2 leading-[1.45] list-none p-0 m-0">
              <li>✓ Até 3 anúncios ativos simultâneos por 30 dias</li>
              <li>✓ Selo Destaque na vitrine principal</li>
              <li>✓ Troca livre de anúncios sem comissão</li>
            </ul>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => gerarPagamentoPix('recomendado')}
                className="flex-1 rounded-[14px] bg-[#7c3aed] hover:bg-[#6d28d9] py-3.5 px-3 text-[13px] font-semibold text-white disabled:opacity-50 border-0 cursor-pointer"
              >
                {carregandoPix && planoSelecionado === 'recomendado'
                  ? 'Gerando Pix...'
                  : 'Pagar com Pix'}
              </button>
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => pagarComCartao('recomendado')}
                className="rounded-[14px] border border-[#ddd6fe] bg-[#faf5ff] px-3.5 py-3.5 text-[13px] font-semibold text-[#6d28d9] disabled:opacity-50 cursor-pointer"
              >
                Cartão
              </button>
            </div>
          </div>

          {/* Plano Premium Acessível */}
          <div
            className="p-6 space-y-3.5"
            style={{
              ...ESTILO_CARTAO,
              border: '2px solid #f59e0b',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#111827]">
                Premium Acessível
              </h3>
              <span className="rounded-full bg-[#fef3c7] px-3 py-1 text-[11px] font-bold text-[#b45309] uppercase">
                Máximo alcance
              </span>
            </div>
            <p className="text-[28px] font-bold text-[#111827] leading-none">
              R$ 59,90{' '}
              <span className="text-[13px] font-normal text-[#6b7280]">
                / 30 dias
              </span>
            </p>
            <ul className="text-[13px] text-[#4b5563] space-y-2 leading-[1.45] list-none p-0 m-0">
              <li>✓ Até 10 anúncios ativos simultâneos por 30 dias</li>
              <li>✓ Destaque em todas as buscas e categorias</li>
              <li>✓ Selo Dono Verificado em destaque</li>
            </ul>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => gerarPagamentoPix('premium')}
                className="flex-1 rounded-[14px] bg-[#d97706] hover:bg-[#b45309] py-3.5 px-3 text-[13px] font-semibold text-white disabled:opacity-50 border-0 cursor-pointer"
              >
                {carregandoPix && planoSelecionado === 'premium'
                  ? 'Gerando Pix...'
                  : 'Assinar com Pix'}
              </button>
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => pagarComCartao('premium')}
                className="rounded-[14px] border border-[#fde68a] bg-[#fffbeb] px-3.5 py-3.5 text-[13px] font-semibold text-[#b45309] disabled:opacity-50 cursor-pointer"
              >
                Cartão
              </button>
            </div>
          </div>

          {erroPix && (
            <div className="rounded-[18px] bg-[#fff1f2] border border-[#fecdd3] p-4 text-[13px] font-semibold text-[#be123c]">
              {erroPix}
            </div>
          )}

          {dadosPix && (
            <div className="p-6 space-y-3" style={ESTILO_CARTAO}>
              <p className="text-[15px] font-bold text-[#111827]">
                Pix gerado para liberar os 30 dias
              </p>
              <p className="text-[13px] text-[#4b5563]">
                Escaneie o QR Code ou copie o código abaixo para pagar no seu
                banco.
              </p>

              {dadosPix.qrCodeBase64 && (
                <img
                  src={`data:image/png;base64,${dadosPix.qrCodeBase64}`}
                  alt="QR Code Pix"
                  className="mx-auto h-44 w-44 rounded-[18px] border border-[#e5e7eb] bg-white p-2 block"
                />
              )}

              {dadosPix.qrCode && (
                <div className="space-y-2">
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
                    className="w-full rounded-[14px] bg-[#059669] hover:bg-[#047857] py-3 text-[13px] font-semibold text-white border-0 cursor-pointer"
                  >
                    {copiado ? 'Código Pix copiado!' : 'Copiar código Pix'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-8 bg-[#0b0f19] text-white py-7 px-4 text-center space-y-1.5">
        <p className="text-[15px] font-bold text-white">
          🌸 Direto com o Dono Sumaré
        </p>
        <p className="text-[12px] text-[#9ca3af] max-w-[300px] mx-auto leading-[1.5]">
          Plataforma de classificados locais em Sumaré/SP — Cidade das
          Orquídeas. Negocie sempre diretamente com o proprietário.
        </p>
      </footer>
    </div>
  );
}
