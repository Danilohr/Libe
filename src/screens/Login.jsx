import { useState } from "react";
import logo from "../assets/logolibe.png";
import { supabase } from "../services/supabase";

export default function Login({
  aoIrParaCadastro,
  aoIrParaEsqueciSenha,
  aoLogarSucesso,
  aoIrParaAdmin,
  aoIrParaFeedAluno,
}) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const [perfilRejeitado, setPerfilRejeitado] = useState(null);
  const [novoNome, setNovoNome] = useState("");
  const [novaEspec, setNovaEspec] = useState("");
  const [novoDocumento, setNovoDocumento] = useState(null);
  const [sucessoReenvio, setSucessoReenvio] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email,
          password: senha,
        });

      if (authError) throw authError;

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profileData) {
        aoLogarSucesso();
        return;
      }

      if (profileData.tipo === "profissional") {
        if (profileData.status === "pendente") {
          if (profileData.motivo_rejeicao === "AGUARDANDO_ANALISE_REENVIO") {
            await supabase.auth.signOut();
            throw new Error(
              "O seu cadastro já foi atualizado e encontra-se em nova análise pela moderação.",
            );
          }
          await supabase.auth.signOut();
          throw new Error(
            "A sua conta de profissional está em análise pela moderação. Aguarde aprovação.",
          );
        }

        if (profileData.status === "rejeitado") {
          if (profileData.motivo_rejeicao === "AGUARDANDO_ANALISE_REENVIO") {
            await supabase.auth.signOut();
            throw new Error(
              "As suas alterações já foram enviadas e estão a aguardar revisão do administrador.",
            );
          }

          setPerfilRejeitado(profileData);
          setNovoNome(profileData.nome_completo || "");
          setNovaEspec(profileData.especialidade || "");
          setCarregando(false);
          return;
        }
      }

      const tipoPerfil = profileData.tipo
        ? profileData.tipo.toLowerCase().trim()
        : "";
      if (tipoPerfil === "administrador" || tipoPerfil === "admin") {
        if (typeof aoIrParaAdmin === "function") {
          aoIrParaAdmin();
          return;
        }
      }

      aoLogarSucesso();
    } catch (err) {
      setErro(err.message || "Erro ao fazer login. Verifique os seus dados.");
    } finally {
      setCarregando(false);
    }
  };

  const handleReenviarDocumento = async (e) => {
    e.preventDefault();
    setCarregando(true);
    setErro("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();
      if (authError || !authData.user) {
        throw new Error("Sessão expirada. Faça login novamente.");
      }
      const userId = authData.user.id;

      let fileName = perfilRejeitado.documento_url;

      if (novoDocumento) {
        const fileExt = novoDocumento.name.split(".").pop();
        fileName = `${userId}_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("documentos")
          .upload(fileName, novoDocumento, { upsert: true });

        if (uploadError) throw uploadError;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          nome_completo: novoNome,
          especialidade: novaEspec,
          documento_url: fileName,
          motivo_rejeicao: "AGUARDANDO_ANALISE_REENVIO",
        })
        .eq("id", userId);

      if (updateError) throw updateError;

      setSucessoReenvio(
        "Cadastro atualizado com sucesso! O seu perfil foi enviado para nova análise.",
      );
      setTimeout(() => {
        setPerfilRejeitado(null);
        setSucessoReenvio("");
        setEmail("");
        setSenha("");
        supabase.auth.signOut();
      }, 4000);
    } catch (err) {
      setErro("Erro ao atualizar: " + err.message);
    } finally {
      setCarregando(false);
    }
  };

  if (perfilRejeitado) {
    return (
      <div style={s.singleContainer}>
        <div style={s.formCard}>
          <div style={{ textAlign: "center", marginBottom: "16px" }}>
            <img
              src={logo}
              alt="Logo Libe"
              style={s.logoImg}
            />
          </div>
          <h2 style={s.rejeitadoTitle}>Ajuste Necessário no Cadastro</h2>
          <p style={s.rejeitadoSub}>
            A administração solicitou correções no seu cadastro para prosseguir com a aprovação.
          </p>

          {perfilRejeitado.motivo_rejeicao &&
            perfilRejeitado.motivo_rejeicao !== "AGUARDANDO_ANALISE_REENVIO" && (
              <div style={s.motivoBox}>
                <strong style={s.motivoStrong}>
                  Motivo enviado pelo administrador:
                </strong>
                <p style={s.motivoText}>
                  {perfilRejeitado.motivo_rejeicao}
                </p>
              </div>
            )}

          {sucessoReenvio && <div style={s.sucessoBox}>{sucessoReenvio}</div>}
          {erro && <div style={s.erroBox}>{erro}</div>}

          <form onSubmit={handleReenviarDocumento} style={s.form}>
            <div style={s.inputGroup}>
              <label style={s.label}>Nome Completo</label>
              <input
                type="text"
                value={novoNome}
                onChange={(e) => setNovoNome(e.target.value)}
                style={s.input}
              />
            </div>

            <div style={s.inputGroup}>
              <label style={s.label}>Especialidade</label>
              <input
                type="text"
                value={novaEspec}
                onChange={(e) => setNovaEspec(e.target.value)}
                style={s.input}
              />
            </div>

            <div style={s.inputGroup}>
              <label style={s.label}>Anexar Novo Documento (Opcional)</label>
              <input
                type="file"
                onChange={(e) => setNovoDocumento(e.target.files[0])}
                style={s.inputFile}
              />
            </div>

            <button type="submit" disabled={carregando} style={s.btnPrimary}>
              {carregando ? "A guardar..." : "Guardar Alterações e Reenviar"}
            </button>

            <button
              type="button"
              onClick={() => {
                setPerfilRejeitado(null);
                supabase.auth.signOut();
              }}
              style={s.btnText}
            >
              Voltar ao Login
            </button>
          </form>
        </div>
      </div>
    );
  }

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
            Inclusão, Acessibilidade e Bem-Estar num só lugar.
          </h1>
          
          <p style={s.institucionalText}>
            A <strong>Libe</strong> é uma plataforma digital desenvolvida para aproximar a comunidade surda de intérpretes de Libras em tempo real (IntérpreteJá), cursos de capacitação acessíveis e agendamentos com profissionais especializados em saúde e desenvolvimento humano.
          </p>

          <div style={s.featureList}>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>⚡</span> IntérpreteJá sob demanda
            </div>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>📚</span> Módulos educativos em Libras
            </div>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>📅</span> Consultas com especialistas
            </div>
          </div>
        </div>

        <div style={s.footerNote}>
          © 2026 Libe — Todos os direitos reservados.
        </div>
      </div>

      {/* Lado Direito — Formulário de Login */}
      <div style={s.rightPanel}>
        <div style={s.formCard}>
          <div style={s.mobileBrandArea}>
            <img src={logo} alt="Libe" style={s.mobileLogo} />
            <h2 style={s.mobileBrandName}>Libe</h2>
          </div>

          <h2 style={s.formTitle}>Bem-vindo de volta!</h2>
          <p style={s.formSubtitle}>Libras e Bem-Estar</p>

          {erro && <div style={s.erroBox}>{erro}</div>}

          <form onSubmit={handleLogin} style={s.form}>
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

            <div style={s.inputGroup}>
              <div style={s.labelRow}>
                <label style={s.label}>Palavra-passe</label>
                <button
                  type="button"
                  onClick={aoIrParaEsqueciSenha}
                  style={s.forgotBtn}
                >
                  Esqueceu a senha?
                </button>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                style={s.input}
              />
            </div>

            <button type="submit" disabled={carregando} style={s.btnPrimary}>
              {carregando ? "A entrar..." : "Entrar"}
            </button>
          </form>

          <p style={s.signupPrompt}>
            Não tem uma conta?{" "}
            <button onClick={aoIrParaCadastro} style={s.signupBtn}>
              Criar conta
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

const s = {
  splitContainer: { display: "flex", height: "100vh", width: "100vw", backgroundColor: "#f8fafc", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', overflow: "hidden", boxSizing: "border-box", position: "fixed", top: 0, left: 0 },
  singleContainer: { display: "flex", height: "100vh", width: "100vw", backgroundColor: "#f8fafc", alignItems: "center", justifyContent: "center", padding: "20px", boxSizing: "border-box", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', overflow: "hidden", position: "fixed", top: 0, left: 0 },
  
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
  rightPanel: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px", boxSizing: "border-box", backgroundColor: "#f8fafc", height: "100vh", overflow: "hidden" },
  formCard: { width: "100%", maxWidth: "420px", backgroundColor: "#ffffff", padding: "36px 40px", borderRadius: "16px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0", boxSizing: "border-box" },
  
  mobileBrandArea: { display: "none", alignItems: "center", gap: "10px", marginBottom: "24px" },
  mobileLogo: { width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", backgroundColor: "#fff" },
  mobileBrandName: { fontSize: "18px", fontWeight: "700", color: "#0f172a", margin: 0 },

  logoImg: { width: "64px", height: "64px", borderRadius: "50%", objectFit: "cover", backgroundColor: "#ffffff", boxShadow: "0px 2px 8px rgba(0,0,0,0.08)" },
  
  formTitle: { fontSize: "22px", fontWeight: "700", color: "#0f172a", margin: "0 0 4px 0" },
  formSubtitle: { fontSize: "13px", color: "#64748b", margin: "0 0 24px 0" },
  
  rejeitadoTitle: { margin: "0 0 8px 0", fontSize: "18px", fontWeight: "600", color: "#d97706", textAlign: "center" },
  rejeitadoSub: { color: "#6c757d", fontSize: "13px", textAlign: "center", marginBottom: "20px" },
  
  motivoBox: { backgroundColor: "#fffbeb", border: "1px solid #fde68a", padding: "14px", borderRadius: "8px", marginBottom: "20px", width: "100%", boxSizing: "border-box" },
  motivoStrong: { fontSize: "12px", color: "#b45309", display: "block", marginBottom: "4px" },
  motivoText: { margin: 0, fontSize: "13px", color: "#92400e" },
  
  sucessoBox: { color: "#15803d", backgroundColor: "#dcfce7", padding: "12px", borderRadius: "8px", marginBottom: "15px", fontSize: "13px", width: "100%", textAlign: "center", boxSizing: "border-box" },
  erroBox: { color: "#842029", backgroundColor: "#f8d7da", padding: "10px 14px", borderRadius: "8px", marginBottom: "20px", fontSize: "13px", textAlign: "center", border: "1px solid #f5c2c7", width: "100%", boxSizing: "border-box" },
  
  form: { display: "flex", flexDirection: "column", gap: "14px", width: "100%" },
  inputGroup: { display: "flex", flexDirection: "column", width: "100%" },
  labelRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" },
  label: { fontSize: "12px", fontWeight: "600", color: "#334155", marginBottom: "6px", textAlign: "left" },
  
  forgotBtn: { background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontSize: "12px", fontWeight: "600", padding: 0 },
  input: { width: "100%", padding: "11px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none", boxSizing: "border-box", backgroundColor: "#fff" },
  inputFile: { width: "100%", fontSize: "13px", padding: "10px", border: "1px solid #cbd5e1", borderRadius: "8px", boxSizing: "border-box", backgroundColor: "#fff" },
  
  btnPrimary: { width: "100%", padding: "12px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "700", fontSize: "14px", cursor: "pointer", marginTop: "2px" },
  btnText: { width: "100%", padding: "10px", backgroundColor: "transparent", color: "#64748b", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
  
  signupPrompt: { fontSize: "13px", color: "#64748b", textAlign: "center", marginTop: "20px", marginBottom: 0 },
  signupBtn: { background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontWeight: "600", fontSize: "13px", padding: 0 }
};