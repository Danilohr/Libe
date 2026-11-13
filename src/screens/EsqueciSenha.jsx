import { useState } from "react";
import logo from "../assets/logolibe.png";
import { supabase } from "../services/supabase";

export default function EsqueciSenha({ aoVoltarLogin }) {
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleRecuperar = async (e) => {
    e.preventDefault();
    setErro("");
    setMensagem("");
    setCarregando(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });

      if (error) throw error;

      setMensagem(
        "Link de recuperação enviado! Verifique a sua caixa de entrada.",
      );
    } catch (err) {
      setErro(err.message || "Erro ao enviar o e-mail de recuperação.");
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
            Recuperação de acesso simplificada e segura.
          </h1>
          
          <p style={s.institucionalText}>
            Esqueceu-se da sua palavra-passe? Não se preocupe. Digite o e-mail associado à sua conta na <strong>Libe</strong> e enviaremos um link direto para redefinir as suas credenciais.
          </p>

          <div style={s.featureList}>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>🔒</span> Processo 100% seguro
            </div>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>✉️</span> Envio imediato para o seu e-mail
            </div>
            <div style={s.featureItem}>
              <span style={s.featureIcon}>⚡</span> Retorno rápido à plataforma
            </div>
          </div>
        </div>

        <div style={s.footerNote}>
          © 2026 Libe — Todos os direitos reservados.
        </div>
      </div>

      {/* Lado Direito — Formulário de Recuperação */}
      <div style={s.rightPanel}>
        <div style={s.formCard}>
          <div style={s.mobileBrandArea}>
            <img src={logo} alt="Libe" style={s.mobileLogo} />
            <h2 style={s.mobileBrandName}>Libe</h2>
          </div>

          <h2 style={s.formTitle}>Recuperar Senha</h2>
          <p style={s.formSubtitle}>Libras e Bem-Estar</p>

          {erro && <div style={s.erroBox}>{erro}</div>}
          {mensagem && <div style={s.sucessoBox}>{mensagem}</div>}

          <form onSubmit={handleRecuperar} style={s.form}>
            <div style={s.inputGroup}>
              <label style={s.label}>E-mail Cadastrado</label>
              <input
                type="email"
                placeholder="seu-email@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={s.input}
              />
            </div>

            <button type="submit" disabled={carregando} style={s.btnPrimary}>
              {carregando ? "A enviar..." : "Enviar link de recuperação"}
            </button>
          </form>

          <p style={s.loginPrompt}>
            Lembrou-se da senha?{" "}
            <button onClick={aoVoltarLogin} style={s.loginBtn}>
              Voltar ao Login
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
  rightPanel: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px", boxSizing: "border-box", backgroundColor: "#f8fafc", height: "100vh", overflow: "hidden" },
  formCard: { width: "100%", maxWidth: "420px", backgroundColor: "#ffffff", padding: "36px 40px", borderRadius: "16px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0", boxSizing: "border-box" },
  
  mobileBrandArea: { display: "none", alignItems: "center", gap: "10px", marginBottom: "24px" },
  mobileLogo: { width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", backgroundColor: "#fff" },
  mobileBrandName: { fontSize: "18px", fontWeight: "700", color: "#0f172a", margin: 0 },

  formTitle: { fontSize: "22px", fontWeight: "700", color: "#0f172a", margin: "0 0 4px 0" },
  formSubtitle: { fontSize: "13px", color: "#64748b", margin: "0 0 24px 0" },
  
  erroBox: { color: "#842029", backgroundColor: "#f8d7da", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px", textAlign: "center", border: "1px solid #f5c2c7", width: "100%", boxSizing: "border-box" },
  sucessoBox: { color: "#15803d", backgroundColor: "#dcfce7", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px", textAlign: "center", border: "1px solid #bbf7d0", width: "100%", boxSizing: "border-box" },
  
  form: { display: "flex", flexDirection: "column", gap: "16px", width: "100%" },
  inputGroup: { display: "flex", flexDirection: "column", width: "100%" },
  label: { fontSize: "12px", fontWeight: "600", color: "#334155", marginBottom: "6px", textAlign: "left" },
  
  input: { width: "100%", padding: "12px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none", boxSizing: "border-box", backgroundColor: "#fff" },
  
  btnPrimary: { width: "100%", padding: "12px", backgroundColor: "#007bff", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "700", fontSize: "14px", cursor: "pointer", marginTop: "4px", boxShadow: "0px 4px 10px rgba(0, 123, 255, 0.2)" },
  
  loginPrompt: { textAlign: "center", marginTop: "24px", fontSize: "13px", color: "#6c757d", marginBottom: 0 },
  loginBtn: { background: "none", border: "none", color: "#007bff", cursor: "pointer", fontWeight: "bold", fontSize: "13px", padding: 0 }
};