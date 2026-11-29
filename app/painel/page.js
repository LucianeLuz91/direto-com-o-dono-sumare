'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function PainelPage() {
  const [userId, setUserId] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const [planoAtual, setPlanoAtual] = useState('gratuito');
  const [carregandoSessao, setCarregandoSessao] = useState(true);

  const [planoSelecionado, setPlanoSelecionado] = useState(null);
  const [cpf, setCpf] = useState('');
  const [carregandoPix, setCarregandoPix] = useState(false);
  const [carregandoCartao, setCarregandoCartao] = useState(false);
  const [erroPix, setErroPix] = useState('');
  const [dadosPix, setDadosPix] = useState(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    async function carregarUsuario() {
      try {
        const { data, error } = await supabase.auth.getUser();
        if (error || !data?.user) {
          setCarregandoSessao(false);
          return;
        }

        const user = data.user;
        setUserId(user.id);
        setUserEmail(user.email || '');

        const { data: perfil } = await supabase
          .from('perfis')
          .select('plano')
          .eq('id', user.id)
          .single();

        if (perfil?.plano) {
          setPlanoAtual(perfil.plano);
        }
      } finally {
        setCarregandoSessao(false);
      }
    }

    carregarUsuario();
  }, []);

  async function gerarPagamentoPix(planoId) {
    if (!userId) {
      setErroPix('Faça login para gerar o pagamento Pix.');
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
          cpf,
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
    if (!userId) {
      setErroPix('Faça login para continuar com o cartão.');
      return;
    }

    setErroPix('');
    setCarregandoCartao(true);

    try {
      const resposta = await fetch('/api/mercadopago/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planoId,
          userId,
          userEmail,
        }),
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

  if (carregandoSessao) {
    return <div className="p-6">A carregar painel...</div>;
  }

  if (!userId) {
    return (
      <div className="p-6 space-y-3">
        <p className="font-medium">Você precisa estar logado para assinar um plano.</p>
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
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="rounded border p-4">
        <h1 className="text-xl font-bold">Painel - Direto com o Dono Sumaré</h1>
        <p className="text-sm opacity-80 mt-1">
          Plano atual: <strong>{planoAtual}</strong>
        </p>
      </div>

      <div className="rounded border p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium">
            CPF do pagador (opcional, ajuda na aprovação do Pix)
          </label>
          <input
            type="text"
            value={cpf}
            onChange={(e) => setCpf(e.target.value)}
            placeholder="000.000.000-00"
            className="mt-1 w-full rounded border px-3 py-2 text-black"
          />
        </div>

        <div className="space-y-2">
          <p className="font-semibold">Plano Recomendado — R$ 29,90</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={carregandoPix || carregandoCartao}
              onClick={() => gerarPagamentoPix('recomendado')}
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
            >
              {carregandoPix && planoSelecionado === 'recomendado'
                ? 'A gerar Pix...'
                : 'Gerar Pix Recomendado'}
            </button>

            <button
              type="button"
              disabled={carregandoPix || carregandoCartao}
              onClick={() => pagarComCartao('recomendado')}
              className="rounded bg-slate-700 px-4 py-2 text-white disabled:opacity-50"
            >
              {carregandoCartao ? 'A abrir...' : 'Pagar com Cartão'}
            </button>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t">
          <p className="font-semibold">Plano Premium — R$ 59,90</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={carregandoPix || carregandoCartao}
              onClick={() => gerarPagamentoPix('premium')}
              className="rounded bg-amber-600 px-4 py-2 text-white disabled:opacity-50"
            >
              {carregandoPix && planoSelecionado === 'premium'
                ? 'A gerar Pix...'
                : 'Gerar Pix Premium'}
            </button>

            <button
              type="button"
              disabled={carregandoPix || carregandoCartao}
              onClick={() => pagarComCartao('premium')}
              className="rounded bg-slate-700 px-4 py-2 text-white disabled:opacity-50"
            >
              {carregandoCartao ? 'A abrir...' : 'Pagar com Cartão'}
            </button>
          </div>
        </div>

        {erroPix && <p className="text-sm text-red-500">{erroPix}</p>}

        {dadosPix && (
          <div className="rounded border p-4 space-y-3 bg-neutral-900 text-white">
            <p className="font-semibold">Pague o Pix para ativar o plano</p>
            <p className="text-xs opacity-80">
              Após a confirmação do pagamento, o webhook atualiza seu plano automaticamente.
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
