import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const PLANOS = {
  recomendado: { limite: 3, dias: 30 },
  premium: { limite: 10, dias: 30 },
};

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey);
}

async function ativarPlano({ supabaseAdmin, userId, planoId }) {
  const cfg = PLANOS[planoId];
  if (!userId || !cfg) return;

  const expiraEm = new Date(Date.now() + cfg.dias * 24 * 60 * 60 * 1000).toISOString();

  await supabaseAdmin
    .from('perfis')
    .update({
      plano: planoId,
      limite_anuncios: cfg.limite,
      plano_expira_em: expiraEm,
    })
    .eq('id', userId);
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const supabaseAdmin = getAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json({ ok: true, aviso: 'Sem service role configurada' });
    }

    const paymentId = body?.data?.id || body?.id;
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

    if (paymentId && accessToken) {
      const resp = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (resp.ok) {
        const payment = await resp.json();
        if (payment.status === 'approved') {
          const userId = payment.metadata?.user_id || payment.external_reference;
          const planoId = payment.metadata?.plano_id;
          await ativarPlano({ supabaseAdmin, userId, planoId });
        }
      }
    } else if (body?.status === 'approved' && body?.userId && body?.planoId) {
      await ativarPlano({
        supabaseAdmin,
        userId: body.userId,
        planoId: body.planoId,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Erro no webhook' },
      { status: 500 }
    );
  }
}
