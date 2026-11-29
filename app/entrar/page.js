'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return createClient(supabaseUrl, supabaseAnonKey);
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
      setMensagem('Configuração do Supabase indisponível no momento.');
      return;
    }

    try {
      if (modoCadastro) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: {
            data: {
              nome,
              whatsapp,
              cpf,
            },
          },
        });

        if (error) {
          setMensagem(error.message || 'Não foi possível concluir o cadastro.');
          setCarregando(false);
          return;
        }

        if (data?.session) {
          router.push('/painel');
          router.refresh();
          return;
        }

        setMensagem('Cadastro realizado! Verifique seu e-mail para confirmar a conta.');
        setModoCadastro(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: senha,
        });

        if (error) {
          setMensagem(error.message || 'E-mail ou senha inválidos.');
          setCarregando(false);
          return;
        }

        router.push('/painel');
        router.refresh();
      }
    } catch {
      setMensagem('Ocorreu um erro inesperado ao conectar com o servidor.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-gray-50">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="mb-6">
          <Link href="/" className="text-sm text-gray-600 hover:underline">
            ← Voltar para Direto com o Dono
          </Link>
          <h1 className="text-2xl font-bold mt-2">
            {modoCadastro ? 'Criar conta' : 'Entrar'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {modoCadastro
              ? 'Cadastre-se para anunciar direto com o dono em Sumaré.'
              : 'Acesse sua conta para gerenciar seus anúncios.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {modoCadastro && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Nome completo</label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="Seu nome"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">WhatsApp</label>
                <input
                  type="text"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="(19) 99999-9999"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">CPF</label>
                <input
                  type="text"
                  required
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="000.000.000-00"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Senha</label>
            <input
              type="password"
              required
              minLength={6}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="••••••••"
            />
          </div>

          {mensagem && (
            <div className="text-sm p-3 rounded-lg bg-gray-100 text-gray-800">
              {mensagem}
            </div>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-black text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {carregando
              ? 'Aguarde...'
              : modoCadastro
                ? 'Cadastrar'
                : 'Entrar'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-gray-100 text-center text-sm">
          <button
            type="button"
            onClick={() => {
              setModoCadastro(!modoCadastro);
              setMensagem(null);
            }}
            className="text-gray-700 hover:underline font-medium"
          >
            {modoCadastro
              ? 'Já tem conta? Fazer login'
              : 'Ainda não tem conta? Cadastre-se'}
          </button>
        </div>
      </div>
    </main>
  );
}
