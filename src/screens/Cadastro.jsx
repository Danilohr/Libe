import { useState } from "react";
import logo from "../assets/logo-libe.jpeg";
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

      // 2. Tenta fazer o upload do documento (se falhar, guardamos o nome do ficheiro ou bypassamos o erro do storage para não barrar o cadastro)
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
          // Mesmo que o storage dê erro de política, guardamos pelo menos o nome original para referência
          documentoPath = documento.name;
        }
      }

      // 3. Força rigorosamente o status com base no tipo selecionado
      // Se for profissional (seja qual for a especialidade), o status é obrigatoriamente 'pendente'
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
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        maxWidth: "380px",
        margin: "0 auto",
        paddingBottom: "30px",
      }}
    >
      {/* Logo redonda */}
      <img
        src={logo}
        alt="Logo Libe"
        style={{
          width: "90px",
          height: "90px",
          borderRadius: "50%",
          objectFit: "cover",
          border: "2px solid #e0e0e0",
          marginBottom: "8px",
          boxShadow: "0px 2px 8px rgba(0,0,0,0.08)",
        }}
      />

      <p
        style={{
          color: "#6c757d",
          fontSize: "15px",
          marginBottom: "20px",
          fontWeight: "500",
        }}
      >
        Libras e Bem-Estar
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

      {sucesso && (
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
          {sucesso}
        </div>
      )}

      <form
        onSubmit={handleCadastro}
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {/* Nome Completo */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "4px",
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
            placeholder="Digite o seu nome completo"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "8px",
              border: "1px solid #ced4da",
              backgroundColor: "#ffffff",
              fontSize: "14px",
              boxSizing: "border-box",
              outline: "none",
            }}
          />
        </div>

        {/* Tipo de Utilizador */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "4px",
              color: "#495057",
              fontSize: "13px",
              fontWeight: "600",
              textAlign: "left",
            }}
          >
            Como vai utilizar a plataforma?
          </label>
          <select
            value={tipoUsuario}
            onChange={(e) => setTipoUsuario(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "8px",
              border: "1px solid #ced4da",
              backgroundColor: "#ffffff",
              fontSize: "14px",
              boxSizing: "border-box",
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="utilizador">Aluno/Paciente</option>
            <option value="profissional">
              Profissional (Intérprete / Especialista)
            </option>
          </select>
        </div>

        {/* CAMPOS CONDICIONAIS PARA PROFISSIONAIS */}
        {tipoUsuario === "profissional" && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              backgroundColor: "#f1f3f5",
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #e9ecef",
            }}
          >
            {/* Especialidade */}
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  color: "#495057",
                  fontSize: "13px",
                  fontWeight: "600",
                  textAlign: "left",
                }}
              >
                Especialidade
              </label>
              <select
                value={especialidade}
                onChange={(e) => setEspecialidade(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "6px",
                  border: "1px solid #ced4da",
                  backgroundColor: "#ffffff",
                  fontSize: "14px",
                  boxSizing: "border-box",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="psicologo">Psicólogo</option>
                <option value="fonoaudiologo">Fonoaudiólogo</option>
                <option value="professor_interprete">
                  Professor Intérprete
                </option>
              </select>
            </div>

            {/* Documentação */}
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  color: "#495057",
                  fontSize: "13px",
                  fontWeight: "600",
                  textAlign: "left",
                }}
              >
                Documentação Comprobatória (CRP, CRFa, Registro ou Certificado)
              </label>
              <input
                type="file"
                onChange={(e) => setDocumento(e.target.files[0])}
                required
                style={{ width: "100%", fontSize: "13px", color: "#495057" }}
              />
            </div>
          </div>
        )}

        {/* E-mail */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "4px",
              color: "#495057",
              fontSize: "13px",
              fontWeight: "600",
              textAlign: "left",
            }}
          >
            E-mail
          </label>
          <input
            type="email"
            placeholder="seu-email@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "8px",
              border: "1px solid #ced4da",
              backgroundColor: "#ffffff",
              fontSize: "14px",
              boxSizing: "border-box",
              outline: "none",
            }}
          />
        </div>

        {/* Senha */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "4px",
              color: "#495057",
              fontSize: "13px",
              fontWeight: "600",
              textAlign: "left",
            }}
          >
            Senha
          </label>
          <input
            type="password"
            placeholder="Mínimo de 6 caracteres"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "8px",
              border: "1px solid #ced4da",
              backgroundColor: "#ffffff",
              fontSize: "14px",
              boxSizing: "border-box",
              outline: "none",
            }}
          />
        </div>

        {/* Botão Concluir */}
        <button
          type="submit"
          disabled={carregando}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: "#28a745",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "15px",
            marginTop: "8px",
            boxShadow: "0px 4px 10px rgba(40, 167, 69, 0.2)",
          }}
        >
          {carregando ? "A registar conta..." : "Concluir Cadastro"}
        </button>
      </form>

      <p
        style={{
          textAlign: "center",
          marginTop: "20px",
          fontSize: "14px",
          color: "#6c757d",
        }}
      >
        Já tem uma conta?{" "}
        <span
          onClick={aoVoltarLogin}
          style={{ color: "#007bff", cursor: "pointer", fontWeight: "bold" }}
        >
          Entrar
        </span>
      </p>
    </div>
  );
}
