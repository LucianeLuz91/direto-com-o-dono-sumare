
import { NextResponse } from 'next/server';

const PLANOS_PIX = {
  recomendado: {
    title: 'Plano Recomendado - Direto com o Dono Sumaré',
    amount: 29.9,
    planoKey: 'recomendado',
  },
  premium: {
    title: 'Plano Premium - Direto com o Dono Sumaré',
    amount: 59.9,
    planoKey: 'premium',
  },
};

export async function POST(req) {
  try {
    const { planoId, userId, userEmail, cpf } = await req.json();
    const plano = PLANOS_PIX[planoId];

    if (!plano || !userId) {
      return NextResponse.json(
        { error: 'Plano ou utilizador inválido.' },
        { status: 400 }
      );
    }

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json(
        { error: 'MERCADOPAGO_ACCESS_TOKEN não configurado na Vercel.' },
        { status: 500 }
      );
    }

    const origin =
      req.headers.get('origin') || 'https://diretocomodonosumare.com.br';

    const cpfLimpo = String(cpf || '').replace(/\D/g, '');
    const emailPagador = userEmail || 'cliente@diretocomodonosumare.com.br';

    const payerPayload = {
      email: emailPagador,
      first_name: 'Cliente',
      last_name: 'Sumare',
    };

    if (cpfLimpo.length === 11) {
      payerPayload.identification = {
        type: 'CPF',
        number: cpfLimpo,
      };
    }

    const mpRes = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Idempotency-Key': `${userId}-${plano.planoKey}-${Date.now()}`,
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        transaction_amount: plano.amount,
        description: plano.title,
        payment_method_id: 'pix',
        payer: payerPayload,
        external_reference: JSON.stringify({
          userId,
          planoKey: plano.planoKey,
        }),
        notification_url: `${origin}/api/mercadopago/webhook`,
      }),
    });

    const data = await mpRes.json();

    if (!mpRes.ok) {
      return NextResponse.json(
        { error: 'Erro ao gerar Pix no Mercado Pago.', detalhes: data },
        { status: 500 }
      );
    }

    const txData = data?.point_of_interaction?.transaction_data || {};

    return NextResponse.json({
      paymentId: data.id,
      status: data.status,
      qrCode: txData.qr_code || null,
      qrCodeBase64: txData.qr_code_base64 || null,
      ticketUrl: txData.ticket_url || null,
    });
  } catch {
    return NextResponse.json(
      { error: 'Erro interno ao processar pagamento Pix.' },
      { status: 500 }
    );
  }
}
