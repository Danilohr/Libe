import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { loadStripe } from "@stripe/stripe-js";
import AdminPainel from "./AdminPainel";
import AgendaProfissional from "./AgendaProfissional";
import Cadastro from "./Cadastro";
import EsqueciSenha from "./EsqueciSenha";
import Feed from "./Feed";
import HomeAtualizada from "./Home atualizada";
import Login from "./Login";
import NovaSenha from "./NovaSenha";
import LibrasWidget from "../components/LibrasWidget";

// Inicializa a instância do Stripe fora do componente para melhor performance
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || import.meta.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY);

export default function App() {
  const [telaAtual, setTelaAtual] = useState(() => {
    return localStorage.getItem("libe_tela_atual") || "login";
  });

  useEffect(() => {
    if (telaAtual) {
      localStorage.setItem("libe_tela_atual", telaAtual);
    }
  }, [telaAtual]);

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(
      window.location.hash.replace("#", "?"),
    );

    if (
      queryParams.has("code") ||
      hashParams.has("code") ||
      window.location.href.includes("type=recovery")
    ) {
      setTelaAtual("nova-senha");
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setTelaAtual("nova-senha");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const lidarComSucessoLogin = async () => {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) {
        setTelaAtual("home");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (error) throw error;

      if (!profile) {
        setTelaAtual("home");
        return;
      }

      const tipo = profile.tipo ? profile.tipo.toLowerCase().trim() : "";

      if (tipo === "administrador" || tipo === "admin") {
        setTelaAtual("admin");
      } else if (tipo === "profissional") {
        setTelaAtual("agenda");
      } else {
        setTelaAtual("home");
      }
    } catch (err) {
      console.error("Erro ao determinar o tipo de perfil:", err.message);
      setTelaAtual("home");
    }
  };

  const lidarComLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("libe_tela_atual");
    setTelaAtual("login");
  };

  return (
    <div>
      {telaAtual === "login" && (
        <div
          style={{
            minHeight: "100vh",
            backgroundColor: "#f8f9fa",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            padding: "20px",
            boxSizing: "border-box",
            width: "100vw",
          }}
        >
          <Login
            aoIrParaCadastro={() => setTelaAtual("cadastro")}
            aoIrParaEsqueciSenha={() => setTelaAtual("esqueci-senha")}
            aoLogarSucesso={lidarComSucessoLogin}
            aoIrParaAdmin={() => setTelaAtual("admin")}
            aoIrParaFeedAluno={() => setTelaAtual("feedAluno")}
          />
        </div>
      )}

      {telaAtual === "cadastro" && (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#f8f9fa",
            padding: "20px",
          }}
        >
          <Cadastro aoVoltarLogin={() => setTelaAtual("login")} />
        </div>
      )}

      {telaAtual === "esqueci-senha" && (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#f8f9fa",
            padding: "20px",
          }}
        >
          <EsqueciSenha aoVoltarLogin={() => setTelaAtual("login")} />
        </div>
      )}

      {telaAtual === "nova-senha" && (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#f8f9fa",
            padding: "20px",
          }}
        >
          <NovaSenha aoConcluir={() => setTelaAtual("login")} />
        </div>
      )}

      {telaAtual === "admin" && <AdminPainel aoSair={lidarComLogout} />}

      {telaAtual === "agenda" && <AgendaProfissional aoSair={lidarComLogout} />}

      {telaAtual === "home" && <HomeAtualizada aoSair={lidarComLogout} />}

      {telaAtual === "feedAluno" && (
        <div>
          <div
            style={{
              backgroundColor: "#ffffff",
              padding: "12px 24px",
              borderBottom: "1px solid #e2e8f0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{ fontSize: "14px", fontWeight: "600", color: "#1e3a8a" }}
            >
              Libe - Visão de Teste (Utilizador / Aluno)
            </span>
            <button
              onClick={() => setTelaAtual("login")}
              style={{
                style: "padding: 6px 12px",
                backgroundColor: "#ef4444",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "600",
              }}
            >
              Voltar ao Login
            </button>
          </div>
          <Feed />
        </div>
      )}

      {/* Widget global de Libras visível em todas as telas */}
      <LibrasWidget />
    </div>
  );
}