'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import {
  CabecalhoOrquidea,
  ESTILO_CARTAO_ORQUIDEA,
  ESTILO_CONTAINER_ORQUIDEA,
  ESTILO_FUNDO_ORQUIDEAS,
  RodapeOrquidea,
} from '../componentes/VisualOrquidea';

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return createClient(supabaseUrl, supabaseAnonKey);
}

function comTimeout(promessa, ms = 15000) {
  return Promise.race([
    promessa,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Tempo esgotado ao comunicar com o Supabase.')), ms)
    ),
  ]);
}

export default function Entrar() {
  const router = useRouter();
  const [modoCadastro, setModoCadastro] = useState(false);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [cpf, setCpf] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setCarregando(true);
    setMensagem(null);

    const supabase = getSupabase();
    if (!supabase) {
      setCarregando(false);
      setMensagem('Configuração do Supabase ausente na Vercel. Verifique as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.');
      return;
    }

    const emailLimpo = email.trim();
    const whatsappLimpo = whatsapp.replace(/\D/g, '');
    const cpfLimpo = cpf.replace(/\D/g, '');

    try {
      if (modoCadastro) {
        const { data, error } = await comTimeout(
          supabase.auth.signUp({
            email: emailLimpo,
            password: senha,
            options: {
              data: {
                nome: nome.trim(),
                whatsapp: whatsappLimpo,
                cpf: cpfLimpo,
              },
            },
          })
        );

        if (error) {
          setMensagem(error.message || 'Não foi possível concluir o cadastro.');
          return;
        }

        if (data?.session) {
          router.push('/painel');
          router.refresh();
          return;
        }

        setMensagem('Cadastro realizado! Verifique seu e-mail (e a caixa de spam) para confirmar a conta e depois faça login.');
        setModoCadastro(false);
      } else {
        const { error } = await comTimeout(
          supabase.auth.signInWithPassword({
            email: emailLimpo,
            password: senha,
          })
        );

        if (error) {
          setMensagem(error.message || 'E-mail ou senha inválidos.');
          return;
        }

        router.push('/painel');
        router.refresh();
      }
    } catch (err) {
      setMensagem(err?.message || 'Ocorreu um erro inesperado ao conectar com o servidor.');
    } finally {
      setCarregando(false);
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '14px',
    border: '1px solid #d1d5db',
    fontSize: '14px',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#111827',
  };

  return (
    <div style={ESTILO_FUNDO_ORQUIDEAS}>
      <CabecalhoOrquidea
        direita={
          <Link
            href="/"
            style={{
              textDecoration: 'none',
              color: '#059669',
              fontWeight: 600,
              fontSize: '13px',
              padding: '8px 14px',
              borderRadius: '12px',
              backgroundColor: '#ecfdf5',
              whiteSpace: 'nowrap',
            }}
          >
            ← Voltar à Vitrine
          </Link>
        }
      />

      <main
        style={{
          ...ESTILO_CONTAINER_ORQUIDEA,
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: '28px',
          paddingBottom: '28px',
        }}
      >
        <div style={{ ...ESTILO_CARTAO_ORQUIDEA, width: '100%', padding: '26px' }}>
          <div style={{ marginBottom: '20px' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '12px',
                fontWeight: 600,
                color: '#7c3aed',
                backgroundColor: '#f3e8ff',
                padding: '4px 12px',
                borderRadius: '999px',
                marginBottom: '10px',
              }}
            >
              🌸 Sumaré • Direto com o Dono
            </span>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 6px', lineHeight: 1.2 }}>
              {modoCadastro ? 'Criar conta gratuita' : 'Entrar no painel'}
            </h1>
            <p style={{ fontSize: '14px', color: '#4b5563', margin: 0, lineHeight: 1.5 }}>
              {modoCadastro
                ? 'Cadastre-se para anunciar direto com o dono em Sumaré e escolher seu plano.'
                : 'Acesse sua conta para gerenciar seus anúncios, verificação e planos.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {modoCadastro && (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '6px' }}>
                    Nome completo
                  </label>
                  <input
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    style={inputStyle}
                    placeholder="Seu nome completo"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '6px' }}>
                    WhatsApp
                  </label>
                  <input
                    type="text"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    style={inputStyle}
                    placeholder="(19) 99999-9999"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '6px' }}>
                    CPF
                  </label>
                  <input
                    type="text"
                    required
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    style={inputStyle}
                    placeholder="000.000.000-00"
                  />
                </div>
              </>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '6px' }}>
                E-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '6px' }}>
                Senha
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                style={inputStyle}
                placeholder="••••••••"
              />
            </div>

            {mensagem && (
              <div
                style={{
                  fontSize: '13px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: '#f3e8ff',
                  color: '#4c1d95',
                  fontWeight: 600,
                }}
              >
                {mensagem}
              </div>
            )}

            <button
              type="submit"
              disabled={carregando}
              style={{
                width: '100%',
                backgroundColor: '#059669',
                color: '#ffffff',
                border: 'none',
                borderRadius: '14px',
                padding: '13px 16px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                opacity: carregando ? 0.65 : 1,
              }}
            >
              {carregando ? 'Aguarde...' : modoCadastro ? 'Cadastrar' : 'Entrar'}
            </button>
          </form>

          <div
            style={{
              marginTop: '20px',
              paddingTop: '16px',
              borderTop: '1px solid #e5e7eb',
              textAlign: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setModoCadastro(!modoCadastro);
                setMensagem(null);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#7c3aed',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              {modoCadastro ? 'Já tem conta? Fazer login' : 'Ainda não tem conta? Cadastre-se'}
            </button>
          </div>
        </div>
      </main>

      <RodapeOrquidea />
    </div>
  );
}
