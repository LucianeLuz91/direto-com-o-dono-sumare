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

const FUNDO_ORQUIDEAS_VITRINE = {
  backgroundColor: '#f6f7f9',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='520' height='520' viewBox='0 0 520 520'%3E%3Cg fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M70 510 C95 380, 155 280, 215 170' stroke='%23c4b5fd' stroke-opacity='0.28' stroke-width='2'/%3E%3Cpath d='M135 335 C85 315, 78 260, 122 242 C152 265, 150 305, 135 335 Z' fill='%23f5d0fe' fill-opacity='0.22' stroke='%23e879f9' stroke-opacity='0.3' stroke-width='1.5'/%3E%3Cpath d='M155 290 C185 245, 238 248, 248 290 C222 318, 180 312, 155 290 Z' fill='%23ddd6fe' fill-opacity='0.22' stroke='%23c084fc' stroke-opacity='0.3' stroke-width='1.5'/%3E%3Cpath d='M195 210 C162 170, 178 122, 222 128 C245 158, 228 196, 195 210 Z' fill='%23fbcfe8' fill-opacity='0.25' stroke='%23f472b6' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M215 170 C258 138, 308 160, 296 205 C265 225, 230 205, 215 170 Z' fill='%23f5d0fe' fill-opacity='0.22' stroke='%23e879f9' stroke-opacity='0.3' stroke-width='1.5'/%3E%3Cpath d='M430 515 C405 400, 370 325, 330 250' stroke='%23c4b5fd' stroke-opacity='0.25' stroke-width='2'/%3E%3Cpath d='M380 355 C428 335, 445 285, 405 262 C372 278, 365 320, 380 355 Z' fill='%23ddd6fe' fill-opacity='0.2' stroke='%23c084fc' stroke-opacity='0.28' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E\")",
};

