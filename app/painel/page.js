const LIMITES_FOTOS_POR_PLANO = {
  gratuito: 5,
  recomendado: 10,
  premium: 15,
};

function obterLimiteFotosPorPlano(plano) {
  const chave = String(plano || 'gratuito').toLowerCase();
  return LIMITES_FOTOS_POR_PLANO[chave] ?? LIMITES_FOTOS_POR_PLANO.gratuito;
}
