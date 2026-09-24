import React, { useState } from 'react';
import { supabase } from './services/supabase';
import logo from './assets/logo-libe.jpeg';

export default function Login({ aoIrParaCadastro, aoIrParaEsqueciSenha, aoLogarSucesso, aoIrParaAdmin }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      // 1. Autentica no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });

      if (authError) throw authError;

      // 2. Busca o perfil na tabela 'profiles' de forma segura
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('tipo, status')
        .eq('id', authData.user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profileData) {
        aoLogarSucesso();
        return;
      }

      // 3. Bloqueio de profissional pendente ou rejeitado
      if (profileData.tipo === 'profissional') {
        if (profileData.status === 'pendente') {
          await supabase.auth.signOut();
          throw new Error('A sua conta de profissional está em análise pela moderação. Aguarde aprovação.');
        }
        if (profileData.status === 'rejeitado') {
          await supabase.auth.signOut();
          throw new Error('O seu cadastro de profissional foi rejeitado pela administração.');
        }
      }

      // 4. Redirecionamento de administrador
      if (profileData.tipo === 'administrador') {
        if (typeof aoIrParaAdmin === 'function') {
          aoIrParaAdmin();
          return;
        }
      }

      // 5. Utilizador normal ou profissional aprovado
      aoLogarSucesso();
    } catch (err) {
      setErro(err.message || 'Erro ao fazer login. Verifique os seus dados.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{ 
      width: '100%', 
      maxWidth: '420px', 
      margin: '0 auto',
      padding: '20px', 
      boxSizing: 'border-box',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      {/* Logótipo Circular */}
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <img 
          src={logo} 
          alt="Logo Libe" 
          style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', boxShadow: '0px 2px 8px rgba(0,0,0,0.08)' }} 
        />
      </div>

      {/* Título */}
      <h2 style={{ margin: '0 0 30px 0', fontSize: '18px', fontWeight: '500', color: '#6c757d', textAlign: 'center' }}>
        Libras e Bem-Estar
      </h2>

      {erro && (
        <div style={{ width: '100%', color: '#842029', backgroundColor: '#f8d7da', padding: '10px 14px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px', textAlign: 'center', border: '1px solid #f5c2c7', boxSizing: 'border-box' }}>
          {erro}
        </div>
      )}

      {/* Formulário */}
      <form onSubmit={handleLogin} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <input 
            type="email" 
            placeholder="seu-email@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '14px 16px', borderRadius: '8px', border: '1px solid #dee2e6', boxSizing: 'border-box', fontSize: '14px', outline: 'none', backgroundColor: '#fdfdfe', color: '#495057' }}
          />
        </div>

        <div>
          <input 
            type="password" 
            placeholder="••••••••"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={{ width: '100%', padding: '14px 16px', borderRadius: '8px', border: '1px solid #dee2e6', boxSizing: 'border-box', fontSize: '14px', outline: 'none', backgroundColor: '#fdfdfe', color: '#495057' }}
          />
          <div style={{ textAlign: 'right', marginTop: '8px' }}>
            <button 
              type="button" 
              onClick={aoIrParaEsqueciSenha}
              style={{ background: 'none', border: 'none', color: '#0d6efd', cursor: 'pointer', fontSize: '13px', padding: 0 }}
            >
              Esqueceu a senha?
            </button>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={carregando}
          style={{ width: '100%', padding: '14px', backgroundColor: '#0d6efd', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '15px', marginTop: '10px' }}
        >
          {carregando ? 'A entrar...' : 'Entrar'}
        </button>
      </form>

      {/* Rodapé e links adicionais */}
      <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#6c757d' }}>
        Não tem uma conta?{' '}
        <button 
          onClick={aoIrParaCadastro}
          style={{ background: 'none', border: 'none', color: '#0d6efd', cursor: 'pointer', fontWeight: '600', fontSize: '13px', padding: 0 }}
        >
          Criar conta
        </button>
      </div>

      {aoIrParaAdmin && (
        <div style={{ textAlign: 'center', marginTop: '25px' }}>
          <button 
            type="button"
            onClick={aoIrParaAdmin}
            style={{ background: 'none', border: 'none', color: '#6c757d', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline', padding: 0 }}
          >
            Aceder ao Painel Admin (Modo de Teste)
          </button>
        </div>
      )}
    </div>
  );
}