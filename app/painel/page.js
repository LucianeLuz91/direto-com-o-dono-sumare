'use client';

import { useState } from 'react';

export default function PainelPixExemplo({ userId, userEmail }) {
  const [planoSelecionado, setPlanoSelecionado] = useState(null);
  const [cpf, setCpf] = useState('');
  const [carregandoPix, setCarregandoPix] = useState(false);
  const [erroPix, setErroPix] = useState('');
  const [dadosPix, setDadosPix] = useState(null);
  const [copiado, setCopiado] = useState(false);

  async function gerarPagamentoPix(planoId) {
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

  async function copiarCodigoPix() {
    if (!dadosPix?.qrCode) return;
    await navigator.clipboard.writeText(dadosPix.qrCode);
    setCopiado(true);
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium">
          CPF do pagador (opcional, ajuda na aprovação)
        </label>
        <input
          type="text"
          value={cpf}
          onChange={(e) => setCpf(e.target.value)}
          placeholder="000.000.000-00"
          className="mt-1 w-full rounded border px-3 py-2 text-black"
        />
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          disabled={carregandoPix}
          onClick={() => gerarPagamentoPix('recomendado')}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {carregandoPix && planoSelecionado === 'recomendado'
            ? 'A gerar Pix...'
            : 'Pix Plano Recomendado'}
        </button>

        <button
          type="button"
          disabled={carregandoPix}
          onClick={() => gerarPagamentoPix('premium')}
          className="rounded bg-amber-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {carregandoPix && planoSelecionado === 'premium'
            ? 'A gerar Pix...'
            : 'Pix Plano Premium'}
        </button>
      </div>

      {erroPix && <p className="text-sm text-red-500">{erroPix}</p>}

      {dadosPix && (
        <div className="rounded border p-4 space-y-3">
          <p className="font-semibold">Pague o Pix para ativar o plano</p>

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
                className="w-full rounded border p-2 text-xs text-black"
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
  );
}
