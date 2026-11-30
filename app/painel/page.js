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

const ORQUIDEAS_FUNDO_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='360' viewBox='0 0 360 360'%3E%3Cg fill='none' stroke='%23d946ef' stroke-opacity='0.14' stroke-width='1.5'%3E%3Cpath d='M45 340 C65 240, 115 175, 165 110'/%3E%3Cpath d='M95 225 C60 205, 55 165, 88 152 C108 170, 106 202, 95 225 Z' fill='%23ec4899' fill-opacity='0.07'/%3E%3Cpath d='M110 190 C130 155, 170 155, 178 188 C158 208, 128 204, 110 190 Z' fill='%23a855f7' fill-opacity='0.07'/%3E%3Cpath d='M145 135 C120 105, 132 68, 166 72 C182 95, 170 124, 145 135 Z' fill='%23ec4899' fill-opacity='0.08'/%3E%3Cpath d='M165 110 C198 85, 235 102, 226 136 C202 152, 176 138, 165 110 Z' fill='%23c026d3' fill-opacity='0.07'/%3E%3Cpath d='M265 345 C250 260, 225 205, 195 155'/%3E%3Cpath d='M232 230 C268 215, 282 178, 252 160 C228 172, 222 204, 232 230 Z' fill='%23a855f7' fill-opacity='0.07'/%3E%3Cpath d='M295 95 C275 72, 288 42, 315 48 C328 66, 316 88, 295 95 Z' fill='%23ec4899' fill-opacity='0.07'/%3E%3C/g%3E%3C/svg%3E\")";

