import { useEffect, useState } from "react";
import logo from "../assets/logolibe.png";
import { supabase } from "../services/supabase";

export default function AdminPainel({ aoSair }) {
  const [abaAtiva, setAbaAtiva] = useState("profissionais"); // 'profissionais' ou 'aulas'
  const [subAbaProf, setSubAbaProf] = useState("pendentes"); // 'pendentes', 'ajustes', 'finalizados'

  // Estados de Filtros e Busca
  const [buscaNome, setBuscaNome] = useState("");
  const [filtroEspecialidade, setFiltroEspecialidade] = useState("todas");

  // Estados para Profissionais
  const [profissionais, setProfissionais] = useState([]);
  const [carregandoProf, setCarregandoProf] = useState(true);

  // Estados para Modais
  const [modalRejeicaoAberto, setModalRejeicaoAberto] = useState(false);
  const [modalAprovacaoAberto, setModalAprovacaoAberto] = useState(false);
  const [profissionalSelecionado, setProfissionalSelecionado] = useState(null);
  const [motivoRejeicao, setMotivoRejeicao] = useState("");

  // Estados para Aulas do YouTube
  const [aulas, setAulas] = useState([]);
  const [tituloAula, setTituloAula] = useState("");
  const [descricaoAula, setDescricaoAula] = useState("");
  const [linkYoutube, setLinkYoutube] = useState("");
  const [carregandoAulas, setCarregandoAulas] = useState(false);
  const [mensagemAula, setMensagemAula] = useState("");

  const [erro, setErro] = useState("");

  // 1. Buscar profissionais cadastrados
  const buscarProfissionais = async () => {
    setCarregandoProf(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("tipo", "profissional")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProfissionais(data || []);
    } catch (err) {
      setErro("Erro ao carregar profissionais: " + err.message);
    } finally {
      setCarregandoProf(false);
    }
  };

  // 2. Buscar aulas gravadas
  const buscarAulas = async () => {
    setCarregandoAulas(true);
    try {
      const { data, error } = await supabase
        .from("aulas_gravadas")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAulas(data || []);
    } catch (err) {
      console.error("Erro ao buscar aulas:", err.message);
    } finally {
      setCarregandoAulas(false);
    }
  };

  useEffect(() => {
    buscarProfissionais();
    buscarAulas();
  }, []);

  // Abrir documento seguro
  const abrirDocumentoSeguro = async (caminhoArquivo) => {
    try {
      const { data, error } = await supabase.storage
        .from("documentos")
        .createSignedUrl(caminhoArquivo, 60);

      if (error) throw error;
      window.open(data.signedUrl, "_blank");
    } catch (err) {
      alert("Erro ao gerar acesso seguro ao documento: " + err.message);
    }
  };

  // Alterar status do profissional (simples para aprovação ou reverter)
  const alterarStatus = async (id, novoStatus) => {
    try {
      const updatePayload = { status: novoStatus };
      if (novoStatus === "aprovado" || novoStatus === "pendente") {
        updatePayload.motivo_rejeicao = null;
      }

      const { error } = await supabase
        .from("profiles")
        .update(updatePayload)
        .eq("id", id);

      if (error) throw error;

      setProfissionais(
        profissionais.map((p) =>
          p.id === id
            ? {
                ...p,
                status: novoStatus,
                motivo_rejeicao:
                  novoStatus === "aprovado" || novoStatus === "pendente"
                    ? null
                    : p.motivo_rejeicao,
              }
            : p,
        ),
      );
    } catch (err) {
      alert("Erro ao atualizar status: " + err.message);
    }
  };

  const abrirModalAprovacao = (prof) => {
    setProfissionalSelecionado(prof);
    setModalAprovacaoAberto(true);
  };

  const confirmarAprovacao = async () => {
    if (!profissionalSelecionado) return;
    await alterarStatus(profissionalSelecionado.id, "aprovado");
    setModalAprovacaoAberto(false);
    setProfissionalSelecionado(null);
  };

  const abrirModalRejeicao = (prof) => {
    setProfissionalSelecionado(prof);
    setMotivoRejeicao("");
    setModalRejeicaoAberto(true);
  };

  // Enviar pedido de ajuste salvando o motivo na base de dados e disparando o e-mail automático
  const confirmarRejeicao = async (e) => {
    e.preventDefault();
    if (!profissionalSelecionado) return;

    try {
      // 1. Atualiza na base de dados
      const { error } = await supabase
        .from("profiles")
        .update({
          status: "rejeitado",
          motivo_rejeicao: motivoRejeicao,
        })
        .eq("id", profissionalSelecionado.id);

      if (error) throw error;

      // 2. Dispara o e-mail automático para o profissional utilizando EmailJS
      await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: "service_lb03kb3", //[cite: 5]
          template_id: "template_5ybh5vf",
          user_id: "Kpy8mDe_bN1q7xsYG",
          template_params: {
            to_email: profissionalSelecionado.email,
            to_name: profissionalSelecionado.nome_completo || "Profissional",
            motivo: motivoRejeicao,
            link_login: window.location.origin,
          },
        }),
      });

      setProfissionais(
        profissionais.map((p) =>
          p.id === profissionalSelecionado.id
            ? { ...p, status: "rejeitado", motivo_rejeicao: motivoRejeicao }
            : p,
        ),
      );
      setModalRejeicaoAberto(false);
      setProfissionalSelecionado(null);
      setMotivoRejeicao("");
      alert("Solicitação de ajuste enviada e e-mail disparado com sucesso!");
    } catch (err) {
      alert(
        "Erro ao enviar solicitação de ajuste / disparar e-mail: " +
          err.message,
      );
    }
  };

  const handleCadastrarAula = async (e) => {
    e.preventDefault();
    setMensagemAula("");
    setErro("");

    try {
      const { error } = await supabase.from("aulas_gravadas").insert([
        {
          titulo: tituloAula,
          descricao: descricaoAula,
          youtube_url: linkYoutube,
        },
      ]);

      if (error) throw error;

      setMensagemAula("Aula cadastrada com sucesso!");
      setTituloAula("");
      setDescricaoAula("");
      setLinkYoutube("");
      buscarAulas();
    } catch (err) {
      setErro("Erro ao cadastrar aula: " + err.message);
    }
  };

  // Filtros dos profissionais
  const profissionaisPendentes = profissionais.filter(
    (p) =>
      (!p.status || p.status === "pendente") &&
      p.motivo_rejeicao !== "AGUARDANDO_ANALISE_REENVIO",
  );
  const profissionaisAjustes = profissionais.filter(
    (p) =>
      p.status === "rejeitado" ||
      p.motivo_rejeicao === "AGUARDANDO_ANALISE_REENVIO",
  );
  const profissionaisFinalizados = profissionais.filter(
    (p) => p.status === "aprovado" || p.status === "rejeitado_definitivo",
  );

  const listaBaseSubAba =
    subAbaProf === "pendentes"
      ? profissionaisPendentes
      : subAbaProf === "ajustes"
        ? profissionaisAjustes
        : profissionaisFinalizados;

  const listaExibida = listaBaseSubAba.filter((p) => {
    const matchNome =
      (p.nome_completo || "").toLowerCase().includes(buscaNome.toLowerCase()) ||
      (p.email || "").toLowerCase().includes(buscaNome.toLowerCase());
    const matchEsp =
      filtroEspecialidade === "todas" ||
      p.especialidade === filtroEspecialidade;
    return matchNome && matchEsp;
  });

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        backgroundColor: "#f8fafc",
        fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
        color: "#0f172a",
        display: "flex",
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      {/* MENU LATERAL FIXO */}
      <aside
        style={{
          width: "260px",
          backgroundColor: "#1e3a8a",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          boxShadow: "2px 0 6px rgba(0,0,0,0.08)",
          zIndex: 50,
        }}
      >
        <div>
          <div
            style={{
              padding: "24px 20px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <img
              src={logo}
              alt="Logo Libe"
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid rgba(255,255,255,0.2)",
              }}
            />
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "15px",
                  fontWeight: "700",
                  color: "#ffffff",
                }}
              >
                Libe Painel
              </h2>
              <p style={{ margin: 0, fontSize: "11px", color: "#93c5fd" }}>
                Administração
              </p>
            </div>
          </div>

          <nav
            style={{
              padding: "20px 12px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <button
              onClick={() => setAbaAtiva("profissionais")}
              style={{
                width: "100%",
                padding: "12px 16px",
                backgroundColor:
                  abaAtiva === "profissionais" ? "#2563eb" : "transparent",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "13px",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <span>👥</span> Aprovação de Profissionais
            </button>

            <button
              onClick={() => setAbaAtiva("aulas")}
              style={{
                width: "100%",
                padding: "12px 16px",
                backgroundColor:
                  abaAtiva === "aulas" ? "#2563eb" : "transparent",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "13px",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <span>📺</span> Gestão de Aulas
            </button>
          </nav>
        </div>

        <div
          style={{
            padding: "16px 20px",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{ fontSize: "12px", color: "#bfdbfe", fontWeight: "500" }}
          >
            Admin
          </span>
          <button
            onClick={aoSair}
            style={{
              padding: "6px 12px",
              backgroundColor: "#ef4444",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "12px",
            }}
          >
            Sair
          </button>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main
        style={{
          marginLeft: "260px",
          width: "calc(100vw - 260px)",
          height: "100vh",
          overflowY: "auto",
          padding: "36px 48px",
          boxSizing: "border-box",
        }}
      >
        {erro && (
          <div
            style={{
              color: "#991b1b",
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "13px",
            }}
          >
            {erro}
          </div>
        )}

        {abaAtiva === "profissionais" && (
          <div>
            <div style={{ marginBottom: "20px" }}>
              <h2
                style={{
                  margin: "0 0 4px 0",
                  fontSize: "22px",
                  fontWeight: "700",
                  color: "#0f172a",
                }}
              >
                Moderação de Profissionais
              </h2>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Aprove ou solicite ajustes na documentação dos profissionais.
              </p>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
                flexWrap: "wrap",
                gap: "16px",
                backgroundColor: "#ffffff",
                padding: "16px 20px",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
              }}
            >
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  onClick={() => setSubAbaProf("pendentes")}
                  style={{
                    padding: "8px 16px",
                    backgroundColor:
                      subAbaProf === "pendentes" ? "#eff6ff" : "#f8fafc",
                    color: subAbaProf === "pendentes" ? "#1d4ed8" : "#475569",
                    border:
                      subAbaProf === "pendentes"
                        ? "1px solid #bfdbfe"
                        : "1px solid #cbd5e1",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  Pendentes ({profissionaisPendentes.length})
                </button>

                <button
                  onClick={() => setSubAbaProf("ajustes")}
                  style={{
                    padding: "8px 16px",
                    backgroundColor:
                      subAbaProf === "ajustes" ? "#fffbeb" : "#f8fafc",
                    color: subAbaProf === "ajustes" ? "#b45309" : "#475569",
                    border:
                      subAbaProf === "ajustes"
                        ? "1px solid #fde68a"
                        : "1px solid #cbd5e1",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  Aguardando Ajuste ({profissionaisAjustes.length})
                </button>

                <button
                  onClick={() => setSubAbaProf("finalizados")}
                  style={{
                    padding: "8px 16px",
                    backgroundColor:
                      subAbaProf === "finalizados" ? "#f0fdf4" : "#f8fafc",
                    color: subAbaProf === "finalizados" ? "#15803d" : "#475569",
                    border:
                      subAbaProf === "finalizados"
                        ? "1px solid #bbf7d0"
                        : "1px solid #cbd5e1",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  Finalizados ({profissionaisFinalizados.length})
                </button>
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <input
                  type="text"
                  placeholder="Pesquisar por nome ou e-mail..."
                  value={buscaNome}
                  onChange={(e) => setBuscaNome(e.target.value)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                    width: "220px",
                    outline: "none",
                  }}
                />

                <select
                  value={filtroEspecialidade}
                  onChange={(e) => setFiltroEspecialidade(e.target.value)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                    outline: "none",
                    cursor: "pointer",
                    backgroundColor: "#fff",
                  }}
                >
                  <option value="todas">Todas as Especialidades</option>
                  <option value="psicologo">Psicólogo(a)</option>
                  <option value="fonoaudiologo">Fonoaudiólogo(a)</option>
                  <option value="professor_interprete">
                    Professor Intérprete
                  </option>
                </select>
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                overflow: "hidden",
                marginBottom: "60px",
              }}
            >
              {carregandoProf ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "48px",
                    color: "#64748b",
                    fontSize: "14px",
                  }}
                >
                  A carregar dados...
                </div>
              ) : listaExibida.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "48px",
                    color: "#64748b",
                    fontSize: "14px",
                  }}
                >
                  Nenhum registo encontrado com os filtros selecionados.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {listaExibida.map((prof, index) => {
                    const foiAtualizado =
                      prof.motivo_rejeicao === "AGUARDANDO_ANALISE_REENVIO";

                    return (
                      <div
                        key={prof.id}
                        style={{
                          padding: "18px 24px",
                          borderBottom:
                            index < listaExibida.length - 1
                              ? "1px solid #f1f5f9"
                              : "none",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "20px",
                          backgroundColor: foiAtualizado
                            ? "#f8fafc"
                            : "#ffffff",
                        }}
                      >
                        <div style={{ flex: "1", minWidth: "300px" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                              marginBottom: "4px",
                              flexWrap: "wrap",
                            }}
                          >
                            <h3
                              style={{
                                margin: 0,
                                fontSize: "15px",
                                fontWeight: "600",
                                color: "#0f172a",
                              }}
                            >
                              {prof.nome_completo || "Sem nome"}
                            </h3>

                            <span
                              style={{
                                padding: "2px 8px",
                                borderRadius: "10px",
                                fontSize: "11px",
                                fontWeight: "700",
                                backgroundColor:
                                  prof.status === "aprovado"
                                    ? "#dcfce7"
                                    : foiAtualizado
                                      ? "#dbeafe"
                                      : "#fef3c7",
                                color:
                                  prof.status === "aprovado"
                                    ? "#166534"
                                    : foiAtualizado
                                      ? "#1e40af"
                                      : "#92400e",
                              }}
                            >
                              {prof.status === "aprovado"
                                ? "APROVADO"
                                : foiAtualizado
                                  ? "🔄 ATUALIZADO PELO PROFISSIONAL"
                                  : "AGUARDANDO AJUSTE"}
                            </span>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              gap: "14px",
                              fontSize: "13px",
                              color: "#64748b",
                              flexWrap: "wrap",
                              marginBottom: "6px",
                            }}
                          >
                            <span>
                              <strong>E-mail:</strong> {prof.email}
                            </span>
                            <span>•</span>
                            <span>
                              <strong>Especialidade:</strong>{" "}
                              {prof.especialidade || "Não informada"}
                            </span>
                          </div>

                          {foiAtualizado && (
                            <div
                              style={{
                                fontSize: "12px",
                                color: "#1e40af",
                                backgroundColor: "#eff6ff",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                display: "inline-block",
                                marginBottom: "6px",
                                border: "1px solid #bfdbfe",
                              }}
                            >
                              O profissional corrigiu os dados e reenviou o
                              documento. Pronto para análise!
                            </div>
                          )}

                          {prof.documento_url ? (
                            <div>
                              <button
                                onClick={() =>
                                  abrirDocumentoSeguro(prof.documento_url)
                                }
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: "#2563eb",
                                  fontWeight: "600",
                                  cursor: "pointer",
                                  padding: 0,
                                  fontSize: "12px",
                                  textDecoration: "underline",
                                }}
                              >
                                📄 Ver Documento Comprobatório (Seguro)
                              </button>
                            </div>
                          ) : (
                            <span
                              style={{
                                fontSize: "12px",
                                color: "#dc2626",
                                fontWeight: "500",
                              }}
                            >
                              ⚠️ Nenhum documento anexado
                            </span>
                          )}
                        </div>

                        {/* Botões de Ação */}
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            alignItems: "center",
                          }}
                        >
                          {prof.status !== "aprovado" && (
                            <button
                              onClick={() => abrirModalAprovacao(prof)}
                              style={{
                                padding: "7px 14px",
                                backgroundColor: "#16a34a",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "13px",
                                fontWeight: "600",
                              }}
                            >
                              Aprovar
                            </button>
                          )}

                          {prof.status !== "aprovado" && !foiAtualizado && (
                            <button
                              onClick={() => abrirModalRejeicao(prof)}
                              style={{
                                padding: "7px 14px",
                                backgroundColor: "#d97706",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "13px",
                                fontWeight: "600",
                              }}
                            >
                              Pedir Ajuste
                            </button>
                          )}

                          {foiAtualizado && (
                            <button
                              onClick={() => abrirModalRejeicao(prof)}
                              style={{
                                padding: "7px 14px",
                                backgroundColor: "#d97706",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "13px",
                                fontWeight: "600",
                              }}
                            >
                              Pedir Novo Ajuste
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {abaAtiva === "aulas" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "32px",
              alignItems: "start",
              paddingBottom: "60px",
            }}
          >
            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                padding: "32px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              }}
            >
              <h3
                style={{
                  margin: "0 0 20px 0",
                  fontSize: "18px",
                  fontWeight: "700",
                  color: "#0f172a",
                }}
              >
                Publicar Nova Aula (YouTube)
              </h3>

              {mensagemAula && (
                <div
                  style={{
                    color: "#15803d",
                    backgroundColor: "#dcfce7",
                    border: "1px solid #bbf7d0",
                    padding: "12px 16px",
                    borderRadius: "8px",
                    marginBottom: "20px",
                    fontSize: "14px",
                  }}
                >
                  {mensagemAula}
                </div>
              )}

              <form
                onSubmit={handleCadastrarAula}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "18px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: "600",
                      marginBottom: "6px",
                      color: "#334155",
                    }}
                  >
                    Título da Aula
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Módulo 1 - Introdução"
                    value={tituloAula}
                    onChange={(e) => setTituloAula(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: "600",
                      marginBottom: "6px",
                      color: "#334155",
                    }}
                  >
                    Descrição
                  </label>
                  <textarea
                    placeholder="Breve resumo da aula..."
                    value={descricaoAula}
                    onChange={(e) => setDescricaoAula(e.target.value)}
                    rows="5"
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                      resize: "vertical",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: "600",
                      marginBottom: "6px",
                      color: "#334155",
                    }}
                  >
                    Link do YouTube (URL)
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={linkYoutube}
                    onChange={(e) => setLinkYoutube(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    padding: "12px",
                    backgroundColor: "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "14px",
                    marginTop: "6px",
                  }}
                >
                  Publicar Aula
                </button>
              </form>
            </div>

            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                padding: "32px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              }}
            >
              <h3
                style={{
                  margin: "0 0 20px 0",
                  fontSize: "18px",
                  fontWeight: "700",
                  color: "#0f172a",
                }}
              >
                Aulas Cadastradas ({aulas.length})
              </h3>

              {carregandoAulas ? (
                <p
                  style={{
                    textAlign: "center",
                    color: "#64748b",
                    padding: "30px",
                    fontSize: "14px",
                  }}
                >
                  A carregar aulas...
                </p>
              ) : aulas.length === 0 ? (
                <p
                  style={{
                    textAlign: "center",
                    color: "#64748b",
                    padding: "30px",
                    fontSize: "14px",
                  }}
                >
                  Nenhuma aula registada.
                </p>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                    maxHeight: "500px",
                    overflowY: "auto",
                  }}
                >
                  {aulas.map((aula) => (
                    <div
                      key={aula.id}
                      style={{
                        padding: "16px 18px",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        backgroundColor: "#f8fafc",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
                      }}
                    >
                      <h4
                        style={{
                          margin: "0 0 6px 0",
                          fontSize: "15px",
                          fontWeight: "600",
                          color: "#0f172a",
                        }}
                      >
                        {aula.titulo}
                      </h4>
                      <p
                        style={{
                          margin: "0 0 10px 0",
                          fontSize: "13px",
                          color: "#64748b",
                          lineHeight: "1.4",
                        }}
                      >
                        {aula.descricao || "Sem descrição"}
                      </p>
                      <a
                        href={aula.youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: "13px",
                          color: "#2563eb",
                          textDecoration: "none",
                          fontWeight: "600",
                        }}
                      >
                        ▶ Assistir Vídeo no YouTube
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* MODAL DE APROVAÇÃO */}
      {modalAprovacaoAberto && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(15, 23, 42, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "20px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "28px",
              width: "100%",
              maxWidth: "400px",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
              textAlign: "center",
            }}
          >
            <h3
              style={{
                marginTop: 0,
                color: "#0f172a",
                fontSize: "18px",
                fontWeight: "600",
                marginBottom: "10px",
              }}
            >
              Confirmar Aprovação
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#64748b",
                marginBottom: "20px",
                lineHeight: "1.4",
              }}
            >
              Deseja realmente aprovar o perfil de{" "}
              <strong>{profissionalSelecionado?.nome_completo}</strong>?
            </p>

            <div
              style={{ display: "flex", justifyContent: "center", gap: "10px" }}
            >
              <button
                onClick={() => setModalAprovacaoAberto(false)}
                style={{
                  padding: "9px 16px",
                  backgroundColor: "#f1f5f9",
                  color: "#475569",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "13px",
                }}
              >
                Cancelar
              </button>
              <button
                onClick={confirmarAprovacao}
                style={{
                  padding: "9px 16px",
                  backgroundColor: "#16a34a",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "13px",
                }}
              >
                Sim, Aprovar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE REJEIÇÃO / SOLICITAÇÃO DE AJUSTE */}
      {modalRejeicaoAberto && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(15, 23, 42, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "20px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "28px",
              width: "100%",
              maxWidth: "440px",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
            }}
          >
            <h3
              style={{
                marginTop: 0,
                color: "#0f172a",
                fontSize: "18px",
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              Solicitar Ajuste no Cadastro
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#64748b",
                marginBottom: "14px",
                lineHeight: "1.4",
              }}
            >
              Indique o motivo da correção para que o profissional seja
              notificado:
            </p>

            <form
              onSubmit={confirmarRejeicao}
              style={{ display: "flex", flexDirection: "column", gap: "14px" }}
            >
              <textarea
                placeholder="Ex: O documento está ilegível. Por favor, envie novamente..."
                value={motivoRejeicao}
                onChange={(e) => setMotivoRejeicao(e.target.value)}
                rows="4"
                required
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  boxSizing: "border-box",
                  fontSize: "13px",
                  outline: "none",
                  resize: "vertical",
                }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "8px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setModalRejeicaoAberto(false)}
                  style={{
                    padding: "9px 16px",
                    backgroundColor: "#f1f5f9",
                    color: "#475569",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "9px 16px",
                    backgroundColor: "#d97706",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  Enviar Solicitação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
