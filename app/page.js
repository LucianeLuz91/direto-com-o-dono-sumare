'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

function normalizarCategoria(cat) {
  const texto = String(cat || '').toLowerCase();
  if (texto.startsWith('imóv') || texto.startsWith('imov')) return 'Imóveis';
  if (texto.startsWith('veíc') || texto.startsWith('veic')) return 'Veículos';
  return String(cat || '');
}

export default function VitrinePage() {
  const [anuncios, setAnuncios] = useState([]);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todos');
  const [cidadeSelecionada, setCidadeSelecionada] = useState('Todas as cidades');

  useEffect(() => {
    if (!supabase) return;

    async function carregar() {
      const { data, error } = await supabase
        .from('anuncio')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        setAnuncios(data);
      }
    }

    carregar();
  }, []);

  const anunciosVisiveis = (Array.isArray(anuncios) ? anuncios : []).filter(
    (item) => {
      if (!item) return false;
      const statusOk = !item.status || item.status === 'ativo';
      const catItem = normalizarCategoria(item.categoria);
      const catFiltro =
        categoriaAtiva === 'Todos'
          ? 'Todos'
          : normalizarCategoria(categoriaAtiva);
      const catOk = catFiltro === 'Todos' || catItem === catFiltro;

      const cidadeOk =
        cidadeSelecionada === 'Todas as cidades' ||
        !item.cidade ||
        item.cidade === cidadeSelecionada;

      const termo = String(busca || '').trim().toLowerCase();
      const buscaOk =
        !termo ||
        [item.titulo, item.bairro, item.cidade, item.descricao]
          .filter(Boolean)
          .some((campo) => String(campo).toLowerCase().includes(termo));

      return statusOk && catOk && cidadeOk && buscaOk;
    }
  );

  return (
    <div>
      <p>Total visível: {anunciosVisiveis.length}</p>
      {anunciosVisiveis.map((item, idx) => (
        <div key={item.id ?? idx}>
          <h3>{item.titulo || 'Sem título'}</h3>
          <p>{item.bairro || item.cidade || 'Sumaré'}</p>
        </div>
      ))}
    </div>
  );
}
