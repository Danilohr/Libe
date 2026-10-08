import React, { useState, useEffect } from 'react';
import { supabase } from './services/supabase';
import Login from './Login';
import Cadastro from './Cadastro';
import EsqueciSenha from './EsqueciSenha';
import NovaSenha from './NovaSenha';
import AdminPainel from './AdminPainel';

export default function App() {
  const [telaAtual, setTelaAtual] = useState('login'); // 'login', 'cadastro', 'esqueci-senha', 'nova-senha', 'admin', 'home'

  useEffect(() => {
    // Verifica se o URL contém um código de recuperação ou se o Supabase detetou um evento de recovery
    const queryParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace('#', '?'));
    
    if (queryParams.has('code') || hashParams.has('code') || window.location.href.includes('type=recovery')) {
      setTelaAtual('nova-senha');
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setTelaAtual('nova-senha');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8f9fa', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      padding: '20px' 
    }}>
      {telaAtual === 'login' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          <Login 
            aoIrParaCadastro={() => setTelaAtual('cadastro')} 
            aoIrParaEsqueciSenha={() => setTelaAtual('esqueci-senha')}
            aoLogarSucesso={() => setTelaAtual('home')} 
          />
          
          {/* Botão temporário ou de atalho para aceder ao Painel Admin (facilita os testes) */}
          <button 
            onClick={() => setTelaAtual('admin')}
            style={{ marginTop: '20px', background: 'none', border: 'none', color: '#6c757d', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline' }}
          >
            Aceder ao Painel Admin (Modo de Teste)
          </button>
        </div>
      )}

      {telaAtual === 'cadastro' && (
        <Cadastro 
          aoVoltarLogin={() => setTelaAtual('login')} 
        />
      )}

      {telaAtual === 'esqueci-senha' && (
        <EsqueciSenha 
          aoVoltarLogin={() => setTelaAtual('login')} 
        />
      )}

      {telaAtual === 'nova-senha' && (
        <NovaSenha 
          aoConcluir={() => setTelaAtual('login')} 
        />
      )}

      {telaAtual === 'admin' && (
        <AdminPainel 
          aoSair={() => setTelaAtual('login')} 
        />
      )}

      {telaAtual === 'home' && (
        <div style={{ textAlign: 'center' }}>
          <h2>🎉 Bem-vindo ao Libe!</h2>
          <p>Login efetuado com sucesso.</p>
          <button 
            onClick={() => setTelaAtual('login')} 
            style={{ padding: '10px 20px', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Sair
          </button>
        </div>
      )}
    </div>
  );
}
