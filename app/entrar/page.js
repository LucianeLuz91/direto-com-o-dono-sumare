'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import {
  CabecalhoOrquidea,
  FundoOrquideas,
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
    padding: '11px 14px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#0f172a',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#faf8f6',
        color: '#1e293b',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        position: 'relative',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <FundoOrquideas />

      <CabecalhoOrquidea
        direita={
          <Link
            href="/"
            style={{
              textDecoration: 'none',
              color: '#065f46',
              fontWeight: '700',
              fontSize: '13px',
              padding: '8px 14px',
              borderRadius: '10px',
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
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '36px 20px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '450px',
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            border: '1px solid rgba(147, 51, 234, 0.16)',
            borderRadius: '22px',
            padding: '28px',
            boxShadow: '0 16px 36px rgba(15, 23, 42, 0.08)',
          }}
        >
          <div style={{ marginBottom: '20px' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#7e22ce',
                backgroundColor: '#f3e8ff',
                padding: '4px 12px',
                borderRadius: '999px',
                marginBottom: '10px',
              }}
            >
              🌸 Sumaré • Direto com o Dono
            </span>
            <h1 style={{ fontSize: '26px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px' }}>
              {modoCadastro ? 'Criar conta gratuita' : 'Entrar no painel'}
            </h1>
            <p style={{ fontSize: '14px', color: '#475569', margin: 0, lineHeight: 1.5 }}>
              {modoCadastro
                ? 'Cadastre-se para anunciar direto com o dono em Sumaré e escolher seu plano.'
                : 'Acesse sua conta para gerenciar seus anúncios, verificação e planos.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {modoCadastro && (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '5px' }}>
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
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '5px' }}>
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
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '5px' }}>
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
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '5px' }}>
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
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '5px' }}>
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
                  fontWeight: '600',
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
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '15px',
                fontWeight: '800',
                cursor: 'pointer',
                opacity: carregando ? 0.65 : 1,
                boxShadow: '0 6px 16px rgba(5, 150, 105, 0.25)',
              }}
            >
              {carregando ? 'Aguarde...' : modoCadastro ? 'Cadastrar' : 'Entrar'}
            </button>
          </form>

          <div
            style={{
              marginTop: '20px',
              paddingTop: '16px',
              borderTop: '1px solid #e2e8f0',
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
                color: '#7e22ce',
                fontWeight: '700',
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
