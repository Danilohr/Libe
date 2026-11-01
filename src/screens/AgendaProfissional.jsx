import { useEffect, useState } from "react";
import logo from "../assets/logo-libe.jpeg";
import { supabase } from "../services/supabase";
import Feed from "./Feed";
import HomeProfissional from "./HomeProfissional"; // <--- Importando a Home do Profissional
import Perfil from "./Perfil";

export default function AgendaProfissional({ aoSair }) {
  // Inicia diretamente na home do profissional após o login
  const [abaAtiva, setAbaAtiva] = useState(() => {
    return localStorage.getItem("libe_prof_aba") || "home";
  });

  const [perfilProfissional, setPerfilProfissional] = useState({
    id: null,
    nome: "Carregando...",
    email: "",
    tipo: "profissional",
    avatar_url: null,
    especialidade: "",
  });

  useEffect(() => {
    localStorage.setItem("libe_prof_aba", abaAtiva);
  }, [abaAtiva]);

  // Carrega dinamicamente os dados do perfil do profissional da tabela profiles
  useEffect(() => {
    async function carregarPerfil() {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", authData.user.id)
            .maybeSingle();

          const nomeReal =
            profile?.nome_completo ||
            profile?.nome ||
            authData.user.user_metadata?.nome_completo ||
            authData.user.user_metadata?.name ||
            "Profissional";

          setPerfilProfissional({
            id: authData.user.id,
            nome: nomeReal,
            email: authData.user.email || profile?.email || "",
            tipo: profile?.tipo || "profissional",
            avatar_url: profile?.avatar_url || profile?.foto_url || null,
            especialidade: profile?.especialidade || "",
          });
        }
      } catch (err) {
        console.error("Erro ao carregar perfil do profissional:", err);
      }
    }

    carregarPerfil();
  }, []);

  // Estados da Agenda (mantidos do código original)
  const [dataSelecionada, setDataSelecionada] = useState("");
  const [horaInicio, setHoraInicio] = useState("09:00");
  const [horaFim, setHoraFim] = useState("10:00");
  const [slots, setSlots] = useState([]);
  const [carregandoAgenda, setCarregandoAgenda] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const buscarAgenda = async () => {
    setCarregandoAgenda(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) return;

      const { data, error } = await supabase
        .from("agendas")
        .select("*")
        .eq("profissional_id", authData.user.id)
        .order("data", { ascending: true })
        .order("horario_inicio", { ascending: true });

      if (error) throw error;
      setSlots(data || []);
    } catch (err) {
      setErro("Erro ao carregar agenda: " + err.message);
    } finally {
      setCarregandoAgenda(false);
    }
  };

  useEffect(() => {
    buscarAgenda();
  }, []);

  const handleCriarSlot = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (!dataSelecionada) {
      setErro("Por favor, selecione uma data.");
      return;
    }

    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) throw new Error("Utilizador não autenticado.");

      const { error } = await supabase.from("agendas").insert([
        {
          profissional_id: authData.user.id,
          data: dataSelecionada,
          horario_inicio: horaInicio,
          horario_fim: horaFim,
          status: "disponivel",
        },
      ]);

      if (error) throw error;

      setSucesso("Horário de atendimento aberto com sucesso!");
      setDataSelecionada("");
      buscarAgenda();
    } catch (err) {
      setErro("Erro ao criar horário: " + err.message);
    }
  };

  const alterarStatusSlot = async (id, novoStatus) => {
    try {
      const { error } = await supabase
        .from("agendas")
        .update({ status: novoStatus })
        .eq("id", id);

      if (error) throw error;
      setSlots(
        slots.map((s) => (s.id === id ? { ...s, status: novoStatus } : s)),
      );
    } catch (err) {
      alert("Erro ao atualizar horário: " + err.message);
    }
  };

  const apagarSlot = async (id) => {
    if (!window.confirm("Deseja realmente remover este horário?")) return;
    try {
      const { error } = await supabase.from("agendas").delete().eq("id", id);

      if (error) throw error;
      setSlots(slots.filter((s) => s.id !== id));
    } catch (err) {
      alert("Erro ao apagar horário: " + err.message);
    }
  };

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
      {/* MENU LATERAL */}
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
              padding: "20px 18px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            {perfilProfissional.avatar_url ? (
              <img
                src={perfilProfissional.avatar_url}
                alt={perfilProfissional.nome}
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid rgba(255,255,255,0.25)",
                  flexShrink: 0,
                }}
              />
            ) : (
              <img
                src={logo}
                alt="Logo Libe"
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid rgba(255,255,255,0.2)",
                  flexShrink: 0,
                }}
              />
            )}
            <div style={{ overflow: "hidden" }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: "14px",
                  fontWeight: "700",
                  color: "#ffffff",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                  overflow: "hidden",
                }}
                title={perfilProfissional.nome}
              >
                {perfilProfissional.nome}
              </h2>
              <p style={{ margin: 0, fontSize: "11px", color: "#93c5fd" }}>
                Profissional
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
            {/* Botão Home */}
            <button
              onClick={() => setAbaAtiva("home")}
              style={{
                width: "100%",
                padding: "12px 16px",
                backgroundColor:
                  abaAtiva === "home" ? "#2563eb" : "transparent",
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
              <span>🏠</span> Início (Home)
            </button>

            {/* Botão Agenda */}
            <button
              onClick={() => setAbaAtiva("agenda")}
              style={{
                width: "100%",
                padding: "12px 16px",
                backgroundColor:
                  abaAtiva === "agenda" ? "#2563eb" : "transparent",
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
              <span>📅</span> Meus Horários
            </button>

            {/* Botão Feed */}
            <button
              onClick={() => setAbaAtiva("feed")}
              style={{
                width: "100%",
                padding: "12px 16px",
                backgroundColor:
                  abaAtiva === "feed" ? "#2563eb" : "transparent",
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
              <span>💬</span> Feed da Comunidade
            </button>

            {/* Botão Perfil */}
            <button
              onClick={() => setAbaAtiva("perfil")}
              style={{
                width: "100%",
                padding: "12px 16px",
                backgroundColor:
                  abaAtiva === "perfil" ? "#2563eb" : "transparent",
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
              <span>👤</span> Perfil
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
            Profissional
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
        {/* ABA 1: HOME DO PROFISSIONAL */}
        {abaAtiva === "home" && <HomeProfissional user={{ name: perfilProfissional.nome }} />}

        {/* ABA 2: GESTÃO DE AGENDA E HORÁRIOS */}
        {abaAtiva === "agenda" && (
          <div>
            <div style={{ marginBottom: "24px" }}>
              <h2
                style={{
                  margin: "0 0 4px 0",
                  fontSize: "22px",
                  fontWeight: "700",
                  color: "#0f172a",
                }}
              >
                Gestão de Agenda e Horários
              </h2>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Abra novos horários de atendimento ou feche slots conforme a sua
                disponibilidade.
              </p>
            </div>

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

            {sucesso && (
              <div
                style={{
                  color: "#15803d",
                  backgroundColor: "#dcfce7",
                  border: "1px solid #bbf7d0",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  marginBottom: "20px",
                  fontSize: "13px",
                }}
              >
                {sucesso}
              </div>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "350px 1fr",
                gap: "32px",
                alignItems: "start",
              }}
            >
              {/* Formulário para adicionar horário */}
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  padding: "24px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                }}
              >
                <h3
                  style={{
                    margin: "0 0 16px 0",
                    fontSize: "16px",
                    fontWeight: "700",
                    color: "#0f172a",
                  }}
                >
                  Adicionar Disponibilidade
                </h3>

                <form
                  onSubmit={handleCriarSlot}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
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
                      Data do Atendimento
                    </label>
                    <input
                      type="date"
                      value={dataSelecionada}
                      onChange={(e) => setDataSelecionada(e.target.value)}
                      required
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "14px",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px",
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
                        Início
                      </label>
                      <input
                        type="time"
                        value={horaInicio}
                        onChange={(e) => setHoraInicio(e.target.value)}
                        required
                        style={{
                          width: "100%",
                          padding: "10px 12px",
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
                        Fim
                      </label>
                      <input
                        type="time"
                        value={horaFim}
                        onChange={(e) => setHoraFim(e.target.value)}
                        required
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          fontSize: "14px",
                          outline: "none",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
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
                    Abrir Horário
                  </button>
                </form>
              </div>

              {/* Listagem de Horários */}
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  padding: "24px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                }}
              >
                <h3
                  style={{
                    margin: "0 0 16px 0",
                    fontSize: "16px",
                    fontWeight: "700",
                    color: "#0f172a",
                  }}
                >
                  Meus Horários Registados
                </h3>

                {carregandoAgenda ? (
                  <p
                    style={{
                      textAlign: "center",
                      color: "#64748b",
                      padding: "24px",
                      fontSize: "14px",
                    }}
                  >
                    A carregar agenda...
                  </p>
                ) : slots.length === 0 ? (
                  <p
                    style={{
                      textAlign: "center",
                      color: "#64748b",
                      padding: "24px",
                      fontSize: "14px",
                    }}
                  >
                    Nenhum horário cadastrado na sua agenda.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                      maxHeight: "450px",
                      overflowY: "auto",
                    }}
                  >
                    {slots.map((slot) => (
                      <div
                        key={slot.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "12px 16px",
                          border: "1px solid #e2e8f0",
                          borderRadius: "8px",
                          backgroundColor: "#f8fafc",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "600",
                              color: "#0f172a",
                              marginBottom: "2px",
                            }}
                          >
                            📅 {slot.data.split("-").reverse().join("/")}{" "}
                            &nbsp;|&nbsp; ⏰ {slot.horario_inicio.slice(0, 5)} às{" "}
                            {slot.horario_fim.slice(0, 5)}
                          </div>
                          <span
                            style={{
                              padding: "2px 8px",
                              borderRadius: "10px",
                              fontSize: "11px",
                              fontWeight: "700",
                              backgroundColor:
                                slot.status === "disponivel"
                                  ? "#dcfce7"
                                  : slot.status === "ocupado"
                                    ? "#dbeafe"
                                    : "#fef3c7",
                              color:
                                slot.status === "disponivel"
                                  ? "#166534"
                                  : slot.status === "ocupado"
                                    ? "#1e40af"
                                    : "#92400e",
                            }}
                          >
                            {slot.status === "disponivel"
                              ? "DISPONÍVEL"
                              : slot.status === "ocupado"
                                ? "OCUPADO / RESERVADO"
                                : "FECHADO"}
                          </span>
                        </div>

                        <div style={{ display: "flex", gap: "8px" }}>
                          {slot.status === "disponivel" && (
                            <button
                              onClick={() =>
                                alterarStatusSlot(slot.id, "fechado")
                              }
                              style={{
                                padding: "6px 12px",
                                backgroundColor: "#d97706",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "12px",
                                fontWeight: "600",
                              }}
                            >
                              Fechar
                            </button>
                          )}
                          {slot.status === "fechado" && (
                            <button
                              onClick={() =>
                                alterarStatusSlot(slot.id, "disponivel")
                              }
                              style={{
                                padding: "6px 12px",
                                backgroundColor: "#16a34a",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "12px",
                                fontWeight: "600",
                              }}
                            >
                              Abrir
                            </button>
                          )}
                          <button
                            onClick={() => apagarSlot(slot.id)}
                            style={{
                              padding: "6px 12px",
                              backgroundColor: "#ef4444",
                              color: "#fff",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "12px",
                              fontWeight: "600",
                            }}
                          >
                            Apagar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ABA 3: FEED DA COMUNIDADE */}
        {abaAtiva === "feed" && <Feed />}

        {/* ABA 4: PERFIL DO PROFISSIONAL */}
        {abaAtiva === "perfil" && (
          <Perfil
            user={{
              id: perfilProfissional.id,
              name: perfilProfissional.nome,
              email: perfilProfissional.email,
              tipo: "profissional",
              avatar_url: perfilProfissional.avatar_url,
              especialidade: perfilProfissional.especialidade,
            }}
            onLogout={aoSair}
            onProfileSaved={(novoPerfil) => {
              setPerfilProfissional((prev) => ({
                ...prev,
                nome: novoPerfil.name || prev.nome,
                avatar_url: novoPerfil.foto_url || novoPerfil.avatar_url || prev.avatar_url,
              }));
            }}
            onAtualizarFoto={(novaUrl) => {
              setPerfilProfissional((prev) => ({
                ...prev,
                avatar_url: novaUrl,
              }));
            }}
          />
        )}
      </main>
    </div>
  );
}