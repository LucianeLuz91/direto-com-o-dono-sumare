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

    const { planoId, userId, userEmail, cpf } = await request.json();
    const plano = PLANOS[planoId];

    if (!plano || !userId) {
      return NextResponse.json(
        { error: 'Plano ou usuário inválido.' },
        { status: 400 }
      );
    }

    const cpfLimpo = String(cpf || '').replace(/\D/g, '');
    const payer = {
      email: userEmail || 'cliente@diretocomodonosumare.com.br',
    };

    if (cpfLimpo.length === 11) {
      payer.identification = {
        type: 'CPF',
        number: cpfLimpo,
      };
    }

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
        payer,
        metadata: {
          user_id: userId,
          plano_id: planoId,
        },
      }),
    });

    const mpData = await mpRes.json();

    if (!mpRes.ok) {
      return NextResponse.json(
        { error: mpData?.message || 'Mercado Pago recusou a geração do Pix.' },
        { status: 400 }
      );
    }

    const txData = mpData?.point_of_interaction?.transaction_data || {};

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
