import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const limitesPorPlano = {
  recomendado: 3,
  premium: 10,
};

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const url = new URL(req.url);

    const paymentId =
      body?.data?.id ||
      url.searchParams.get('data.id') ||
      (body?.type === 'payment' ? body?.id : null);

    if (!paymentId) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json(
        { error: 'MERCADOPAGO_ACCESS_TOKEN não configurado.' },
        { status: 500 }
      );
    }

    const mpRes = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!mpRes.ok) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const payment = await mpRes.json();

    if (payment.status !== 'approved') {
      return NextResponse.json({ status: payment.status }, { status: 200 });
    }

    let referencia = {};
    try {
      referencia = payment.external_reference
        ? JSON.parse(payment.external_reference)
        : {};
    } catch {
      referencia = {};
    }

    const userId = referencia.userId;
    const planoKey = referencia.planoKey;

    if (!userId || !planoKey) {
      return NextResponse.json({ ignored: true }, { status: 200 });
    }

    const expiraEm = new Date();
    expiraEm.setDate(expiraEm.getDate() + 30);

    const { error } = await supabaseAdmin
      .from('perfis')
      .update({
        plano: planoKey,
        plano_expira_em: expiraEm.toISOString(),
        limite_anuncios: limitesPorPlano[planoKey] || 1,
      })
      .eq('id', userId);

    if (error) {
      return NextResponse.json(
        { error: 'Erro ao atualizar perfil no Supabase.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ received: true }, { status: 200 });
  }
}
