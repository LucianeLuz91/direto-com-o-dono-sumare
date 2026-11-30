async function carregarAnunciosVitrine() {
  const { data, error } = await supabase
    .from('anuncio')
    .select('*')
    .order('created_at', { ascending: false });

  if (!error) {
    setAnuncios(data || []);
  }
}
