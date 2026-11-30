function normalizarCategoria(cat) {
  const texto = String(cat || '').toLowerCase();
  if (texto.startsWith('imóv') || texto.startsWith('imov')) return 'Imóveis';
  if (texto.startsWith('veíc') || texto.startsWith('veic')) return 'Veículos';
  return cat || '';
}

const anunciosVisiveis = (anuncios || []).filter((item) => {
  const statusOk = !item.status || item.status === 'ativo';
  const catItem = normalizarCategoria(item.categoria);
  const catFiltro =
    categoriaAtiva === 'Todos' ? 'Todos' : normalizarCategoria(categoriaAtiva);
  const catOk = catFiltro === 'Todos' || catItem === catFiltro;

  const cidadeOk =
    cidadeSelecionada === 'Todas as cidades' ||
    !item.cidade ||
    item.cidade === cidadeSelecionada;

  const termo = busca.trim().toLowerCase();
  const buscaOk =
    !termo ||
    [item.titulo, item.bairro, item.cidade, item.descricao]
      .filter(Boolean)
      .some((campo) => String(campo).toLowerCase().includes(termo));

  return statusOk && catOk && cidadeOk && buscaOk;
});
