import { useState } from "react";
import logo from "../assets/logo-libe.jpeg";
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
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          margin: "0 auto",
          padding: "20px",
          boxSizing: "border-box",
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "16px" }}>
          <img
            src={logo}
            alt="Logo Libe"
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              objectFit: "cover",
              boxShadow: "0px 2px 8px rgba(0,0,0,0.08)",
            }}
          />
        </div>
        <h2
          style={{
            margin: "0 0 10px 0",
            fontSize: "18px",
            fontWeight: "600",
            color: "#d97706",
            textAlign: "center",
          }}
        >
          Ajuste Necessário no Cadastro
        </h2>
        <p
          style={{
            color: "#6c757d",
            fontSize: "13px",
            textAlign: "center",
            marginBottom: "20px",
          }}
        >
          A administração solicitou correções no seu cadastro para prosseguir
          com a aprovação.
        </p>

        {perfilRejeitado.motivo_rejeicao &&
          perfilRejeitado.motivo_rejeicao !== "AGUARDANDO_ANALISE_REENVIO" && (
            <div
              style={{
                backgroundColor: "#fffbeb",
                border: "1px solid #fde68a",
                padding: "14px",
                borderRadius: "8px",
                marginBottom: "20px",
                width: "100%",
                boxSizing: "border-box",
              }}
            >
              <strong
                style={{
                  fontSize: "12px",
                  color: "#b45309",
                  display: "block",
                  marginBottom: "4px",
                }}
              >
                Motivo enviado pelo administrador:
              </strong>
              <p style={{ margin: 0, fontSize: "13px", color: "#92400e" }}>
                {perfilRejeitado.motivo_rejeicao}
              </p>
            </div>
          )}

        {sucessoReenvio && (
          <div
            style={{
              color: "#15803d",
              backgroundColor: "#dcfce7",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
              fontSize: "13px",
              width: "100%",
              textAlign: "center",
            }}
          >
            {sucessoReenvio}
          </div>
        )}

        {erro && (
          <div
            style={{
              width: "100%",
              color: "#842029",
              backgroundColor: "#f8d7da",
              padding: "10px 14px",
              borderRadius: "8px",
              marginBottom: "15px",
              fontSize: "13px",
              textAlign: "center",
              border: "1px solid #f5c2c7",
              boxSizing: "border-box",
            }}
          >
            {erro}
          </div>
        )}

        <form
          onSubmit={handleReenviarDocumento}
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                color: "#495057",
                fontSize: "13px",
                fontWeight: "600",
                textAlign: "left",
              }}
            >
              Nome Completo
            </label>
            <input
              type="text"
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: "8px",
                border: "1px solid #dee2e6",
                boxSizing: "border-box",
                fontSize: "14px",
                outline: "none",
                backgroundColor: "#fdfdfe",
                color: "#495057",
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                color: "#495057",
                fontSize: "13px",
                fontWeight: "600",
                textAlign: "left",
              }}
            >
              Especialidade
            </label>
            <input
              type="text"
              value={novaEspec}
              onChange={(e) => setNovaEspec(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: "8px",
                border: "1px solid #dee2e6",
                boxSizing: "border-box",
                fontSize: "14px",
                outline: "none",
                backgroundColor: "#fdfdfe",
                color: "#495057",
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                color: "#495057",
                fontSize: "13px",
                fontWeight: "600",
                textAlign: "left",
              }}
            >
              Anexar Novo Documento (Opcional)
            </label>
            <input
              type="file"
              onChange={(e) => setNovoDocumento(e.target.files[0])}
              style={{
                width: "100%",
                fontSize: "13px",
                padding: "10px",
                border: "1px solid #dee2e6",
                borderRadius: "8px",
                boxSizing: "border-box",
                backgroundColor: "#fdfdfe",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={carregando}
            style={{
              width: "100%",
              padding: "14px",
              backgroundColor: "#0d6efd",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "15px",
              marginTop: "6px",
            }}
          >
            {carregando ? "A guardar..." : "Guardar Alterações e Reenviar"}
          </button>

          <button
            type="button"
            onClick={() => {
              setPerfilRejeitado(null);
              supabase.auth.signOut();
            }}
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "transparent",
              color: "#6c757d",
              border: "none",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            Voltar ao Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "420px",
        margin: "0 auto",
        padding: "20px",
        boxSizing: "border-box",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "16px" }}>
        <img
          src={logo}
          alt="Logo Libe"
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            objectFit: "cover",
            boxShadow: "0px 2px 8px rgba(0,0,0,0.08)",
          }}
        />
      </div>

      <h2
        style={{
          margin: "0 0 30px 0",
          fontSize: "18px",
          fontWeight: "500",
          color: "#6c757d",
          textAlign: "center",
        }}
      >
        Libras e Bem-Estar
      </h2>

      {erro && (
        <div
          style={{
            width: "100%",
            color: "#842029",
            backgroundColor: "#f8d7da",
            padding: "10px 14px",
            borderRadius: "8px",
            marginBottom: "20px",
            fontSize: "13px",
            textAlign: "center",
            border: "1px solid #f5c2c7",
            boxSizing: "border-box",
          }}
        >
          {erro}
        </div>
      )}

      <form
        onSubmit={handleLogin}
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <div>
          <input
            type="email"
            placeholder="seu-email@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "8px",
              border: "1px solid #dee2e6",
              boxSizing: "border-box",
              fontSize: "14px",
              outline: "none",
              backgroundColor: "#fdfdfe",
              color: "#495057",
            }}
          />
        </div>

        <div>
          <input
            type="password"
            placeholder="••••••••"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "8px",
              border: "1px solid #dee2e6",
              boxSizing: "border-box",
              fontSize: "14px",
              outline: "none",
              backgroundColor: "#fdfdfe",
              color: "#495057",
            }}
          />
          <div style={{ textAlign: "right", marginTop: "8px" }}>
            <button
              type="button"
              onClick={aoIrParaEsqueciSenha}
              style={{
                background: "none",
                border: "none",
                color: "#0d6efd",
                cursor: "pointer",
                fontSize: "13px",
                padding: 0,
              }}
            >
              Esqueceu a senha?
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={carregando}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: "#0d6efd",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "15px",
            marginTop: "10px",
          }}
        >
          {carregando ? "A entrar..." : "Entrar"}
        </button>
      </form>

      <div
        style={{
          textAlign: "center",
          marginTop: "24px",
          fontSize: "13px",
          color: "#6c757d",
        }}
      >
        Não tem uma conta?{" "}
        <button
          onClick={aoIrParaCadastro}
          style={{
            background: "none",
            border: "none",
            color: "#0d6efd",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "13px",
            padding: 0,
          }}
        >
          Criar conta
        </button>
      </div>

      {/* Atalho de teste para o Feed do Utilizador / Aluno (Sempre visível) */}
      <div style={{ textAlign: "center", marginTop: "16px" }}>
        <button
          type="button"
          onClick={aoIrParaFeedAluno}
          style={{
            background: "none",
            border: "none",
            color: "#2563eb",
            cursor: "pointer",
            fontSize: "13px",
            textDecoration: "underline",
            padding: 0,
            fontWeight: "500",
          }}
        >
          🧪 Testar Feed (Visão do Aluno)
        </button>
      </div>
    </div>
  );
}
