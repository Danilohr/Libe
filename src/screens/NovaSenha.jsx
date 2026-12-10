import { useEffect, useState } from "react";
import logoLibe from "../assets/LIBELOGO.png";
import { supabase } from "../services/supabase";

export default function NovaSenha({ aoConcluir }) {
  const [novaSenha, setNovaSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    const processarHashToken = async () => {
      const hash = window.location.hash;

      // Verifica se o URL contém o access_token gerado pelo Supabase
      if (hash && hash.includes("access_token")) {
        const hashParams = new URLSearchParams(hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            setErro("Erro ao validar a sessão. Solicite um novo link.");
          } else {
            setPronto(true);
            // Limpa o hash do URL por razões de segurança
            window.history.replaceState(
              {},
              document.title,
              window.location.pathname,
            );
            return;
          }
        }
      }

      // Caso contrário, verifica se já existe uma sessão ativa
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        setPronto(true);
      } else {
        setErro(
          "Sessão de recuperação expirada ou inválida. Solicite um novo link.",
        );
      }
    };

    processarHashToken();
  }, []);

  const handleAtualizarSenha = async (e) => {
    e.preventDefault();
    setErro("");
    setMensagem("");
    setCarregando(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: novaSenha,
      });

      if (error) throw error;

      setMensagem(
        "Senha atualizada com sucesso! A redirecionar para o login...",
      );
      setTimeout(() => {
        aoConcluir();
      }, 2500);
    } catch (err) {
      setErro(err.message || "Erro ao atualizar a senha.");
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
      {/* Logo sobre um fundo azul, para a logo branca aparecer no fundo claro */}
      <div
        style={{
          backgroundColor: "#1e3a8a",
          padding: "16px 24px",
          borderRadius: "12px",
          marginBottom: "10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img
          src={logoLibe}
          alt="Libe"
          style={{ height: "48px", width: "auto", objectFit: "contain" }}
        />
      </div>

      <p
        style={{
          color: "#6c757d",
          fontSize: "15px",
          marginBottom: "30px",
          fontWeight: "500",
        }}
      >
        Definir Nova Senha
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
        onSubmit={handleAtualizarSenha}
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "15px",
        }}
      >
        <div>
          <input
            type="password"
            placeholder="Digite a nova senha (mín. 6 caracteres)"
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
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
          disabled={carregando || !pronto}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: pronto ? "#28a745" : "#cccccc",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: pronto ? "pointer" : "not-allowed",
            fontWeight: "bold",
            fontSize: "16px",
            marginTop: "5px",
            boxShadow: pronto ? "0px 4px 10px rgba(40, 167, 69, 0.2)" : "none",
          }}
        >
          {carregando
            ? "A atualizar..."
            : pronto
              ? "Salvar Nova Senha"
              : "A validar link..."}
        </button>
      </form>
    </div>
  );
}