'use client';

import { useEffect, useState } from 'react';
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

function rotuloVerificacao(status) {
  switch (status) {
    case 'verificado':
      return { texto: 'Identidade Verificada', classe: 'bg-emerald-600 text-white' };
    case 'em_analise':
      return { texto: 'Em Análise', classe: 'bg-amber-500 text-slate-950' };
    case 'recusado':
      return { texto: 'Verificação Recusada — Reenviar', classe: 'bg-red-600 text-white' };
    default:
      return { texto: 'Pendente de Envio', classe: 'bg-slate-600 text-white' };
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

  async function salvarIdentidade(e) {
    e.preventDefault();
    if (!userId) return;

    setMsgIdentidade('');
    const docLimpo = documentoUrl.trim();
    const selfieLimpa = selfieUrl.trim();

    if (!docLimpo && !selfieLimpa) {
      setMsgIdentidade('Informe ao menos o link do documento ou da selfie para enviar à verificação.');
      return;
    }

    setSalvandoIdentidade(true);
    try {
      const proximoStatus =
        perfil.status_verificacao === 'verificado' ? 'verificado' : 'em_analise';

      const { error } = await supabase
        .from('perfis')
        .upsert(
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
        'Você atingiu o limite de anúncios ativos do seu plano. Pause ou marque um anúncio como vendido/alugado para liberar vaga, ou faça upgrade abaixo.'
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
    return <div className="p-6">A carregar seu painel...</div>;
  }

  if (!userId) {
    return (
      <div className="p-6 space-y-3">
        <p className="font-medium">Você precisa estar logado para acessar o painel.</p>
        <a
          href="/entrar"
          className="inline-block rounded bg-blue-600 px-4 py-2 text-white"
        >
          Ir para entrar
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      {/* 1. Resumo do Plano e Transparência */}
      <div className="rounded-lg border p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">Painel do Anunciante — Direto com o Dono</h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeIdentidade.classe}`}>
              {badgeIdentidade.texto}
            </span>
            <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white uppercase">
              Plano {perfil.plano}
            </span>
          </div>
        </div>

        <p className="text-sm opacity-90">
          Vagas utilizadas: <strong>{anunciosAtivos} de {perfil.limite_anuncios}</strong> anúncios ativos
          {perfil.plano_expira_em && (
            <> · Válido até <strong>{new Date(perfil.plano_expira_em).toLocaleDateString('pt-BR')}</strong></>
          )}
        </p>

        <p className="text-xs opacity-75">
          0% de comissão sobre venda ou aluguel. Se fechar negócio rápido, marque como concluído para liberar sua vaga e anunciar outro item dentro do período ativo.
        </p>
      </div>

      {/* 2. Verificação de Identidade */}
      <form onSubmit={salvarIdentidade} className="rounded-lg border p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Verificação de Identidade</h2>
            <p className="text-xs opacity-75">
              Confirme seus dados e links de documento e selfie para passar mais segurança aos compradores.
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeIdentidade.classe}`}>
            {badgeIdentidade.texto}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium">Nome completo</label>
            <input
              type="text"
              value={nomePerfil}
              onChange={(e) => setNomePerfil(e.target.value)}
              placeholder="Seu nome completo"
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">WhatsApp de contato</label>
            <input
              type="text"
              value={whatsappPerfil}
              onChange={(e) => setWhatsappPerfil(e.target.value)}
              placeholder="Ex.: 19999999999"
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Link do documento (RG / CNH)</label>
            <input
              type="url"
              value={documentoUrl}
              onChange={(e) => setDocumentoUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Link da selfie com documento</label>
            <input
              type="url"
              value={selfieUrl}
              onChange={(e) => setSelfieUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={salvandoIdentidade}
          className="rounded bg-purple-700 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {salvandoIdentidade ? 'Salvando verificação...' : 'Salvar Verificação de Identidade'}
        </button>

        {msgIdentidade && <p className="text-sm font-medium text-emerald-400">{msgIdentidade}</p>}
      </form>

      {/* 3. Formulário de Novo Anúncio */}
      <form onSubmit={publicarAnuncio} className="rounded-lg border p-5 space-y-4">
        <h2 className="text-lg font-bold">Publicar Novo Anúncio</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium">Título do anúncio</label>
            <input
              required
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex.: Casa 2 quartos no Jardim Dall'Orto"
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Categoria</label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2 text-black bg-white"
            >
              <option value="Imóveis">Imóveis</option>
              <option value="Veículos">Veículos</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium">Cidade</label>
            <select
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2 text-black bg-white"
            >
              {CIDADES_DISPONIVEIS.map((nomeCidade) => (
                <option key={nomeCidade} value={nomeCidade}>
                  {nomeCidade}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium">Bairro ou região</label>
            <input
              required
              type="text"
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
              placeholder="Ex.: Nova Veneza, Centro, Cambuí, Jardins..."
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Valor (R$)</label>
            <input
              required
              type="number"
              step="0.01"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              placeholder="Ex.: 250000"
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">WhatsApp direto (com DDD)</label>
            <input
              required
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Ex.: 19999999999"
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium">Link da foto principal</label>
            <input
              type="url"
              value={imagemUrl}
              onChange={(e) => setImagemUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded border px-3 py-2 text-black"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium">Descrição completa</label>
          <textarea
            required
            rows={3}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Detalhes do imóvel ou veículo, condições de negociação..."
            className="mt-1 w-full rounded border px-3 py-2 text-black"
          />
        </div>

        <button
          type="submit"
          disabled={salvandoAnuncio || vagasDisponiveis <= 0}
          className="rounded bg-green-600 px-5 py-2.5 font-medium text-white disabled:opacity-50"
        >
          {salvandoAnuncio ? 'Publicando...' : 'Publicar Anúncio Agora'}
        </button>

        {msgAnuncio && <p className="text-sm font-medium text-amber-500">{msgAnuncio}</p>}
      </form>

      {/* 4. Gestão dos Meus Anúncios */}
      <div className="rounded-lg border p-5 space-y-4">
        <h2 className="text-lg font-bold">Meus Anúncios ({anuncios.length})</h2>

        {anuncios.length === 0 ? (
          <p className="text-sm opacity-75">Você ainda não publicou nenhum anúncio.</p>
        ) : (
          <div className="space-y-3">
            {anuncios.map((item) => (
              <div
                key={item.id}
                className="rounded border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{item.titulo}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${
                        item.status === 'ativo'
                          ? 'bg-green-600 text-white'
                          : item.status === 'pausado'
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-600 text-white'
                      }`}
                    >
                      {item.status === 'ativo'
                        ? 'Ativo na vitrine'
                        : item.status === 'pausado'
                        ? 'Pausado'
                        : 'Vendido / Alugado'}
                    </span>
                  </div>
                  <p className="text-xs opacity-75 mt-1">
                    {item.categoria} · {item.bairro ? `${item.bairro}, ` : ''}{item.cidade || 'Sumaré'} · R$ {Number(item.preco || 0).toLocaleString('pt-BR')}
                  </p>
                </div>

                {item.status !== 'concluido' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => alternarPausa(item)}
                      className="rounded border px-3 py-1.5 text-xs font-medium"
                    >
                      {item.status === 'ativo' ? 'Pausar' : 'Reativar'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAnuncioConcluindo(item)}
                      className="rounded bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Marcar Vendido / Alugado
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Caixa de confirmação de negócio fechado */}
        {anuncioConcluindo && (
          <div className="rounded border border-emerald-500 p-4 space-y-3 bg-emerald-950/30">
            <p className="font-semibold text-sm">
              Parabéns pelo negócio em "{anuncioConcluindo.titulo}"!
            </p>
            <p className="text-xs opacity-90">
              Você fechou esse negócio direto com um interessado pelo site? Isso libera sua vaga imediatamente para anunciar outro item se desejar.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => finalizarNegocio(true)}
                className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
              >
                Sim, fechei pelo site!
              </button>
              <button
                type="button"
                onClick={() => finalizarNegocio(false)}
                className="rounded bg-slate-700 px-3 py-1.5 text-xs font-medium text-white"
              >
                Fechei por fora / Encerrar
              </button>
              <button
                type="button"
                onClick={() => setAnuncioConcluindo(null)}
                className="rounded border px-3 py-1.5 text-xs"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Planos e Pagamento (Pix e Cartão) */}
      <div className="rounded-lg border p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold">Aumentar Vagas e Destaque (30 dias sem assinatura recorrente)</h2>
          <p className="text-xs opacity-75 mt-1">
            Pagamento único por 30 dias. Sem renovação automática surpresa e sem comissão.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium">
            CPF do pagador (opcional, facilita aprovação no Pix)
          </label>
          <input
            type="text"
            value={cpf}
            onChange={(e) => setCpf(e.target.value)}
            placeholder="000.000.000-00"
            className="mt-1 w-full rounded border px-3 py-2 text-black"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded border p-4 space-y-3">
            <p className="font-bold">Plano Recomendado — R$ 29,90</p>
            <p className="text-xs opacity-80">
              Até 3 anúncios ativos simultâneos por 30 dias + Selo Destaque na vitrine + troca livre de anúncios.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => gerarPagamentoPix('recomendado')}
                className="rounded bg-blue-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
              >
                {carregandoPix && planoSelecionado === 'recomendado'
                  ? 'Gerando Pix...'
                  : 'Pagar com Pix'}
              </button>

              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => pagarComCartao('recomendado')}
                className="rounded bg-slate-700 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
              >
                Cartão
              </button>
            </div>
          </div>

          <div className="rounded border p-4 space-y-3">
            <p className="font-bold">Plano Premium — R$ 59,90</p>
            <p className="text-xs opacity-80">
              Até 10 anúncios ativos simultâneos por 30 dias + Destaque máximo + troca livre de anúncios.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => gerarPagamentoPix('premium')}
                className="rounded bg-amber-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
              >
                {carregandoPix && planoSelecionado === 'premium'
                  ? 'Gerando Pix...'
                  : 'Pagar com Pix'}
              </button>

              <button
                type="button"
                disabled={carregandoPix || carregandoCartao}
                onClick={() => pagarComCartao('premium')}
                className="rounded bg-slate-700 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
              >
                Cartão
              </button>
            </div>
          </div>
        </div>

        {erroPix && <p className="text-sm text-red-500">{erroPix}</p>}

        {dadosPix && (
          <div className="rounded border p-4 space-y-3 bg-neutral-900 text-white">
            <p className="font-semibold">Pague o Pix para liberar os 30 dias</p>
            <p className="text-xs opacity-80">
              Assim que o pagamento for confirmado, suas vagas e o destaque são liberados automaticamente.
            </p>

            {dadosPix.qrCodeBase64 && (
              <img
                src={`data:image/png;base64,${dadosPix.qrCodeBase64}`}
                alt="QR Code Pix"
                className="h-44 w-44 rounded bg-white p-2"
              />
            )}

            {dadosPix.qrCode && (
              <div className="space-y-2">
                <textarea
                  readOnly
                  rows={3}
                  value={dadosPix.qrCode}
                  className="w-full rounded border p-2 text-xs text-black bg-white"
                />
                <button
                  type="button"
                  onClick={copiarCodigoPix}
                  className="rounded bg-green-600 px-4 py-2 text-sm text-white"
                >
                  {copiado ? 'Código copiado!' : 'Copiar código Pix'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
