import React, { useState, useEffect } from 'react';
import { supabase } from './services/supabase';
import logo from './assets/logo-libe.jpeg';

export default function AdminPainel({ aoSair }) {
  const [abaAtiva, setAbaAtiva] = useState('profissionais'); // 'profissionais' ou 'aulas'
  
  // Estados para Profissionais
  const [profissionais, setProfissionais] = useState([]);
  const [carregandoProf, setCarregandoProf] = useState(true);

  // Estados para Aulas do YouTube
  const [aulas, setAulas] = useState([]);
  const [tituloAula, setTituloAula] = useState('');
  const [descricaoAula, setDescricaoAula] = useState('');
  const [linkYoutube, setLinkYoutube] = useState('');
  const [carregandoAulas, setCarregandoAulas] = useState(false);
  const [mensagemAula, setMensagemAula] = useState('');

  const [erro, setErro] = useState('');

  // 1. Buscar profissionais pendentes/cadastrados
  const buscarProfissionais = async () => {
    setCarregandoProf(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('tipo', 'profissional')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProfissionais(data || []);
    } catch (err) {
      setErro('Erro ao carregar profissionais: ' + err.message);
    } finally {
      setCarregandoProf(false);
    }
  };

  // 2. Buscar aulas gravadas cadastradas
  const buscarAulas = async () => {
    setCarregandoAulas(true);
    try {
      const { data, error } = await supabase
        .from('aulas_gravadas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAulas(data || []);
    } catch (err) {
      console.error('Erro ao buscar aulas:', err.message);
    } finally {
      setCarregandoAulas(false);
    }
  };

  useEffect(() => {
    buscarProfissionais();
    buscarAulas();
  }, []);

  // Alterar status do profissional (Aprovar / Rejeitar)
  const alterarStatus = async (id, novoStatus) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: novoStatus })
        .eq('id', id);

      if (error) throw error;

      setProfissionais(profissionais.map(p => p.id === id ? { ...p, status: novoStatus } : p));
    } catch (err) {
      alert('Erro ao atualizar status: ' + err.message);
    }
  };

  // Adicionar nova aula do YouTube
  const handleCadastrarAula = async (e) => {
    e.preventDefault();
    setMensagemAula('');
    setErro('');

    try {
      const { error } = await supabase
        .from('aulas_gravadas')
        .insert([{
          titulo: tituloAula,
          descricao: descricaoAula,
          youtube_url: linkYoutube
        }]);

      if (error) throw error;

      setMensagemAula('Aula cadastrada com sucesso!');
      setTituloAula('');
      setDescricaoAula('');
      setLinkYoutube('');
      buscarAulas(); // Atualiza a lista
    } catch (err) {
      setErro('Erro ao cadastrar aula: ' + err.message);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8f9fa', 
      padding: '30px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        
        {/* Cabeçalho do Painel */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', backgroundColor: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0px 2px 8px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <img src={logo} alt="Logo Libe" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <h2 style={{ margin: 0, fontSize: '20px', color: '#333' }}>Painel do Administrador</h2>
              <p style={{ margin: 0, fontSize: '13px', color: '#6c757d' }}>Gestão central da plataforma Libe</p>
            </div>
          </div>
          <button 
            onClick={aoSair}
            style={{ padding: '10px 16px', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}
          >
            Sair
          </button>
        </div>

        {/* Abas de Navegação */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button 
            onClick={() => setAbaAtiva('profissionais')}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: abaAtiva === 'profissionais' ? '#007bff' : '#fff', 
              color: abaAtiva === 'profissionais' ? '#fff' : '#495057', 
              border: '1px solid #ced4da', 
              borderRadius: '8px', 
              cursor: 'pointer', 
              fontWeight: 'bold',
              fontSize: '14px'
            }}
          >
            Aprovação de Profissionais
          </button>
          <button 
            onClick={() => setAbaAtiva('aulas')}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: abaAtiva === 'aulas' ? '#007bff' : '#fff', 
              color: abaAtiva === 'aulas' ? '#fff' : '#495057', 
              border: '1px solid #ced4da', 
              borderRadius: '8px', 
              cursor: 'pointer', 
              fontWeight: 'bold',
              fontSize: '14px'
            }}
          >
            Gestão de Aulas (YouTube)
          </button>
        </div>

        {erro && (
          <div style={{ color: '#dc3545', backgroundColor: '#f8d7da', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>
            {erro}
          </div>
        )}

        {/* ABA 1: PROFISSIONAIS */}
        {abaAtiva === 'profissionais' && (
          <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0px 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '18px', color: '#495057' }}>Profissionais Cadastrados</h3>

            {carregandoProf ? (
              <p style={{ textAlign: 'center', color: '#6c757d', padding: '20px' }}>A carregar dados...</p>
            ) : profissionais.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6c757d', padding: '20px' }}>Nenhum profissional cadastrado até o momento.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {profissionais.map((prof) => (
                  <div key={prof.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', border: '1px solid #e9ecef', borderRadius: '8px', backgroundColor: '#fcfcfc', flexWrap: 'wrap', gap: '10px' }}>
                    
                    <div>
                      <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#212529' }}>{prof.nome_completo}</h4>
                      <p style={{ margin: '0 0 3px 0', fontSize: '13px', color: '#6c757d' }}><strong>E-mail:</strong> {prof.email}</p>
                      <p style={{ margin: '0 0 3px 0', fontSize: '13px', color: '#6c757d' }}><strong>Especialidade:</strong> {prof.especialidade || 'Não informada'}</p>
                      
                      {prof.documento_url ? (
                        <p style={{ margin: '5px 0 0 0', fontSize: '13px' }}>
                          <a href={prof.documento_url} target="_blank" rel="noopener noreferrer" style={{ color: '#007bff', fontWeight: 'bold', textDecoration: 'none' }}>
                            📄 Ver Documento Comprobatório
                          </a>
                        </p>
                      ) : (
                        <p style={{ margin: '5px 0 0 0', fontSize: '13px', color: '#dc3545' }}>Nenhum documento anexado</p>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <span style={{ 
                        padding: '6px 12px', 
                        borderRadius: '20px', 
                        fontSize: '12px', 
                        fontWeight: 'bold',
                        backgroundColor: prof.status === 'aprovado' ? '#d4edda' : prof.status === 'rejeitado' ? '#f8d7da' : '#fff3cd',
                        color: prof.status === 'aprovado' ? '#155724' : prof.status === 'rejeitado' ? '#721c24' : '#856404'
                      }}>
                        {prof.status.toUpperCase()}
                      </span>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        {prof.status !== 'aprovado' && (
                          <button 
                            onClick={() => alterarStatus(prof.id, 'aprovado')}
                            style={{ padding: '8px 12px', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
                          >
                            Aprovar
                          </button>
                        )}
                        {prof.status !== 'rejeitado' && (
                          <button 
                            onClick={() => alterarStatus(prof.id, 'rejeitado')}
                            style={{ padding: '8px 12px', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
                          >
                            Rejeitar
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ABA 2: GESTÃO DE AULAS (YOUTUBE) */}
        {abaAtiva === 'aulas' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Formulário para adicionar aula */}
            <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0px 2px 8px rgba(0,0,0,0.05)' }}>
              <h3 style={{ marginTop: 0, marginBottom: '15px', fontSize: '18px', color: '#495057' }}>Adicionar Nova Aula (YouTube)</h3>
              
              {mensagemAula && (
                <div style={{ color: '#28a745', backgroundColor: '#d4edda', padding: '10px', borderRadius: '6px', marginBottom: '15px', fontSize: '14px', textAlign: 'center' }}>
                  {mensagemAula}
                </div>
              )}

              <form onSubmit={handleCadastrarAula} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#495057' }}>Título da Aula</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Módulo 1 - Introdução à Libras"
                    value={tituloAula}
                    onChange={(e) => setTituloAula(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ced4da', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#495057' }}>Descrição</label>
                  <textarea 
                    placeholder="Breve resumo sobre o conteúdo da aula..."
                    value={descricaoAula}
                    onChange={(e) => setDescricaoAula(e.target.value)}
                    rows="3"
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ced4da', boxSizing: 'border-box', resize: 'vertical' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#495057' }}>Link do YouTube (URL)</label>
                  <input 
                    type="url" 
                    placeholder="Ex: https://www.youtube.com/watch?v=..."
                    value={linkYoutube}
                    onChange={(e) => setLinkYoutube(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ced4da', boxSizing: 'border-box' }}
                  />
                </div>

                <button 
                  type="submit"
                  style={{ padding: '12px', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', marginTop: '5px' }}
                >
                  Salvar e Publicar Aula
                </button>
              </form>
            </div>

            {/* Listagem de Aulas Cadastradas */}
            <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0px 2px 8px rgba(0,0,0,0.05)' }}>
              <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '18px', color: '#495057' }}>Aulas Publicadas</h3>

              {carregandoAulas ? (
                <p style={{ textAlign: 'center', color: '#6c757d', padding: '20px' }}>A carregar aulas...</p>
              ) : aulas.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#6c757d', padding: '20px' }}>Nenhuma aula cadastrada ainda.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {aulas.map((aula) => (
                    <div key={aula.id} style={{ padding: '15px', border: '1px solid #e9ecef', borderRadius: '8px', backgroundColor: '#fcfcfc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#212529' }}>{aula.titulo}</h4>
                        <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#6c757d' }}>{aula.descricao || 'Sem descrição'}</p>
                        <a href={aula.youtube_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '13px', color: '#007bff', textDecoration: 'none', fontWeight: 'bold' }}>
                          ▶ Ver Vídeo no YouTube
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}