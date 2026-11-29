import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const paymentId =
      body?.data?.id ||
      req.nextUrl.searchParams.get('data.id') ||
      req.nextUrl.searchParams.get('id');

    if (!paymentId) {
      return NextResponse.json({ received: true });
    }

    const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!mpToken || !supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'Variáveis do servidor ausentes para atualizar perfil.' },
        { status: 500 }
      );
    }

    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${mpToken}` },
    });

    if (!mpRes.ok) {
      return NextResponse.json(
        { error: 'Falha ao consultar pagamento no Mercado Pago.' },
        { status: 500 }
      );
    }

    const payment = await mpRes.json();

    if (payment.status === 'approved' && payment.external_reference) {
      const { userId, planoKey } = JSON.parse(payment.external_reference);

      const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
      await supabaseAdmin
        .from('perfis')
        .update({ plano: planoKey })
        .eq('id', userId);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Erro ao processar notificação do Mercado Pago.' },
      { status: 500 }
    );
  }
}