function rotuloVerificacao(status) {
  switch (status) {
    case 'verificado':
      return {
        texto: 'Dono Verificado',
        classe: 'bg-emerald-100 text-emerald-800',
      };
    case 'em_analise':
      return {
        texto: 'Em Análise',
        classe: 'bg-amber-100 text-amber-800',
      };
    case 'recusado':
      return {
        texto: 'Recusado',
        classe: 'bg-rose-100 text-rose-800',
      };
    default:
      return {
        texto: 'Pendente',
        classe: 'bg-slate-100 text-slate-700',
      };
  }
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
    status_verificacao: 'pendente',
    documento_url: '',
    selfie_url: '',
  });
  const [anuncios, setAnuncios] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Verificação de identidade
  const [nomePerfil, setNomePerfil] = useState('');
  const [whatsappPerfil, setWhatsappPerfil] = useState('');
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

  // Pagamento Pix / Cartão
  const [planoSelecionado, setPlanoSelecionado] = useState(null);
  const [cpf, setCpf] = useState('');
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
          'nome, whatsapp, plano, plano_expira_em, limite_anuncios, status_verificacao, documento_url, selfie_url'
        )
        .eq('id', user.id)
        .maybeSingle();

      if (!dadosPerfil) {
        const perfilInicial = {
          id: user.id,
          nome: user.user_metadata?.nome || user.user_metadata?.full_name || '',
          whatsapp: '',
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
            'nome, whatsapp, plano, plano_expira_em, limite_anuncios, status_verificacao, documento_url, selfie_url'
          )
          .maybeSingle();

        dadosPerfil = criado || perfilInicial;
      }

      const expirou =
        dadosPerfil.plano_expira_em &&
        new Date(dadosPerfil.plano_expira_em) < new Date();

      const perfilNormalizado = {
        plano: expirou ? 'gratuito' : dadosPerfil.plano || 'gratuito',
        plano_expira_em: dadosPerfil.plano_expira_em || null,
        limite_anuncios: expirou ? 1 : dadosPerfil.limite_anuncios || 1,
        nome: dadosPerfil.nome || '',
        whatsapp: dadosPerfil.whatsapp || '',
        status_verificacao: dadosPerfil.status_verificacao || 'pendente',
        documento_url: dadosPerfil.documento_url || '',
        selfie_url: dadosPerfil.selfie_url || '',
      };

      setPerfil(perfilNormalizado);
      setNomePerfil(perfilNormalizado.nome);
      setWhatsappPerfil(perfilNormalizado.whatsapp);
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

      const { error } = await supabase.from('perfis').upsert(
        {
          id: userId,
          nome: nomePerfil.trim(),
          whatsapp: whatsappPerfil.trim(),
          documento_url: docLimpo,
          selfie_url: selfieLimpa,
          status_verificacao: proximoStatus,
        },
        { onConflict: 'id' }
      );

      if (error) {
        setMsgIdentidade('Erro ao salvar: ' + error.message);
        return;
      }

      setMsgIdentidade('Documento e dados salvos com sucesso!');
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
          cpf,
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
        className="min-h-screen flex items-center justify-center p-6 text-slate-700"
        style={FUNDO_ORQUIDEAS_VITRINE}
      >
        <div className="rounded-3xl bg-white px-6 py-4 shadow-sm text-sm font-medium">
          Carregando painel...
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6 text-slate-800"
        style={FUNDO_ORQUIDEAS_VITRINE}
      >
        <div className="max-w-sm w-full rounded-3xl bg-white p-6 shadow-sm space-y-4 text-center">
          <p className="font-bold text-slate-900">
            Você precisa estar logado para acessar o painel.
          </p>
          <Link
            href="/entrar"
            className="inline-block w-full rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold text-white"
          >
            Entrar na conta
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-slate-800 flex flex-col"
      style={FUNDO_ORQUIDEAS_VITRINE}
    >
      {/* Topo igual às capturas anteriores */}
      <header className="bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-md mx-auto px-4 py-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-purple-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
              DD
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 leading-tight">
                Direto com o Dono
              </h1>
              <p className="text-xs font-semibold text-purple-600">
                Sumaré • Cidade das Orquídeas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3.5 py-2 text-xs font-bold"
            >
              ← Vitrine
            </Link>
            <button
              type="button"
              onClick={encerrarSessao}
              className="rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 px-3.5 py-2 text-xs font-bold"
            >
              Terminar sessão
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-md w-full mx-auto px-4 py-5 space-y-4">
        {/* Card 1: Verificação de Identidade */}
        <form
          onSubmit={salvarIdentidade}
          className="rounded-3xl bg-white p-5 shadow-sm border border-slate-100 space-y-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg" aria-hidden="true">
                🛡️
              </span>
              <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                Verificação de Identidade
              </h2>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${badgeIdentidade.classe}`}
            >
              {badgeIdentidade.texto}
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Envie seus dados e links de documento/selfie para ganhar o selo{' '}
            <strong className="text-slate-900">Dono Verificado</strong> e passar
            mais confiança em negociações diretas no WhatsApp.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nome completo
              </label>
              <input
                type="text"
                value={nomePerfil}
                onChange={(e) => setNomePerfil(e.target.value)}
                placeholder="Seu nome completo"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                WhatsApp
              </label>
              <input
                type="text"
                value={whatsappPerfil}
                onChange={(e) => setWhatsappPerfil(e.target.value)}
                placeholder="19995819397"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Link do documento (RG / CNH)
              </label>
              <input
                type="url"
                value={documentoUrl}
                onChange={(e) => setDocumentoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Link da selfie com documento
              </label>
              <input
                type="url"
                value={selfieUrl}
                onChange={(e) => setSelfieUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={salvandoIdentidade}
            className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-3 text-xs font-bold text-white disabled:opacity-50"
          >
            {salvandoIdentidade ? 'Enviando...' : 'Enviar Documento'}
          </button>

          {msgIdentidade && (
            <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2">
              {msgIdentidade}
            </p>
          )}
        </form>

        {/* Card 2: Seu Plano Atual */}
        <section className="rounded-3xl bg-white p-5 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-base" aria-hidden="true">
              💎
            </span>
            <h2 className="text-base font-extrabold text-slate-900">
              Seu Plano Atual
            </h2>
          </div>

          <span className="inline-block rounded-full bg-purple-100 text-purple-700 px-3 py-1 text-[11px] font-extrabold uppercase">
            {perfil.plano} ({perfil.limite_anuncios}{' '}
            {perfil.limite_anuncios === 1 ? 'ANÚNCIO' : 'ANÚNCIOS'})
          </span>

          <p className="text-xs text-slate-600 leading-relaxed">
            Você utilizou{' '}
            <strong className="text-slate-900">
              {anunciosAtivos} de {perfil.limite_anuncios}
            </strong>{' '}
            anúncios ativos disponíveis no seu plano atual.
            {perfil.plano_expira_em && (
              <>
                {' '}
                Válido até{' '}
                <strong className="text-slate-900">
                  {new Date(perfil.plano_expira_em).toLocaleDateString('pt-BR')}
                </strong>
                .
              </>
            )}
          </p>

          <a
            href="#planos-section"
            className="block w-full text-center rounded-xl bg-purple-600 hover:bg-purple-700 py-3 px-4 text-xs font-bold text-white leading-snug"
          >
            Ver Planos Grátis, Recomendado e Premium
          </a>
        </section>

        {/* Card 3: Publicar Novo Anúncio */}
        <form
          onSubmit={publicarAnuncio}
          className="rounded-3xl bg-white p-5 shadow-sm border border-slate-100 space-y-3.5"
        >
          <h2 className="text-base font-extrabold text-slate-900">
            Publicar Novo Anúncio
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Título do Anúncio
            </label>
            <input
              required
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: Casa 3 dormitórios no Nova Veneza"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Categoria
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            >
              <option value="Imóveis">Imóvel</option>
              <option value="Veículos">Veículo</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Cidade
            </label>
            <select
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            >
              {CIDADES_DISPONIVEIS.map((nomeCidade) => (
                <option key={nomeCidade} value={nomeCidade}>
                  {nomeCidade}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Bairro em {cidade}
            </label>
            <input
              required
              type="text"
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
              placeholder="Ex: Centro, Matão, Nova Veneza"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Valor
            </label>
            <input
              required
              type="number"
              step="0.01"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              placeholder="Ex: R$ 350.000 ou R$ 68.000"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              WhatsApp do Proprietário (botão direto)
            </label>
            <input
              required
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="19995819397"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Fotografia Principal (URL)
            </label>
            <input
              type="url"
              value={imagemUrl}
              onChange={(e) => setImagemUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Descrição Detalhada
            </label>
            <textarea
              required
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva os detalhes do imóvel ou veículo, estado de conservação, documentação..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={salvandoAnuncio || vagasDisponiveis <= 0}
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 text-xs font-bold text-white disabled:opacity-50"
          >
            {salvandoAnuncio ? 'Publicando...' : 'Publicar Anúncio Agora'}
          </button>

          {msgAnuncio && (
            <p className="text-xs font-semibold text-amber-800 bg-amber-50 rounded-xl px-3 py-2">
              {msgAnuncio}
            </p>
          )}
        </form>

        {/* Card 4: Os Meus Anúncios */}
        <section className="rounded-3xl bg-white p-5 shadow-sm border border-slate-100 space-y-3">
          <h2 className="text-base font-extrabold text-slate-900">
            Os Meus Anúncios ({anuncios.length})
          </h2>

          {anuncios.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-xs text-slate-500">
              Ainda não publicaste nenhum anúncio.
            </div>
          ) : (
            <div className="space-y-2.5">
              {anuncios.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-100 bg-white p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-purple-600">
                      {item.categoria}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 truncate">
                      {item.titulo}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.bairro || item.cidade || 'Sumaré'} ·{' '}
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
                        className="rounded-lg bg-emerald-50 text-emerald-700 px-2.5 py-1 text-[11px] font-bold"
                      >
                        Concluir
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => excluirOuEncerrar(item)}
                      className="rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 px-2.5 py-1 text-[11px] font-bold"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {anuncioConcluindo && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-2">
              <p className="text-xs font-bold text-emerald-950">
                Concluir &ldquo;{anuncioConcluindo.titulo}&rdquo;?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => finalizarNegocio(true)}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  Sim, pelo site
                </button>
                <button
                  type="button"
                  onClick={() => finalizarNegocio(false)}
                  className="rounded-lg bg-slate-700 px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  Por fora
                </button>
                <button
                  type="button"
                  onClick={() => setAnuncioConcluindo(null)}
                  className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-700"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Seção de Planos + CPF + Pix / Cartão */}
        <section id="planos-section" className="space-y-4 pt-2">
          <div className="text-center space-y-1.5">
            <span className="inline-block rounded-full bg-white px-3 py-1 text-[11px] font-bold text-purple-700 shadow-xs">
              🌸 Planos transparentes para Sumaré e região
            </span>
            <h2 className="text-xl font-extrabold text-slate-900">
              Escolha o plano ideal para o seu anúncio
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Comece gratuitamente com limite de 1 anúncio ou impulsione suas
              vendas e locações com valores acessíveis e sem comissão de
              corretagem.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm border border-slate-100 space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              CPF do pagador (11 dígitos para Pix)
            </label>
            <input
              type="text"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              placeholder="000.000.000-00"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900"
            />
          </div>

          {/* Plano Grátis */}
          <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Grátis Limitado
              </h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                Essencial
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              R$ 0{' '}
              <span className="text-xs font-normal text-slate-500">
                para começar
              </span>
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>✓ Até 1 anúncio ativo (imóvel ou veículo)</li>
              <li>✓ Contato direto no WhatsApp sem comissão</li>
              <li>✓ Presença na vitrine de Sumaré/SP e região</li>
            </ul>
            <div className="w-full rounded-xl bg-emerald-600 py-2.5 text-center text-xs font-bold text-white">
              {perfil.plano === 'gratuito' ? 'Plano Ativo' : 'Plano Base'}
            </div>
          </div>

          {/* Plano Recomendado */}
          <div className="rounded-3xl bg-white p-5 shadow-sm border-2 border-purple-500 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Recomendado
              </h3>
              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-bold text-purple-700 uppercase">
                Mais escolhido
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              R$ 29,90{' '}
              <span className="text-xs font-normal text-slate-500">
                / 30 dias
              </span>
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>✓ Até 3 anúncios ativos simultâneos por 30 dias</li>
              <li>✓ Selo Destaque na vitrine principal</li>
              <li>✓ Troca livre de anúncios sem comissão</li>
            </ul>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => gerarPagamentoPix('recomendado')}
                className="flex-1 rounded-xl bg-purple-600 hover:bg-purple-700 py-3 text-xs font-bold text-white disabled:opacity-50"
              >
                {carregandoPix && planoSelecionado === 'recomendado'
                  ? 'Gerando Pix...'
                  : 'Escolher Recomendado (Pix)'}
              </button>
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => pagarComCartao('recomendado')}
                className="rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-3 text-xs font-bold text-purple-800 disabled:opacity-50"
              >
                Cartão
              </button>
            </div>
          </div>

          {/* Plano Premium */}
          <div className="rounded-3xl bg-white p-5 shadow-sm border-2 border-amber-400 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Premium Acessível
              </h3>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 uppercase">
                Máximo alcance
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              R$ 59,90{' '}
              <span className="text-xs font-normal text-slate-500">
                / 30 dias
              </span>
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>✓ Até 10 anúncios ativos simultâneos por 30 dias</li>
              <li>✓ Destaque máximo em buscas e categorias</li>
              <li>✓ Selo Dono Verificado e divulgação regional</li>
            </ul>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => gerarPagamentoPix('premium')}
                className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-600 py-3 text-xs font-bold text-white disabled:opacity-50"
              >
                {carregandoPix && planoSelecionado === 'premium'
                  ? 'Gerando Pix...'
                  : 'Assinar Premium (Pix)'}
              </button>
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => pagarComCartao('premium')}
                className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs font-bold text-amber-900 disabled:opacity-50"
              >
                Cartão
              </button>
            </div>
          </div>

          {erroPix && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs font-bold text-rose-700">
              {erroPix}
            </div>
          )}

          {dadosPix && (
            <div className="rounded-3xl bg-white p-5 shadow-sm border border-purple-200 space-y-3">
              <p className="text-sm font-extrabold text-slate-900">
                Pix gerado para liberar os 30 dias
              </p>
              <p className="text-xs text-slate-600">
                Escaneie o QR Code ou copie o código abaixo no app do seu banco.
              </p>

              {dadosPix.qrCodeBase64 && (
                <img
                  src={`data:image/png;base64,${dadosPix.qrCodeBase64}`}
                  alt="QR Code Pix"
                  className="mx-auto h-44 w-44 rounded-2xl border border-slate-200 bg-white p-2"
                />
              )}

              {dadosPix.qrCode && (
                <div className="space-y-2">
                  <textarea
                    readOnly
                    rows={3}
                    value={dadosPix.qrCode}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={copiarCodigoPix}
                    className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-bold text-white"
                  >
                    {copiado ? 'Código Pix copiado!' : 'Copiar código Pix'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Rodapé escuro igual à captura anterior */}
      <footer className="mt-8 bg-slate-950 text-white py-6 px-4 text-center space-y-1">
        <p className="text-sm font-extrabold">🌸 Direto com o Dono Sumaré</p>
        <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-relaxed">
          Plataforma de classificados locais em Sumaré/SP — Cidade das
          Orquídeas. Negocie sempre diretamente com o proprietário.
        </p>
      </footer>
    </div>
  );
}
