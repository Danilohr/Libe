import { useState } from "react";
import logo from "../assets/logo-libe.jpeg";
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
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        maxWidth: "360px",
        margin: "0 auto",
      }}
    >
      <img
        src={logo}
        alt="Logo Libe"
        style={{
          width: "100px",
          height: "100px",
          borderRadius: "50%",
          objectFit: "cover",
          border: "2px solid #e0e0e0",
          marginBottom: "10px",
          boxShadow: "0px 2px 8px rgba(0,0,0,0.08)",
        }}
      />

      <p
        style={{
          color: "#6c757d",
          fontSize: "15px",
          marginBottom: "30px",
          fontWeight: "500",
        }}
      >
        Recuperar Senha
      </p>

      {erro && (
        <div
          style={{
            color: "#dc3545",
            backgroundColor: "#f8d7da",
            padding: "10px",
            borderRadius: "8px",
            marginBottom: "15px",
            fontSize: "14px",
            width: "100%",
            textAlign: "center",
          }}
        >
          {erro}
        </div>
      )}

      {mensagem && (
        <div
          style={{
            color: "#28a745",
            backgroundColor: "#d4edda",
            padding: "10px",
            borderRadius: "8px",
            marginBottom: "15px",
            fontSize: "14px",
            width: "100%",
            textAlign: "center",
          }}
        >
          {mensagem}
        </div>
      )}

      <form
        onSubmit={handleRecuperar}
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "15px",
        }}
      >
        <div>
          <input
            type="email"
            placeholder="Digite o seu e-mail cadastrado"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "8px",
              border: "1px solid #dce2ec",
              backgroundColor: "#f4f6fa",
              fontSize: "15px",
              boxSizing: "border-box",
              outline: "none",
            }}
          />
        </div>

        <button
          type="submit"
          disabled={carregando}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: "#007bff",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "16px",
            marginTop: "5px",
            boxShadow: "0px 4px 10px rgba(0, 123, 255, 0.2)",
          }}
        >
          {carregando ? "A enviar..." : "Enviar link de recuperação"}
        </button>
      </form>

      <p
        style={{
          textAlign: "center",
          marginTop: "25px",
          fontSize: "14px",
          color: "#6c757d",
        }}
      >
        Lembrou-se da senha?{" "}
        <span
          onClick={aoVoltarLogin}
          style={{ color: "#007bff", cursor: "pointer", fontWeight: "bold" }}
        >
          Voltar ao Login
        </span>
      </p>
    </div>
  );
}
