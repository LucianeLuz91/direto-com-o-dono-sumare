const limitesPorPlano = {
  recomendado: 3,
  premium: 10,
};

const expiraEm = new Date();
expiraEm.setDate(expiraEm.getDate() + 30);

await supabaseAdmin
  .from('perfis')
  .update({
    plano: planoKey,
    plano_expira_em: expiraEm.toISOString(),
    limite_anuncios: limitesPorPlano[planoKey] || 1,
  })
  .eq('id', userId);
