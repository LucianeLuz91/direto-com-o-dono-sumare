const [processandoPlano, setProcessandoPlano] = useState(false);

async function lidarComPlano(plano) {
  const planoId = typeof plano === 'string' ? plano : plano?.id;

  if (!planoId || planoId === 'gratis') {
    const el = document.getElementById('novo-anuncio');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  if (!usuario?.id) {
    alert('Faça login novamente para escolher um plano.');
    router.push('/entrar');
    return;
  }

  try {
    setProcessandoPlano(true);

    const res = await fetch('/api/mercadopago/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planoId,
        userId: usuario.id,
        userEmail: usuario.email,
      }),
    });

    const data = await res.json();

    if (res.ok && data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
    } else {
      alert(data.error || 'Não foi possível abrir o pagamento do Mercado Pago.');
    }
  } catch {
    alert('Erro de rede ao iniciar o checkout.');
  } finally {
    setProcessandoPlano(false);
  }
}
