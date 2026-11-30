import { NextResponse } from 'next/server';

const PLANOS = {
  recomendado: { titulo: 'Plano Recomendado - 30 dias', valor: 29.9 },
  premium: { titulo: 'Plano Premium - 30 dias', valor: 59.9 },
};

export async function POST(request) {
  try {
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json(
        { error: 'MERCADOPAGO_ACCESS_TOKEN não configurado na Vercel.' },
        { status: 500 }
      );
    }

    const { planoId, userId, userEmail, cpf, nome } = await request.json();
    const plano = PLANOS[planoId];

    if (!plano || !userId) {
      return NextResponse.json(
        { error: 'Plano ou usuário inválido.' },
        { status: 400 }
      );
    }

    const cpfLimpo = String(cpf || '').replace(/\D/g, '');
    const partesNome = String(nome || 'Anunciante Direto')
      .trim()
      .split(/\s+/);
    const firstName = partesNome[0] || 'Anunciante';
    const lastName = partesNome.slice(1).join(' ') || 'Direto';

    const payer = {
      email: userEmail || 'cliente@diretocomodonosumare.com.br',
      first_name: firstName,
      last_name: lastName,
    };

    if (cpfLimpo.length === 11) {
      payer.identification = {
        type: 'CPF',
        number: cpfLimpo,
      };
    }

    const origin = request.headers.get('origin') || 'https://diretocomodonosumare.com.br';

    const mpRes = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': `${userId}-${planoId}-${Date.now()}`,
      },
      body: JSON.stringify({
        transaction_amount: plano.valor,
        description: plano.titulo,
        payment_method_id: 'pix',
        notification_url: `${origin}/api/mercadopago/webhook`,
        payer,
        metadata: {
          user_id: userId,
          plano_id: planoId,
        },
      }),
    });

    const mpData = await mpRes.json();

    if (!mpRes.ok) {
      const detalheCausa = Array.isArray(mpData?.cause) && mpData.cause.length > 0
        ? mpData.cause.map((c) => c.description || c.code).join(' | ')
        : '';
      return NextResponse.json(
        {
          error: detalheCausa
            ? `${mpData?.message || 'Erro no Mercado Pago'}: ${detalheCausa}`
            : mpData?.message || 'Mercado Pago recusou a geração do Pix.',
        },
        { status: 400 }
      );
    }

    const txData = mpData?.point_of_interaction?.transaction_data || {};

    if (!txData.qr_code && !txData.qr_code_base64) {
      return NextResponse.json(
        { error: 'Pix criado, mas o QR Code não foi retornado pelo Mercado Pago.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      id: mpData.id,
      qrCode: txData.qr_code || '',
      qrCodeBase64: txData.qr_code_base64 || '',
    });
  } catch {
    return NextResponse.json(
      { error: 'Erro interno ao processar pagamento Pix.' },
      { status: 500 }
    );
  }
}
