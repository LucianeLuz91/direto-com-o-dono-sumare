'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const CIDADES_DISPONIVEIS = [
  'Sumaré',
  'São Paulo (Capital)',
  'Campinas',
  'Hortolândia',
  'Valinhos',
  'Vinhedo',
  'Paulínia',
  'Nova Odessa',
  'Americana',
  'Outras cidades da região',
];

const ORQUIDEAS_FUNDO_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='360' viewBox='0 0 360 360'%3E%3Cg fill='none' stroke='%23d946ef' stroke-opacity='0.14' stroke-width='1.5'%3E%3Cpath d='M45 340 C65 240, 115 175, 165 110'/%3E%3Cpath d='M95 225 C60 205, 55 165, 88 152 C108 170, 106 202, 95 225 Z' fill='%23ec4899' fill-opacity='0.07'/%3E%3Cpath d='M110 190 C130 155, 170 155, 178 188 C158 208, 128 204, 110 190 Z' fill='%23a855f7' fill-opacity='0.07'/%3E%3Cpath d='M145 135 C120 105, 132 68, 166 72 C182 95, 170 124, 145 135 Z' fill='%23ec4899' fill-opacity='0.08'/%3E%3Cpath d='M165 110 C198 85, 235 102, 226 136 C202 152, 176 138, 165 110 Z' fill='%23c026d3' fill-opacity='0.07'/%3E%3Cpath d='M265 345 C250 260, 225 205, 195 155'/%3E%3Cpath d='M232 230 C268 215, 282 178, 252 160 C228 172, 222 204, 232 230 Z' fill='%23a855f7' fill-opacity='0.07'/%3E%3Cpath d='M295 95 C275 72, 288 42, 315 48 C328 66, 316 88, 295 95 Z' fill='%23ec4899' fill-opacity='0.07'/%3E%3C/g%3E%3C/svg%3E\")";

function rotuloVerificacao(status) {
  switch (status) {
    case 'verificado':
      return {
        texto: 'Dono Verificado',
        classe: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      };
    case 'em_analise':
      return {
        texto: 'Em Análise',
        classe: 'bg-amber-100 text-amber-800 border border-amber-200',
      };
    case 'recusado':
      return {
        texto: 'Recusado — Reenviar',
        classe: 'bg-rose-100 text-rose-800 border border-rose-200',
      };
    default:
      return {
        texto: 'Pendente',
        classe: 'bg-fuchsia-100 text-fuchsia-800 border border-fuchsia-200',
      };
  }
}

export default function PainelPage() {
  const [userId, setUserId] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const [perfil, setPerfil] = useState({
    plano: 'gratuito',
    plano_expira_em: null,
    limite_anuncios: 1,
    nome: '',
    whatsapp: '',
    status_verificacao: 'pendente',
    documento_url: '',
    selfie_url: '',
  });
  const [anuncios, setAnuncios] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Estados da verificação de identidade
  const [nomePerfil, setNomePerfil] = useState('');
  const [whatsappPerfil, setWhatsappPerfil] = useState('');
  const [documentoUrl, setDocumentoUrl] = useState('');
  const [selfieUrl, setSelfieUrl] = useState('');
  const [salvandoIdentidade, setSalvandoIdentidade] = useState(false);
  const [msgIdentidade, setMsgIdentidade] = useState('');

  // Estados do formulário de novo anúncio
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Imóveis');
  const [cidade, setCidade] = useState('Sumaré');
  const [bairro, setBairro] = useState('');
  const [preco, setPreco] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [imagemUrl, setImagemUrl] = useState('');
  const [descricao, setDescricao] = useState('');
  const [salvandoAnuncio, setSalvandoAnuncio] = useState(false);
  const [msgAnuncio, setMsgAnuncio] = useState('');

  // Modal de feedback ao concluir negócio
  const [anuncioConcluindo, setAnuncioConcluindo] = useState(null);

  // Estados de pagamento Pix / Cartão
  const [planoSelecionado, setPlanoSelecionado] = useState(null);
  const [cpf, setCpf] = useState('');
  const [carregandoPix, setCarregandoPix] = useState(false);
  const [carregandoCartao, setCarregandoCartao] = useState(false);
  const [erroPix, setErroPix] = useState('');
  const [dadosPix, setDadosPix] = useState(null);
  const [copiado, setCopiado] = useState(false);

  async function carregarDados() {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data?.user) {
        setCarregando(false);
        return;
      }

      const user = data.user;
      setUserId(user.id);
      setUserEmail(user.email || '');

      let { data: dadosPerfil } = await supabase
        .from('perfis')
        .select(
          'nome, whatsapp, plano, plano_expira_em, limite_anuncios, status_verificacao, documento_url, selfie_url'
        )
        .eq('id', user.id)
        .maybeSingle();

      if (!dadosPerfil) {
        const perfilInicial = {
          id: user.id,
          nome: user.user_metadata?.nome || user.user_metadata?.full_name || '',
          whatsapp: '',
          plano: 'gratuito',
          limite_anuncios: 1,
          status_verificacao: 'pendente',
          documento_url: '',
          selfie_url: '',
        };

        const { data: criado } = await supabase
          .from('perfis')
          .upsert(perfilInicial, { onConflict: 'id' })
          .select(
            'nome, whatsapp, plano, plano_expira_em, limite_anuncios, status_verificacao, documento_url, selfie_url'
          )
          .maybeSingle();

        dadosPerfil = criado || perfilInicial;
      }

      const expirou =
        dadosPerfil.plano_expira_em &&
        new Date(dadosPerfil.plano_expira_em) < new Date();

      const perfilNormalizado = {
        plano: expirou ? 'gratuito' : dadosPerfil.plano || 'gratuito',
        plano_expira_em: dadosPerfil.plano_expira_em || null,
        limite_anuncios: expirou ? 1 : dadosPerfil.limite_anuncios || 1,
        nome: dadosPerfil.nome || '',
        whatsapp: dadosPerfil.whatsapp || '',
        status_verificacao: dadosPerfil.status_verificacao || 'pendente',
        documento_url: dadosPerfil.documento_url || '',
        selfie_url: dadosPerfil.selfie_url || '',
      };

      setPerfil(perfilNormalizado);
      setNomePerfil(perfilNormalizado.nome);
      setWhatsappPerfil(perfilNormalizado.whatsapp);
      setDocumentoUrl(perfilNormalizado.documento_url);
      setSelfieUrl(perfilNormalizado.selfie_url);

      if (!whatsapp && perfilNormalizado.whatsapp) {
        setWhatsapp(perfilNormalizado.whatsapp);
      }

      const { data: listaAnuncios } = await supabase
        .from('anuncio')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setAnuncios(listaAnuncios || []);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  async function encerrarSessao() {
    await supabase.auth.signOut();
    window.location.href = '/entrar';
  }

  async function salvarIdentidade(e) {
    e.preventDefault();
    if (!userId) return;

    setMsgIdentidade('');
    const docLimpo = documentoUrl.trim();
    const selfieLimpa = selfieUrl.trim();

    if (!docLimpo && !selfieLimpa) {
      setMsgIdentidade(
        'Informe o link do documento ou da selfie para enviar à verificação.'
      );
      return;
    }

    setSalvandoIdentidade(true);
    try {
      const proximoStatus =
        perfil.status_verificacao === 'verificado' ? 'verificado' : 'em_analise';

      const { error } = await supabase.from('perfis').upsert(
