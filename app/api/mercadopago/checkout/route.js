import { NextResponse } from 'next/server';

const PLANOS = {
  recomendado: {
    title: 'Plano Recomendado - Direto com o Dono Sumaré',
    price: 29.9,
    planoKey: 'recomendado',
  },
  premium: {
    title: 'Plano Premium - Direto com o Dono Sumaré',
    price: 59.9,
    planoKey: 'premium',
  },
};

export async function POST(req) {
  try {
    const { planoId, userId, userEmail } = await req.json();
    const plano = PLANOS[planoId];

    if (!plano || !userId) {
      return NextResponse.json(
        { error: 'Plano ou usuário inválido.' },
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

    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        items: [
          {
            title: plano.title,
            quantity: 1,
            currency_id: 'BRL',
            unit_price: plano.price,
          },
        ],
        payer: userEmail ? { email: userEmail } : undefined,
        external_reference: JSON.stringify({
          userId,
          planoKey: plano.planoKey,
        }),
        back_urls: {
          success: `${origin}/painel?pagamento=sucesso&plano=${plano.planoKey}`,
          failure: `${origin}/painel?pagamento=falha`,
          pending: `${origin}/painel?pagamento=pendente`,
        },
        auto_return: 'approved',
        notification_url: `${origin}/api/mercadopago/webhook`,
      }),
    });

    const data = await mpRes.json();

    if (!mpRes.ok || !data.init_point) {
      return NextResponse.json(
        { error: 'Erro ao criar preferência no Mercado Pago.', detalhes: data },
        { status: 500 }
      );
    }

    return NextResponse.json({ checkoutUrl: data.init_point });
  } catch {
    return NextResponse.json(
      { error: 'Erro interno ao gerar checkout.' },
      { status: 500 }
    );
  }
}