function rotuloVerificacao(status) {
  switch (status) {
    case 'verificado':
      return {
        texto: 'Dono Verificado',
        classe: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      };
    case 'em_analise':
      return {
        texto: 'Em Análise',
        classe: 'bg-amber-100 text-amber-800 border border-amber-200',
      };
    case 'recusado':
      return {
        texto: 'Recusado — Reenviar',
        classe: 'bg-rose-100 text-rose-800 border border-rose-200',
      };
    default:
      return {
        texto: 'Pendente',
        classe: 'bg-fuchsia-100 text-fuchsia-800 border border-fuchsia-200',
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

  // Estados da verificação de identidade
  const [nomePerfil, setNomePerfil] = useState('');
  const [whatsappPerfil, setWhatsappPerfil] = useState('');
  const [documentoUrl, setDocumentoUrl] = useState('');
  const [selfieUrl, setSelfieUrl] = useState('');
  const [salvandoIdentidade, setSalvandoIdentidade] = useState(false);
  const [msgIdentidade, setMsgIdentidade] = useState('');

  // Estados do formulário de novo anúncio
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

  // Modal de feedback ao concluir negócio
  const [anuncioConcluindo, setAnuncioConcluindo] = useState(null);

  // Estados de pagamento Pix / Cartão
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
        setMsgIdentidade('Erro ao salvar verificação de identidade: ' + error.message);
        return;
      }

      setMsgIdentidade(
        proximoStatus === 'verificado'
          ? 'Dados de identidade atualizados com sucesso!'
          : 'Documentação enviada! Status atualizado para Em Análise.'
      );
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
        'Você atingiu o limite de anúncios ativos do seu plano. Pause ou marque um anúncio como vendido/alugado para liberar vaga, ou escolha um plano abaixo.'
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
      setMsgAnuncio('Anúncio publicado com sucesso na vitrine!');
      await carregarDados();
    } finally {
      setSalvandoAnuncio(false);
    }
  }

  async function alternarPausa(item) {
    const novoStatus = item.status === 'ativo' ? 'pausado' : 'ativo';

    if (novoStatus === 'ativo' && vagasDisponiveis <= 0) {
      alert(
        'Sem vagas ativas disponíveis no plano atual. Pause outro anúncio ou atualize seu plano.'
      );
      return;
    }

    await supabase
      .from('anuncio')
      .update({
        status: novoStatus,
        atualizado_em: new Date().toISOString(),
      })
      .eq('id', item.id);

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
        className="min-h-screen bg-[#fdf8ff] text-slate-800 flex items-center justify-center p-6"
        style={{ backgroundImage: ORQUIDEAS_FUNDO_SVG }}
      >
        <div className="rounded-2xl bg-white/95 border border-fuchsia-100 px-6 py-4 shadow-sm text-sm font-medium text-fuchsia-950">
          Carregando seu painel...
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div
        className="min-h-screen bg-[#fdf8ff] text-slate-800 flex items-center justify-center p-6"
        style={{ backgroundImage: ORQUIDEAS_FUNDO_SVG }}
      >
        <div className="max-w-md w-full rounded-2xl bg-white/95 border border-fuchsia-100 p-6 shadow-md space-y-4 text-center">
          <p className="font-semibold text-slate-900">
            Você precisa estar logado para acessar o painel.
          </p>
          <Link
            href="/entrar"
            className="inline-block rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow"
          >
            Ir para entrar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#fdf8ff] text-slate-800"
      style={{ backgroundImage: ORQUIDEAS_FUNDO_SVG }}
    >
      {/* Cabeçalho estilo Orquídeas */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-fuchsia-100">
        <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-fuchsia-600 to-purple-700 text-white font-bold flex items-center justify-center shadow-sm">
              DD
            </div>
            <div>
              <p className="font-bold text-slate-900 leading-tight">
                Direto com o Dono
              </p>
              <p className="text-xs text-fuchsia-700 font-medium">
                Sumaré • Cidade das Orquídeas e região
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-xl border border-fuchsia-200 bg-fuchsia-50/70 px-3 py-1.5 text-xs font-semibold text-fuchsia-900 hover:bg-fuchsia-100"
            >
              ← Vitrine
            </Link>
            <button
              type="button"
              onClick={encerrarSessao}
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              Terminar sessão
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* 1. Resumo do Plano e Status */}
        <section className="rounded-2xl bg-white/95 border border-fuchsia-100 p-5 shadow-sm space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold text-slate-900">
              Seu Plano Atual
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeIdentidade.classe}`}
              >
                {badgeIdentidade.texto}
              </span>
              <span className="rounded-full bg-purple-100 text-purple-800 border border-purple-200 px-3 py-1 text-xs font-bold uppercase">
                {perfil.plano} ({perfil.limite_anuncios}{' '}
                {perfil.limite_anuncios === 1 ? 'anúncio' : 'anúncios'})
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-700">
            Você utilizou{' '}
            <strong>
              {anunciosAtivos} de {perfil.limite_anuncios}
            </strong>{' '}
            anúncios ativos disponíveis no seu plano atual
            {perfil.plano_expira_em && (
              <>
                {' '}
                · Válido até{' '}
                <strong>
                  {new Date(perfil.plano_expira_em).toLocaleDateString('pt-BR')}
                </strong>
              </>
            )}
            .
          </p>

          <p className="text-xs text-slate-500">
            0% de comissão sobre venda ou aluguel. Se fechar negócio rápido, marque como concluído para liberar sua vaga dentro do período ativo.
          </p>
        </section>

        {/* 2. Verificação de Identidade */}
        <form
          onSubmit={salvarIdentidade}
          className="rounded-2xl bg-white/95 border border-fuchsia-100 p-5 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Verificação de Identidade
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Envie seus dados e links de documento e selfie para ganhar o selo{' '}
                <strong>Dono Verificado</strong> e passar mais confiança no WhatsApp.
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeIdentidade.classe}`}
            >
              {badgeIdentidade.texto}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nome completo
              </label>
              <input
                type="text"
                value={nomePerfil}
                onChange={(e) => setNomePerfil(e.target.value)}
                placeholder="Seu nome completo"
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                WhatsApp de contato
              </label>
              <input
                type="text"
                value={whatsappPerfil}
                onChange={(e) => setWhatsappPerfil(e.target.value)}
                placeholder="Ex.: 19999999999"
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Link do documento (RG / CNH)
              </label>
              <input
                type="url"
                value={documentoUrl}
                onChange={(e) => setDocumentoUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Link da selfie com documento
              </label>
              <input
                type="url"
                value={selfieUrl}
                onChange={(e) => setSelfieUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={salvandoIdentidade}
            className="w-full sm:w-auto rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
          >
            {salvandoIdentidade
              ? 'Enviando verificação...'
              : 'Enviar / Salvar Identidade'}
          </button>

          {msgIdentidade && (
            <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2">
              {msgIdentidade}
            </p>
          )}
        </form>

        {/* 3. Publicar Novo Anúncio */}
        <form
          onSubmit={publicarAnuncio}
          className="rounded-2xl bg-white/95 border border-fuchsia-100 p-5 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Publicar Novo Anúncio
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Título do Anúncio
              </label>
              <input
                required
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex.: Casa 3 dormitórios no Nova Veneza"
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Categoria
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              >
                <option value="Imóveis">Imóveis</option>
                <option value="Veículos">Veículos</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Cidade
              </label>
              <select
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              >
                {CIDADES_DISPONIVEIS.map((nomeCidade) => (
                  <option key={nomeCidade} value={nomeCidade}>
                    {nomeCidade}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Bairro ou região
              </label>
              <input
                required
                type="text"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                placeholder="Ex.: Centro, Matão, Nova Veneza"
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Valor (R$)
              </label>
              <input
                required
                type="number"
                step="0.01"
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                placeholder="Ex.: 350000"
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                WhatsApp do Proprietário (botão direto)
              </label>
              <input
                required
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ex.: 19995819397"
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Link da Fotografia Principal
              </label>
              <input
                type="url"
                value={imagemUrl}
                onChange={(e) => setImagemUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Descrição Detalhada
            </label>
            <textarea
              required
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva os detalhes do imóvel ou veículo, estado de conservação, documentação..."
              className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={salvandoAnuncio || vagasDisponiveis <= 0}
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm disabled:opacity-50"
          >
            {salvandoAnuncio ? 'Publicando...' : 'Publicar Anúncio Agora'}
          </button>

          {msgAnuncio && (
            <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
              {msgAnuncio}
            </p>
          )}
        </form>

        {/* 4. Os Meus Anúncios */}
        <section className="rounded-2xl bg-white/95 border border-fuchsia-100 p-5 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Os Meus Anúncios ({anuncios.length})
          </h2>

          {anuncios.length === 0 ? (
            <div className="rounded-xl bg-fuchsia-50/50 border border-fuchsia-100 p-4 text-sm text-slate-600">
              Ainda não publicaste nenhum anúncio.
            </div>
          ) : (
            <div className="space-y-3">
              {anuncios.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-fuchsia-100 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{item.titulo}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.status === 'ativo'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'pausado'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {item.status === 'ativo'
                          ? 'Ativo na vitrine'
                          : item.status === 'pausado'
                          ? 'Pausado'
                          : 'Vendido / Alugado'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {item.categoria} · {item.bairro ? `${item.bairro}, ` : ''}
                      {item.cidade || 'Sumaré'} · R${' '}
                      {Number(item.preco || 0).toLocaleString('pt-BR')}
                    </p>
                  </div>

                  {item.status !== 'concluido' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => alternarPausa(item)}
                        className="rounded-xl border border-fuchsia-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-fuchsia-50"
                      >
                        {item.status === 'ativo' ? 'Pausar' : 'Reativar'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setAnuncioConcluindo(item)}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Marcar Vendido / Alugado
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {anuncioConcluindo && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 space-y-3">
              <p className="font-semibold text-sm text-emerald-950">
                Parabéns pelo negócio em &ldquo;{anuncioConcluindo.titulo}&rdquo;!
              </p>
              <p className="text-xs text-emerald-900">
                Você fechou esse negócio direto com um interessado pelo site? Isso libera sua vaga imediatamente.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => finalizarNegocio(true)}
                  className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Sim, fechei pelo site!
                </button>
                <button
                  type="button"
                  onClick={() => finalizarNegocio(false)}
                  className="rounded-xl bg-slate-700 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Fechei por fora / Encerrar
                </button>
                <button
                  type="button"
                  onClick={() => setAnuncioConcluindo(null)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 5. Planos e Pagamento (Pix e Cartão) */}
        <section className="rounded-2xl bg-white/95 border border-fuchsia-100 p-5 shadow-sm space-y-4">
          <div>
            <span className="inline-block rounded-full bg-fuchsia-100 text-fuchsia-800 px-3 py-0.5 text-xs font-semibold mb-1">
              Planos transparentes • 30 dias
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Escolha o plano ideal para o seu anúncio
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Pagamento único por 30 dias, sem comissão de corretagem e sem renovação automática surpresa.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              CPF do pagador (11 dígitos para aprovação rápida no Pix)
            </label>
            <input
              type="text"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              placeholder="000.000.000-00"
              className="mt-1 w-full rounded-xl border border-fuchsia-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cartão Recomendado */}
            <div className="rounded-2xl border-2 border-purple-500 bg-gradient-to-b from-purple-50/60 to-white p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-slate-900">Recomendado</p>
                <span className="rounded-full bg-purple-600 text-white px-2.5 py-0.5 text-[10px] font-bold uppercase">
                  Mais escolhido
                </span>
              </div>
              <p className="text-2xl font-extrabold text-purple-900">
                R$ 29,90 <span className="text-xs font-normal text-slate-600">/ 30 dias</span>
              </p>
              <p className="text-xs text-slate-700">
                Até 3 anúncios ativos simultâneos por 30 dias + Selo Destaque na vitrine + troca livre de anúncios.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={carregandoPix || carregandoCartao}
                  onClick={() => gerarPagamentoPix('recomendado')}
                  className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:opacity-95 px-3 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50"
                >
                  {carregandoPix && planoSelecionado === 'recomendado'
                    ? 'Gerando Pix...'
                    : 'Pagar com Pix'}
                </button>
                <button
                  type="button"
                  disabled={carregandoPix || carregandoCartao}
                  onClick={() => pagarComCartao('recomendado')}
                  className="rounded-xl border border-purple-200 bg-white hover:bg-purple-50 px-3 py-2.5 text-xs font-semibold text-purple-900 disabled:opacity-50"
                >
                  Cartão
                </button>
              </div>
            </div>

            {/* Cartão Premium */}
            <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-amber-50/60 to-white p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-slate-900">Premium</p>
                <span className="rounded-full bg-amber-500 text-slate-950 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                  Máximo alcance
                </span>
              </div>
              <p className="text-2xl font-extrabold text-amber-900">
                R$ 59,90 <span className="text-xs font-normal text-slate-600">/ 30 dias</span>
              </p>
              <p className="text-xs text-slate-700">
                Até 10 anúncios ativos simultâneos por 30 dias + Destaque máximo + troca livre de anúncios.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={carregandoPix || carregandoCartao}
                  onClick={() => gerarPagamentoPix('premium')}
                  className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-95 px-3 py-2.5 text-xs font-bold text-slate-950 shadow-sm disabled:opacity-50"
                >
                  {carregandoPix && planoSelecionado === 'premium'
                    ? 'Gerando Pix...'
                    : 'Pagar com Pix'}
                </button>
                <button
                  type="button"
                  disabled={carregandoPix || carregandoCartao}
                  onClick={() => pagarComCartao('premium')}
                  className="rounded-xl border border-amber-300 bg-white hover:bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-950 disabled:opacity-50"
                >
                  Cartão
                </button>
              </div>
            </div>
          </div>

          {erroPix && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
              {erroPix}
            </p>
          )}

          {dadosPix && (
            <div className="rounded-2xl border border-fuchsia-200 bg-fuchsia-50/70 p-4 space-y-3">
              <p className="font-bold text-sm text-fuchsia-950">
                Pague o Pix para liberar os 30 dias
              </p>
              <p className="text-xs text-slate-700">
                Assim que o pagamento for confirmado, suas vagas e o destaque são liberados automaticamente.
              </p>

              {dadosPix.qrCodeBase64 && (
                <img
                  src={`data:image/png;base64,${dadosPix.qrCodeBase64}`}
                  alt="QR Code Pix"
                  className="h-44 w-44 rounded-xl border border-fuchsia-200 bg-white p-2 shadow-sm"
                />
              )}

              {dadosPix.qrCode && (
                <div className="space-y-2">
                  <textarea
                    readOnly
                    rows={3}
                    value={dadosPix.qrCode}
                    className="w-full rounded-xl border border-fuchsia-200 bg-white p-2.5 text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={copiarCodigoPix}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm"
                  >
                    {copiado ? 'Código copiado!' : 'Copiar código Pix'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-10 bg-slate-950 text-white py-6 px-4 text-center space-y-1">
        <p className="text-sm font-bold text-fuchsia-300">
          Direto com o Dono Sumaré
        </p>
        <p className="text-xs text-slate-400">
          Plataforma de classificados locais em Sumaré/SP — Cidade das Orquídeas e região, direto com o proprietário.
        </p>
      </footer>
    </div>
  );
}
