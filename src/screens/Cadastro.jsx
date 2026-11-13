import { useState } from "react";
import logo from "../assets/logolibe.png";
import { supabase } from "../services/supabase";

export default function Cadastro({ aoVoltarLogin }) {
  const [nome, setNome] = useState("");
  const [tipoUsuario, setTipoUsuario] = useState("utilizador"); // 'utilizador' ou 'profissional'
  const [especialidade, setEspecialidade] = useState("psicologo"); // 'psicologo', 'fonoaudiologo', 'professor_interprete'
  const [documento, setDocumento] = useState(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleCadastro = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");

    // Validação estrita: se for profissional, o documento é obrigatório
    if (tipoUsuario === "profissional" && !documento) {
      setErro("Por favor, anexe o documento comprobatório para continuar.");
      return;
    }

    setCarregando(true);

    try {
      // 1. Cria o utilizador no Supabase Auth
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password: senha,
      });

      if (authError) throw authError;

      if (!data.user) {
        throw new Error(
          "Erro ao criar o utilizador no sistema de autenticação.",
        );
      }

      let documentoPath = null;

      // 2. Tenta fazer o upload do documento
      if (tipoUsuario === "profissional" && documento) {
        const fileExt = documento.name.split(".").pop();
        const fileName = `${data.user.id}_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("documentos")
          .upload(fileName, documento, { upsert: true });

        if (!uploadError) {
          documentoPath = fileName;
        } else {
          console.warn("Aviso no Upload do Storage:", uploadError.message);
          documentoPath = documento.name;
        }
      }

      // 3. Força rigorosamente o status com base no tipo selecionado
      const statusFinal =
        tipoUsuario === "profissional" ? "pendente" : "aprovado";
      const especialidadeFinal =
        tipoUsuario === "profissional" ? especialidade : null;

      const dadosPerfil = {
        id: data.user.id,
        nome_completo: nome,
        tipo: tipoUsuario,
        email: email,
        especialidade: especialidadeFinal,
        documento_url: documentoPath,
        status: statusFinal,
      };

      const { error: profileError } = await supabase
        .from("profiles")
        .insert([dadosPerfil]);

      if (profileError) throw profileError;

      setSucesso(
        tipoUsuario === "profissional"
          ? "Cadastro realizado! O seu perfil passará por uma análise da documentação."
          : "Conta criada com sucesso! A redirecionar...",
      );

      setTimeout(() => {
        aoVoltarLogin();
      }, 3000);
    } catch (err) {
      setErro(err.message || "Erro ao criar conta.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={s.splitContainer}>
      {/* Lado Esquerdo — Explicação e Identidade Institucional */}
      <div style={s.leftPanel}>
        <div style={s.leftContent}>
          <div style={s.logoContainer}>
            <img 
              src={logo} 
              alt="Libe Logo" 
              style={s.institucionalLogo} 
            />
            <span style={s.institucionalBrand}>Libe</span>
          </div>

          <h1 style={s.institucionalTitle}>
            Faça parte da nossa comunidade inclusiva.
          </h1>
          
          <p style={s.institucionalText}>
            Crie a sua conta na <strong>Libe</strong> para aceder a intérpretes em tempo real, conteúdos educativos em Libras e agendar consultas com especialistas qualificados em saúde e bem-estar.
          </p>

          <div style={s.featureList}>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>⚡</span> Acesso rápido ao IntérpreteJá
            </div>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>📚</span> Conteúdos e cursos dedicados
            </div>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>📅</span> Gestão simples de consultas
            </div>
          </div>
        </div>

        <div style={s.footerNote}>
          © 2026 Libe — Todos os direitos reservados.
        </div>
      </div>

      {/* Lado Direito — Formulário de Cadastro */}
      <div style={s.rightPanel}>
        <div style={s.formCard}>
          <div style={s.mobileBrandArea}>
            <img src={logo} alt="Libe" style={s.mobileLogo} />
            <h2 style={s.mobileBrandName}>Libe</h2>
          </div>

          <h2 style={s.formTitle}>Criar Conta</h2>
          <p style={s.formSubtitle}>Preencha os dados abaixo para começar.</p>

          {erro && <div style={s.erroBox}>{erro}</div>}
          {sucesso && <div style={s.sucessoBox}>{sucesso}</div>}

          <form onSubmit={handleCadastro} style={s.form}>
            {/* Nome Completo */}
            <div style={s.inputGroup}>
              <label style={s.label}>Nome Completo</label>
              <input
                type="text"
                placeholder="Digite o seu nome completo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
                style={s.input}
              />
            </div>

            {/* Tipo de Utilizador */}
            <div style={s.inputGroup}>
              <label style={s.label}>Como vai utilizar a plataforma?</label>
              <select
                value={tipoUsuario}
                onChange={(e) => setTipoUsuario(e.target.value)}
                style={s.select}
              >
                <option value="utilizador">Aluno/Paciente</option>
                <option value="profissional">
                  Profissional (Intérprete / Especialista)
                </option>
              </select>
            </div>

            {/* CAMPOS CONDICIONAIS PARA PROFISSIONAIS */}
            {tipoUsuario === "profissional" && (
              <div style={s.profissionalBox}>
                <div style={s.inputGroup}>
                  <label style={s.label}>Especialidade</label>
                  <select
                    value={especialidade}
                    onChange={(e) => setEspecialidade(e.target.value)}
                    style={s.select}
                  >
                    <option value="psicologo">Psicólogo</option>
                    <option value="fonoaudiologo">Fonoaudiólogo</option>
                    <option value="professor_interprete">
                      Professor Intérprete
                    </option>
                  </select>
                </div>

                <div style={s.inputGroup}>
                  <label style={s.label}>
                    Documentação Comprobatória (CRP, CRFa, Registro ou Certificado)
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setDocumento(e.target.files[0])}
                    required
                    style={s.inputFile}
                  />
                </div>
              </div>
            )}

            {/* E-mail */}
            <div style={s.inputGroup}>
              <label style={s.label}>E-mail</label>
              <input
                type="email"
                placeholder="seu-email@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={s.input}
              />
            </div>

            {/* Senha */}
            <div style={s.inputGroup}>
              <label style={s.label}>Senha</label>
              <input
                type="password"
                placeholder="Mínimo de 6 caracteres"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                style={s.input}
              />
            </div>

            {/* Botão Concluir */}
            <button type="submit" disabled={carregando} style={s.btnPrimary}>
              {carregando ? "A registar conta..." : "Concluir Cadastro"}
            </button>
          </form>

          <p style={s.loginPrompt}>
            Já tem uma conta?{" "}
            <button onClick={aoVoltarLogin} style={s.loginBtn}>
              Entrar
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

const s = {
  splitContainer: { display: "flex", height: "100vh", width: "100vw", backgroundColor: "#f8fafc", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', overflow: "hidden", boxSizing: "border-box", position: "fixed", top: 0, left: 0 },
  
  // Painel Esquerdo (Institucional)
  leftPanel: { flex: 1, backgroundColor: "#1e3a8a", color: "#ffffff", padding: "50px 60px", display: "flex", flexDirection: "column", justifyContent: "space-between", boxSizing: "border-box", height: "100vh", overflow: "hidden" },
  leftContent: { maxWidth: "520px", margin: "auto 0" },
  logoContainer: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" },
  institucionalLogo: { width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover", backgroundColor: "#ffffff" },
  institucionalBrand: { fontSize: "24px", fontWeight: "800", letterSpacing: "0.5px", color: "#ffffff" },
  institucionalTitle: { fontSize: "30px", fontWeight: "800", lineHeight: "1.25", margin: "0 0 14px 0", letterSpacing: "-0.5px" },
  institucionalText: { fontSize: "14px", color: "#cbd5e1", lineHeight: "1.6", margin: "0 0 28px 0" },
  featureList: { display: "flex", flexDirection: "column", gap: "10px" },
  featureItem: { display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", fontWeight: "500", color: "#e2e8f0" },
  featureIcon: { fontSize: "15px" },
  footerNote: { fontSize: "12px", color: "#93c5fd", opacity: 0.8 },

  // Painel Direito (Formulário)
  rightPanel: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 40px", boxSizing: "border-box", backgroundColor: "#f8fafc", height: "100vh", overflowY: "auto" },
  formCard: { width: "100%", maxWidth: "440px", backgroundColor: "#ffffff", padding: "30px 36px", borderRadius: "16px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0", boxSizing: "border-box", margin: "auto 0" },
  
  mobileBrandArea: { display: "none", alignItems: "center", gap: "10px", marginBottom: "20px" },
  mobileLogo: { width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", backgroundColor: "#fff" },
  mobileBrandName: { fontSize: "18px", fontWeight: "700", color: "#0f172a", margin: 0 },

  formTitle: { fontSize: "20px", fontWeight: "700", color: "#0f172a", margin: "0 0 4px 0" },
  formSubtitle: { fontSize: "13px", color: "#64748b", margin: "0 0 18px 0" },
  
  erroBox: { color: "#dc3545", backgroundColor: "#f8d7da", padding: "10px", borderRadius: "8px", marginBottom: "14px", fontSize: "13px", width: "100%", textAlign: "center", boxSizing: "border-box" },
  sucessoBox: { color: "#28a745", backgroundColor: "#d4edda", padding: "10px", borderRadius: "8px", marginBottom: "14px", fontSize: "13px", width: "100%", textAlign: "center", boxSizing: "border-box" },
  
  form: { display: "flex", flexDirection: "column", gap: "12px", width: "100%" },
  inputGroup: { display: "flex", flexDirection: "column", width: "100%" },
  label: { display: "block", marginBottom: "4px", color: "#334155", fontSize: "12px", fontWeight: "600", textAlign: "left" },
  
  input: { width: "100%", padding: "11px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", backgroundColor: "#ffffff", fontSize: "14px", boxSizing: "border-box", outline: "none" },
  select: { width: "100%", padding: "11px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", backgroundColor: "#ffffff", fontSize: "14px", boxSizing: "border-box", outline: "none", cursor: "pointer" },
  inputFile: { width: "100%", fontSize: "12px", padding: "8px", border: "1px solid #cbd5e1", borderRadius: "8px", boxSizing: "border-box", backgroundColor: "#fff", color: "#495057" },
  
  profissionalBox: { display: "flex", flexDirection: "column", gap: "10px", backgroundColor: "#f8fafc", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" },

  btnPrimary: { width: "100%", padding: "12px", backgroundColor: "#28a745", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "14px", marginTop: "4px", boxShadow: "0px 4px 10px rgba(40, 167, 69, 0.2)" },
  
  loginPrompt: { textAlign: "center", marginTop: "16px", fontSize: "13px", color: "#6c757d", marginBottom: 0 },
  loginBtn: { background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontWeight: "bold", fontSize: "13px", padding: 0 }
};