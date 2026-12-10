import { useEffect, useMemo, useState, useRef } from "react";
import logo from "../assets/logolibe.png";
import { supabase } from "../services/supabase";
import Feed from "./Feed";
import HomeProfissional from "./HomeProfissional";
import Perfil from "./Perfil";

const ITENS_POR_PAGINA = 5;

const CalendarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);
const ChatIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
);
const UsersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
);
const ClipboardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>
);
const MenuToggleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
);
const SettingsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle><path d="M19 11v6m3-3h-6"></path></svg>
);
const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
);
const ChevronDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
);

export default function AgendaProfissional({ aoSair }) {
  const [abaAtiva, setAbaAtiva] = useState(() => {
    return localStorage.getItem("libe_prof_aba") || "home";
  });

  const [menuExpandido, setMenuExpandido] = useState(true);
  const [menuPerfilAberto, setMenuPerfilAberto] = useState(false);
  const dropdownRef = useRef(null);

  const [perfilProfissional, setPerfilProfissional] = useState({
    id: null,
    nome: "Carregando...",
    email: "",
    tipo: "profissional",
    avatar_url: null,
    especialidade: "",
    aceita_chamada_imediata: false,
    horario_inicio_plantao: "08:00",
    horario_fim_plantao: "18:00",
  });

  const [chamadaRecebida, setChamadaRecebida] = useState(null);
  const [consultaParaCancelar, setConsultaParaCancelar] = useState(null);
  const [justificativa, setJustificativa] = useState("");
  const [salvandoCancelamento, setSalvandoCancelamento] = useState(false);

  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroDataBusca, setFiltroDataBusca] = useState("");

  useEffect(() => {
    localStorage.setItem("libe_prof_aba", abaAtiva);
  }, [abaAtiva]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuPerfilAberto(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

          const fotoReal = profile?.avatar_url || profile?.foto_url || localStorage.getItem("libe_foto_perfil") || null;

          setPerfilProfissional({
            id: authData.user.id,
            nome: nomeReal,
            email: authData.user.email || profile?.email || "",
            tipo: profile?.tipo || "profissional",
            avatar_url: fotoReal,
            especialidade: profile?.especialidade || "",
            aceita_chamada_imediata: profile?.aceita_chamada_imediata || false,
            horario_inicio_plantao: profile?.horario_inicio_plantao || "08:00",
            horario_fim_plantao: profile?.horario_fim_plantao || "18:00",
          });
        }
      } catch (err) {
        console.error("Erro ao carregar perfil do profissional:", err);
      }
    }
    carregarPerfil();
  }, []);

  useEffect(() => {
    if (!perfilProfissional.id) return;

    const channel = supabase
      .channel(`plantao_${perfilProfissional.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "solicitacoes_chamada",
          filter: `profissional_id=eq.${perfilProfissional.id}`,
        },
        (payload) => {
          if (payload.new.status === "pendente") {
            setChamadaRecebida(payload.new);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [perfilProfissional.id]);

  const salvarConfigPlantao = async (novoEstado, novoInicio, novoFim) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          aceita_chamada_imediata: novoEstado,
          horario_inicio_plantao: novoInicio,
          horario_fim_plantao: novoFim,
        })
        .eq("id", perfilProfissional.id);

      if (error) throw error;
      setPerfilProfissional((prev) => ({
        ...prev,
        aceita_chamada_imediata: novoEstado,
        horario_inicio_plantao: novoInicio,
        horario_fim_plantao: novoFim,
      }));
      alert("Configurações de plantão atualizadas com sucesso!");
    } catch (err) {
      alert("Erro ao atualizar plantão: " + err.message);
    }
  };

  const responderChamada = async (statusResposta) => {
    if (!chamadaRecebida) return;
    try {
      const { error } = await supabase
        .from("solicitacoes_chamada")
        .update({ status: statusResposta })
        .eq("id", chamadaRecebida.id);

      if (error) throw error;

      if (statusResposta === "aceito") {
        window.open(chamadaRecebida.meet_link, "_blank");
      }
      setChamadaRecebida(null);
    } catch (err) {
      alert("Erro ao responder à chamada: " + err.message);
    }
  };

  const [dataSelecionada, setDataSelecionada] = useState("");
  const [horaInicio, setHoraInicio] = useState("09:00");
  const [horaFim, setHoraFim] = useState("10:00");
  const [tipoAtendimento, setTipoAtendimento] = useState("social");
  const [valorConsulta, setValorConsulta] = useState("50.00");

  const [slots, setSlots] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregandoAgenda, setCarregandoAgenda] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);

  const hojeObj = new Date();
  const hojeString = hojeObj.toISOString().split("T")[0];

  const daquiTrêsMeses = new Date();
  daquiTrêsMeses.setMonth(hojeObj.getMonth() + 3);
  const maxDataString = daquiTrêsMeses.toISOString().split("T")[0];

  const [mesFiltro, setMesFiltro] = useState(() => hojeString.slice(0, 7));

  useEffect(() => {
    setPaginaAtual(1);
  }, [mesFiltro]);

  const buscarAgendaEAgendamentos = async () => {
    setCarregandoAgenda(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) return;

      const { data: dataSlots, error: errSlots } = await supabase
        .from("agendas")
        .select("*")
        .eq("profissional_id", authData.user.id)
        .order("data", { ascending: true })
        .order("horario_inicio", { ascending: true });

      if (errSlots) throw errSlots;

      // Busca agendamentos com dados básicos seguros do aluno (nome e email)
      const { data: dataAgend, error: errAgend } = await supabase
        .from("agendamentos")
        .select("id, profissional_id, assunto, status, room_url, agendado_para, justificativa_cancelamento, tipo, valor, cancelado_por, aluno:profiles!aluno_id(nome_completo, email, telefone)")
        .eq("profissional_id", authData.user.id)
        .order("agendado_para", { ascending: true });

      if (errAgend) throw errAgend;
      setAgendamentos(dataAgend || []);

      const canceladosPeloProfissionalSet = new Set();
      (dataAgend || []).forEach((ag) => {
        if (ag.status === "cancelado" && ag.cancelado_por === "profissional" && ag.agendado_para) {
          canceladosPeloProfissionalSet.add(ag.agendado_para.slice(0, 16));
        }
      });

      const ocupadosSet = new Set();
      (dataAgend || []).forEach((ag) => {
        if (ag.agendado_para && ag.status !== "cancelado") {
          ocupadosSet.add(ag.agendado_para.slice(0, 16));
        }
      });

      const slotsAtualizados = (dataSlots || []).map((slot) => {
        const chaveSlot = `${slot.data}T${slot.horario_inicio}`.slice(0, 16);
        
        if (canceladosPeloProfissionalSet.has(chaveSlot)) {
          return { ...slot, status: "fechado" };
        }
        if (ocupadosSet.has(chaveSlot)) {
          return { ...slot, status: "ocupado" };
        }
        return slot;
      });

      setSlots(slotsAtualizados);

    } catch (err) {
      setErro("Erro ao carregar dados: " + err.message);
    } finally {
      setCarregandoAgenda(false);
    }
  };

  useEffect(() => {
    buscarAgendaEAgendamentos();
  }, []);

  const handleCriarSlot = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (!dataSelecionada) {
      setErro("Por favor, selecione uma data.");
      return;
    }

    if (dataSelecionada < hojeString) {
      setErro("Não é permitido selecionar datas que já passaram.");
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
          tipo: tipoAtendimento,
          valor: tipoAtendimento === "pago" ? parseFloat(valorConsulta) : 0,
        },
      ]);

      if (error) throw error;

      setSucesso("Horário de atendimento aberto com sucesso!");
      setDataSelecionada("");
      setTipoAtendimento("social");
      setValorConsulta("50.00");
      buscarAgendaEAgendamentos();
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
      setSlots(slots.map((s) => (s.id === id ? { ...s, status: novoStatus } : s)));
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

  const confirmarCancelamentoProfissional = async (e) => {
    e.preventDefault();
    if (!consultaParaCancelar) return;

    if (!justificativa.trim()) {
      alert("Por favor, informe uma justificativa para o cancelamento.");
      return;
    }

    setSalvandoCancelamento(true);
    try {
      const { error: errAgend } = await supabase
        .from("agendamentos")
        .update({
          status: "cancelado",
          cancelado_por: "profissional",
          justificativa_cancelamento: justificativa.trim(),
        })
        .eq("id", consultaParaCancelar.id);

      if (errAgend) throw errAgend;

      if (consultaParaCancelar.agendado_para) {
        const [dataSlot, horaSlot] = consultaParaCancelar.agendado_para.split("T");
        if (dataSlot && horaSlot) {
          const horaLimpa = horaSlot.slice(0, 5);

          await supabase
            .from("agendas")
            .update({ status: "fechado" })
            .eq("profissional_id", consultaParaCancelar.profissional_id)
            .eq("data", dataSlot)
            .ilike("horario_inicio", `${horaLimpa}%`);
        }
      }

      alert("Consulta cancelada com sucesso.");
      setConsultaParaCancelar(null);
      setJustificativa("");
      buscarAgendaEAgendamentos();
    } catch (err) {
      alert("Erro ao cancelar consulta: " + err.message);
    } finally {
      setSalvandoCancelamento(false);
    }
  };

  const slotsFiltradosPorMes = useMemo(() => {
    return slots.filter((slot) => {
      if (!slot.data) return false;
      return slot.data.startsWith(mesFiltro);
    });
  }, [slots, mesFiltro]);

  const totalPaginas = Math.ceil(slotsFiltradosPorMes.length / ITENS_POR_PAGINA) || 1;
  const slotsPaginados = useMemo(() => {
    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
    return slotsFiltradosPorMes.slice(inicio, inicio + ITENS_POR_PAGINA);
  }, [slotsFiltradosPorMes, paginaAtual]);

  function formatarDataHora(stringIso) {
    if (!stringIso) return "Data não informada";
    const [dataPart, horaPart] = stringIso.split("T");
    if (!dataPart || !horaPart) return stringIso;

    const [ano, mes, dia] = dataPart.split("-");
    const horaMinuto = horaPart.slice(0, 5);

    return `${dia}/${mes}/${ano}, ${horaMinuto}`;
  }

  function obterStatusReal(c) {
    if (c.status === "cancelado") return "cancelado";
    if (c.status === "realizado") return "realizado";

    if (c.agendado_para) {
      const [dataPart, horaPart] = c.agendado_para.split("T");
      if (dataPart && horaPart) {
        const [ano, mes, dia] = dataPart.split("-");
        const [hora, minuto] = horaPart.slice(0, 5).split(":");

        const horarioFim = new Date(ano, mes - 1, dia, Number(hora) + 1, minuto);
        const agora = new Date();

        if (agora > horarioFim) {
          return "realizado";
        }
      }
    }

    return "agendado";
  }

  const agendamentosFiltrados = useMemo(() => {
    return agendamentos.filter((ag) => {
      const statusReal = obterStatusReal(ag);
      const ativo = statusReal === "agendado" || statusReal === "pendente_confirmacao";

      if (filtroStatus === "agendado" && !ativo) return false;
      if (filtroStatus === "realizado" && statusReal !== "realizado") return false;
      if (filtroStatus === "cancelado" && statusReal !== "cancelado") return false;

      if (filtroDataBusca) {
        if (!ag.agendado_para || !ag.agendado_para.startsWith(filtroDataBusca)) {
          return false;
        }
      }

      return true;
    });
  }, [agendamentos, filtroStatus, filtroDataBusca]);

  const nomesSecoes = {
    home: "PAINEL DO PROFISSIONAL",
    agenda: "MEUS HORÁRIOS & PLANTÃO",
    agendados: "CONSULTAS AGENDADAS",
    feed: "FEED DA COMUNIDADE",
    perfil: "MEU PERFIL"
  };

  return (
    <div style={s.container}>
      {chamadaRecebida && (
        <div style={s.modalOverlay}>
          <div style={s.modalBox}>
            <div style={s.pulseDot} />
            <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", color: "#0f172a" }}>Nova Chamada Imediata</h3>
            <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#475569" }}>
              O aluno <strong>{chamadaRecebida.aluno_nome}</strong> solicita atendimento imediato sobre: <strong>{chamadaRecebida.assunto}</strong>.
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => responderChamada("aceito")} style={s.btnAceitar}>Aceitar e Entrar</button>
              <button onClick={() => responderChamada("recusado")} style={s.btnRecusar}>Recusar</button>
            </div>
          </div>
        </div>
      )}

      {consultaParaCancelar && (
        <div style={s.modalOverlay}>
          <div style={s.modalBox}>
            <h3 style={{ margin: "0 0 8px 0", color: "#0f172a", fontSize: "16px", fontWeight: "700" }}>Cancelar Consulta</h3>
            <p style={{ margin: "0 0 14px 0", fontSize: "13px", color: "#64748b", lineHeight: "1.4" }}>
              Informe o motivo do cancelamento para o aluno <strong style={{ color: "#0f172a" }}>{consultaParaCancelar.aluno?.nome_completo}</strong>:
            </p>

            <form onSubmit={confirmarCancelamentoProfissional} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <textarea
                  placeholder="Escreva a justificativa..."
                  value={justificativa}
                  onChange={(e) => setJustificativa(e.target.value)}
                  style={s.textarea}
                  rows={3}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setConsultaParaCancelar(null);
                    setJustificativa("");
                  }}
                  style={s.btnCancelarModal}
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={salvandoCancelamento}
                  style={s.btnConfirmarCancelamento}
                >
                  {salvandoCancelamento ? "Cancelando..." : "Confirmar Cancelamento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MENU LATERAL RETRÁTIL */}
      <aside style={{ ...s.sidebar, width: menuExpandido ? "260px" : "80px" }}>
        <div style={s.sidebarTop}>
          <div style={s.brandRow}>
            {menuExpandido && (
              <div style={s.brandArea}>
                <img src={logo} alt="Libe Logo" style={s.logoImg} />
                <span style={s.brandText}>Libe</span>
              </div>
            )}
            <button 
              onClick={() => setMenuExpandido(!menuExpandido)} 
              style={s.toggleBtn}
              title={menuExpandido ? "Recolher menu" : "Expandir menu"}
            >
              <MenuToggleIcon />
            </button>
          </div>

          <nav style={s.navMenu}>
            <BotaoMenu 
              ativo={abaAtiva === "home"} 
              onClick={() => setAbaAtiva("home")} 
              icon={<UsersIcon />} 
              texto="Início (Home)" 
              expandido={menuExpandido} 
            />
            <BotaoMenu 
              ativo={abaAtiva === "agenda"} 
              onClick={() => setAbaAtiva("agenda")} 
              icon={<CalendarIcon />} 
              texto="Meus Horários & Plantão" 
              expandido={menuExpandido} 
            />
            <BotaoMenu 
              ativo={abaAtiva === "agendados"} 
              onClick={() => setAbaAtiva("agendados")} 
              icon={<ClipboardIcon />} 
              texto="Consultas Agendadas" 
              expandido={menuExpandido} 
            />
            <BotaoMenu 
              ativo={abaAtiva === "feed"} 
              onClick={() => setAbaAtiva("feed")} 
              icon={<ChatIcon />} 
              texto="Feed da Comunidade" 
              expandido={menuExpandido} 
            />
          </nav>
        </div>
      </aside>

      {/* ÁREA DIREITA (CABEÇOTE + CONTEÚDO) */}
      <div style={s.wrapperMain}>
        <header style={s.topbar}>
          <h1 style={s.sectionTitle}>{nomesSecoes[abaAtiva] || "PAINEL"}</h1>

          <div style={s.userWrapper} ref={dropdownRef}>
            <div style={s.userProfileArea} onClick={() => setMenuPerfilAberto(!menuPerfilAberto)}>
              <div style={s.userInfoText}>
                <span style={s.userName}>{perfilProfissional.nome}</span>
                <span style={s.userRole}>Profissional</span>
              </div>
              <div style={s.topAvatarContainer}>
                {perfilProfissional.avatar_url ? (
                  <img src={perfilProfissional.avatar_url} alt="Perfil" style={s.topAvatarImg} />
                ) : (
                  <div style={s.topAvatarFallback}>
                    <svg width="18" height="18" fill="#64748b" viewBox="0 0 24 24">
                      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                    </svg>
                  </div>
                )}
              </div>
              <ChevronDown />
            </div>

            {menuPerfilAberto && (
              <div style={s.dropdownMenu}>
                <div style={s.dropdownHeader}>
                  <p style={s.dropdownName}>{perfilProfissional.nome.toUpperCase()}</p>
                  <p style={s.dropdownEmail}>{perfilProfissional.email}</p>
                </div>

                <div style={s.dropdownDivider} />

                <button 
                  style={s.dropdownItem} 
                  onClick={() => { setAbaAtiva("perfil"); setMenuPerfilAberto(false); }}
                >
                  <SettingsIcon />
                  Minhas configurações
                </button>

                <div style={s.dropdownDivider} />

                {aoSair && (
                  <button 
                    style={{ ...s.dropdownItem, color: "#ef4444" }} 
                    onClick={() => { setMenuPerfilAberto(false); aoSair(); }}
                  >
                    <LogoutIcon />
                    Sair
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        {/* CONTEÚDO PRINCIPAL */}
        <main style={s.main}>
          {abaAtiva === "home" && <HomeProfissional user={{ name: perfilProfissional.nome }} />}

          {abaAtiva === "agenda" && (
            <div style={s.wrapperContent}>
              <div style={{ marginBottom: "24px" }}>
                <h2 style={s.tituloPrincipal}>Gestão de Agenda e Plantão</h2>
                <p style={s.sub}>Organize seus horários de atendimento e configure sua disponibilidade para o plantão.</p>
              </div>

              {/* CARD DE PLANTÃO CLEAN */}
              <div style={s.cardClean}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
                  <div>
                    <h3 style={{ margin: "0 0 2px 0", fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>Plantão IntérpreteJá</h3>
                    <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                      Disponibilidade para chamadas imediatas de alunos.
                    </p>
                  </div>
                  <label style={s.switchLabel}>
                    <input
                      type="checkbox"
                      checked={perfilProfissional.aceita_chamada_imediata}
                      onChange={(e) => {
                        salvarConfigPlantao(e.target.checked, perfilProfissional.horario_inicio_plantao, perfilProfissional.horario_fim_plantao);
                      }}
                      style={{ width: "15px", height: "15px", cursor: "pointer", accentColor: "#2563eb" }}
                    />
                    <span style={{ fontWeight: "600", fontSize: "13px", color: perfilProfissional.aceita_chamada_imediata ? "#16a34a" : "#64748b" }}>
                      {perfilProfissional.aceita_chamada_imediata ? "Ativo" : "Desligado"}
                    </span>
                  </label>
                </div>

                <div style={{ marginTop: "14px", paddingTop: "14px", borderTop: "1px solid #f1f5f9", display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: "#475569" }}>Início:</span>
                    <input
                      type="time"
                      value={perfilProfissional.horario_inicio_plantao}
                      onChange={(e) => setPerfilProfissional(prev => ({ ...prev, horario_inicio_plantao: e.target.value }))}
                      style={s.inputTime}
                    />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: "#475569" }}>Fim:</span>
                    <input
                      type="time"
                      value={perfilProfissional.horario_fim_plantao}
                      onChange={(e) => setPerfilProfissional(prev => ({ ...prev, horario_fim_plantao: e.target.value }))}
                      style={s.inputTime}
                    />
                  </div>
                  <button
                    onClick={() => salvarConfigPlantao(perfilProfissional.aceita_chamada_imediata, perfilProfissional.horario_inicio_plantao, perfilProfissional.horario_fim_plantao)}
                    style={s.btnSecundario}
                  >
                    Salvar Horários
                  </button>
                </div>
              </div>

              {erro && <div style={s.erroBox}>{erro}</div>}
              {sucesso && <div style={s.sucessoBox}>{sucesso}</div>}

              {/* GRID PRINCIPAL */}
              <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "20px", alignItems: "start" }}>
                
                {/* FORMULÁRIO DE ADICIONAR */}
                <div style={s.cardClean}>
                  <h3 style={s.boxTitle}>Novo Horário</h3>
                  <form onSubmit={handleCriarSlot} style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px" }}>
                    <div>
                      <label style={s.label}>Data</label>
                      <input
                        type="date"
                        min={hojeString}
                        max={maxDataString}
                        value={dataSelecionada}
                        onChange={(e) => setDataSelecionada(e.target.value)}
                        required
                        style={s.input}
                      />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <label style={s.label}>Início</label>
                        <input type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} required style={s.input} />
                      </div>
                      <div>
                        <label style={s.label}>Fim</label>
                        <input type="time" value={horaFim} onChange={(e) => setHoraFim(e.target.value)} required style={s.input} />
                      </div>
                    </div>

                    <div>
                      <label style={s.label}>Tipo de Atendimento</label>
                      <select 
                        value={tipoAtendimento} 
                        onChange={(e) => setTipoAtendimento(e.target.value)} 
                        style={s.input}
                      >
                        <option value="social">Social (Gratuito)</option>
                        <option value="pago">Particular (Pago)</option>
                      </select>
                    </div>

                    {tipoAtendimento === "pago" && (
                      <div>
                        <label style={s.label}>Valor (R$)</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          min="1" 
                          value={valorConsulta} 
                          onChange={(e) => setValorConsulta(e.target.value)} 
                          placeholder="80.00"
                          required 
                          style={s.input} 
                        />
                      </div>
                    )}

                    <button type="submit" style={s.btnPrimary}>Adicionar à Agenda</button>
                  </form>
                </div>

                {/* LISTA DE HORÁRIOS REGISTRADOS */}
                <div style={s.cardClean}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
                    <h3 style={{ ...s.boxTitle, margin: 0 }}>Horários Cadastrados</h3>
                    
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ fontSize: "12px", color: "#64748b", fontWeight: "500" }}>Mês:</span>
                      <input
                        type="month"
                        value={mesFiltro}
                        onChange={(e) => setMesFiltro(e.target.value)}
                        style={s.inputMonth}
                      />
                    </div>
                  </div>

                  {carregandoAgenda ? (
                    <p style={s.textMuted}>Carregando agenda...</p>
                  ) : slotsFiltradosPorMes.length === 0 ? (
                    <p style={s.textMuted}>Nenhum horário cadastrado para este mês.</p>
                  ) : (
                    <>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {slotsPaginados.map((slot) => {
                          const statusSlot = slot.status ? slot.status.toLowerCase() : "disponivel";
                          const tipoSlot = slot.tipo || "social";
                          const valorSlot = slot.valor || 0;

                          return (
                            <div key={slot.id} style={s.slotItemClean}>
                              <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                                <span style={{ fontSize: "13px", fontWeight: "600", color: "#0f172a" }}>
                                  {slot.data.split("-").reverse().join("/")} &bull; {slot.horario_inicio.slice(0, 5)} às {slot.horario_fim.slice(0, 5)}
                                </span>
                                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                                  <span style={{
                                    fontSize: "11px",
                                    fontWeight: "500",
                                    color: statusSlot === "disponivel" ? "#047857" : statusSlot === "ocupado" ? "#1d4ed8" : "#b45309"
                                  }}>
                                    {statusSlot === "disponivel" ? "Disponível" : statusSlot === "ocupado" ? "Ocupado" : "Fechado"}
                                  </span>
                                  <span style={{ color: "#cbd5e1" }}>&middot;</span>
                                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "500" }}>
                                    {tipoSlot === "pago" ? `Particular (R$ ${Number(valorSlot).toFixed(2)})` : "Social"}
                                  </span>
                                </div>
                              </div>

                              <div style={{ display: "flex", gap: "6px" }}>
                                {statusSlot === "disponivel" && (
                                  <button onClick={() => alterarStatusSlot(slot.id, "fechado")} style={s.btnAcaoCinza}>Fechar</button>
                                )}
                                {statusSlot === "fechado" && (
                                  <button onClick={() => alterarStatusSlot(slot.id, "disponivel")} style={s.btnAcaoCinza}>Abrir</button>
                                )}
                                <button onClick={() => apagarSlot(slot.id)} style={s.btnAcaoExcluir}>Excluir</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {totalPaginas > 1 && (
                        <div style={s.paginacaoContainer}>
                          <button
                            onClick={() => setPaginaAtual((prev) => Math.max(prev - 1, 1))}
                            disabled={paginaAtual === 1}
                            style={paginaAtual === 1 ? s.btnPaginaDisabled : s.btnPagina}
                          >
                            Anterior
                          </button>
                          <span style={s.infoPagina}>
                            {paginaAtual} de {totalPaginas}
                          </span>
                          <button
                            onClick={() => setPaginaAtual((prev) => Math.min(prev + 1, totalPaginas))}
                            disabled={paginaAtual === totalPaginas}
                            style={paginaAtual === totalPaginas ? s.btnPaginaDisabled : s.btnPagina}
                          >
                            Próxima
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* ABA DE CONSULTAS AGENDADAS */}
          {abaAtiva === "agendados" && (
            <div style={s.wrapperContent}>
              <div style={{ marginBottom: "20px" }}>
                <h2 style={s.tituloPrincipal}>Consultas Agendadas</h2>
                <p style={s.sub}>Acompanhe os horários reservados pelos alunos e acesse as salas.</p>
              </div>

              {/* BARRA DE FILTROS SUPERIOR */}
              <div style={s.filtroBar}>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  <button 
                    onClick={() => setFiltroStatus("todos")} 
                    style={filtroStatus === "todos" ? s.filtroBtnAtivo : s.filtroBtn}
                  >
                    Todas
                  </button>
                  <button 
                    onClick={() => setFiltroStatus("agendado")} 
                    style={filtroStatus === "agendado" ? s.filtroBtnAtivo : s.filtroBtn}
                  >
                    Agendadas
                  </button>
                  <button 
                    onClick={() => setFiltroStatus("realizado")} 
                    style={filtroStatus === "realizado" ? s.filtroBtnAtivo : s.filtroBtn}
                  >
                    Realizadas
                  </button>
                  <button 
                    onClick={() => setFiltroStatus("cancelado")} 
                    style={filtroStatus === "cancelado" ? s.filtroBtnAtivo : s.filtroBtn}
                  >
                    Canceladas
                  </button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "500", color: "#64748b" }}>Data:</span>
                  <input
                    type="date"
                    value={filtroDataBusca}
                    onChange={(e) => setFiltroDataBusca(e.target.value)}
                    style={s.inputDateFilter}
                  />
                  {filtroDataBusca && (
                    <button 
                      onClick={() => setFiltroDataBusca("")} 
                      style={s.btnLimparData}
                      title="Limpar data"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <div style={s.cardClean}>
                {carregandoAgenda ? (
                  <p style={s.textMuted}>Carregando agendamentos...</p>
                ) : agendamentosFiltrados.length === 0 ? (
                  <p style={s.textMuted}>Nenhuma consulta encontrada.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {agendamentosFiltrados.map((ag) => {
                      const dataFormatada = formatarDataHora(ag.agendado_para);
                      const alunoObj = ag.aluno || {};
                      const nomeAluno = alunoObj.nome_completo || "Aluno(a)";
                      const emailAluno = alunoObj.email || "—";
                      const telefoneAluno = alunoObj.telefone || null;

                      const statusReal = obterStatusReal(ag);
                      const ativo = statusReal === "agendado" || statusReal === "pendente_confirmacao";
                      const tipoConsulta = ag.tipo || "social";
                      const valorConsulta = ag.valor || 0;

                      return (
                        <div key={ag.id} style={s.agendadoItemClean}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", flexWrap: "wrap" }}>
                              <span style={{ fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>
                                {nomeAluno}
                              </span>
                              <span style={{
                                fontSize: "11px",
                                fontWeight: "600",
                                color: ativo ? "#1d4ed8" : statusReal === "cancelado" ? "#dc2626" : "#047857"
                              }}>
                                &bull; {ativo ? "Agendado" : statusReal.charAt(0).toUpperCase() + statusReal.slice(1)}
                              </span>
                              <span style={{ fontSize: "11px", color: "#64748b", backgroundColor: "#f1f5f9", padding: "1px 6px", borderRadius: "4px" }}>
                                {tipoConsulta === "pago" ? `Particular (R$ ${Number(valorConsulta).toFixed(2)})` : "Social"}
                              </span>
                            </div>

                            <p style={{ margin: "2px 0", fontSize: "12px", color: "#475569" }}>
                              ✉️ {emailAluno} {telefoneAluno ? ` | 📞 ${telefoneAluno}` : ""}
                            </p>

                            <p style={{ margin: "4px 0 2px 0", fontSize: "13px", color: "#334155" }}>
                              <strong>Assunto:</strong> {ag.assunto}
                            </p>
                            <p style={{ margin: "2px 0", fontSize: "12px", color: "#64748b" }}>
                              <strong>Horário:</strong> {dataFormatada}
                            </p>

                            {statusReal === "cancelado" && ag.justificativa_cancelamento && (
                              <p style={{ margin: "6px 0 0", fontSize: "12px", color: "#b91c1c", backgroundColor: "#fef2f2", padding: "6px 10px", borderRadius: "6px", border: "1px solid #fecaca" }}>
                                <strong>Motivo do cancelamento:</strong> {ag.justificativa_cancelamento}
                              </p>
                            )}
                          </div>

                          <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end" }}>
                            {ativo && (
                              <>
                                {ag.room_url && (
                                  <button
                                    onClick={() => window.open(ag.room_url, "_blank")}
                                    style={s.btnEntrarSala}
                                  >
                                    Entrar na Chamada
                                  </button>
                                )}
                                <button
                                  onClick={() => setConsultaParaCancelar(ag)}
                                  style={s.btnCancelarProf}
                                >
                                  Cancelar
                                </button>
                              </>
                            )}
                            {!ativo && (
                              <span style={{ fontSize: "12px", color: "#94a3b8", fontStyle: "italic" }}>
                                {statusReal === "realizado" ? "Finalizado" : "Cancelado"}
                              </span>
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

          {abaAtiva === "feed" && <Feed />}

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
                setPerfilProfissional((prev) => ({ ...prev, avatar_url: novaUrl }));
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function BotaoMenu({ ativo, onClick, icon, texto, expandido }) {
  return (
    <button 
      style={ativo ? s.navButtonActive : s.navButton} 
      onClick={onClick}
      title={!expandido ? texto : ""}
    >
      <span style={s.icon}>{icon}</span>
      {expandido && <span style={s.navText}>{texto}</span>}
    </button>
  );
}

const s = {
  container: { display: "flex", minHeight: "100vh", backgroundColor: "#f8fafc", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
  
  sidebar: { backgroundColor: "#1e3a8a", color: "#fff", display: "flex", flexDirection: "column", padding: "20px 12px", boxSizing: "border-box", flexShrink: 0, transition: "width 0.25s ease", height: "100vh", position: "sticky", top: 0, zIndex: 10 },
  sidebarTop: { display: "flex", flexDirection: "column", gap: "20px", flex: 1 },
  brandRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px", minHeight: "40px" },
  brandArea: { display: "flex", alignItems: "center", gap: "10px" },
  logoImg: { width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,255,255,0.2)" },
  brandText: { fontSize: "17px", fontWeight: "700", color: "#fff", letterSpacing: "0.3px" },
  toggleBtn: { background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", width: "32px", height: "32px", borderRadius: "6px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
  
  navMenu: { display: "flex", flexDirection: "column", gap: "4px" },
  navButton: { background: "transparent", border: "none", color: "#cbd5e1", padding: "10px 12px", textAlign: "left", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "500", display: "flex", alignItems: "center", gap: "10px", width: "100%", whiteSpace: "nowrap", overflow: "hidden" },
  navButtonActive: { background: "#2563eb", border: "none", color: "#fff", padding: "10px 12px", textAlign: "left", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "10px", width: "100%", whiteSpace: "nowrap", overflow: "hidden" },
  icon: { display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  navText: { overflow: "hidden", textOverflow: "ellipsis" },

  wrapperMain: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0, height: "100vh", overflowY: "auto" },
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 32px", background: "#ffffff", borderBottom: "1px solid #e2e8f0", position: "sticky", top: 0, zIndex: 99 },
  sectionTitle: { fontSize: "13px", fontWeight: "700", color: "#0f172a", letterSpacing: "0.5px", margin: 0 },

  userWrapper: { position: "relative" },
  userProfileArea: { display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", padding: "4px 8px", borderRadius: "6px" },
  userInfoText: { display: "flex", flexDirection: "column", alignItems: "flex-end" },
  userName: { fontSize: "13px", fontWeight: "700", color: "#0f172a" },
  userRole: { fontSize: "11px", color: "#64748b" },
  topAvatarContainer: { width: "32px", height: "32px", borderRadius: "50%", overflow: "hidden", backgroundColor: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #cbd5e1", flexShrink: 0 },
  topAvatarImg: { width: "100%", height: "100%", objectFit: "cover" },
  topAvatarFallback: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" },

  dropdownMenu: { position: "absolute", right: 0, top: "calc(100% + 8px)", width: "240px", background: "#ffffff", borderRadius: "8px", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)", border: "1px solid #e2e8f0", padding: "8px 0", zIndex: 1000 },
  dropdownHeader: { padding: "4px 14px 8px 14px" },
  dropdownName: { fontSize: "12px", fontWeight: "700", color: "#334155", margin: "0 0 2px 0", wordBreak: "break-all" },
  dropdownEmail: { fontSize: "11px", color: "#64748b", margin: 0, wordBreak: "break-all" },
  dropdownDivider: { height: "1px", backgroundColor: "#f1f5f9", margin: "4px 0" },
  dropdownItem: { width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: "8px 14px", background: "transparent", border: "none", color: "#334155", fontSize: "13px", fontWeight: "500", cursor: "pointer", textAlign: "left" },

  modalOverlay: { position: "fixed", inset: 0, backgroundColor: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(1px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 },
  modalBox: { backgroundColor: "#fff", padding: "24px", borderRadius: "12px", width: "380px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)", border: "1px solid #e2e8f0" },
  pulseDot: { width: "10px", height: "10px", backgroundColor: "#2563eb", borderRadius: "50%", margin: "0 auto 10px" },
  btnAceitar: { flex: 1, padding: "8px", backgroundColor: "#16a34a", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  btnRecusar: { flex: 1, padding: "8px", backgroundColor: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  
  main: { padding: "28px 40px", boxSizing: "border-box", flex: 1, overflowY: "auto" },
  wrapperContent: { maxWidth: "1050px", margin: "0 auto" },
  tituloPrincipal: { fontSize: "20px", fontWeight: "700", color: "#0f172a", margin: "0 0 2px 0", letterSpacing: "-0.3px" },
  sub: { fontSize: "13px", color: "#64748b", margin: 0 },

  filtroBar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px", background: "#ffffff", padding: "12px 16px", borderRadius: "10px", border: "1px solid #e2e8f0" },
  filtroBtn: { padding: "6px 12px", backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "6px", color: "#475569", fontWeight: "600", fontSize: "12px", cursor: "pointer" },
  filtroBtnAtivo: { padding: "6px 12px", backgroundColor: "#2563eb", border: "1px solid #2563eb", borderRadius: "6px", color: "#ffffff", fontWeight: "600", fontSize: "12px", cursor: "pointer" },
  inputDateFilter: { padding: "5px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12px", outline: "none", backgroundColor: "#fff", cursor: "pointer" },
  btnLimparData: { background: "#ef4444", color: "#fff", border: "none", borderRadius: "50%", width: "18px", height: "18px", fontSize: "10px", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },

  cardClean: { backgroundColor: "#ffffff", borderRadius: "10px", border: "1px solid #e2e8f0", padding: "20px", boxShadow: "0 1px 2px rgba(0,0,0,0.01)", marginBottom: "20px" },
  switchLabel: { display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" },
  inputTime: { padding: "5px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12px", outline: "none", backgroundColor: "#fff" },
  btnSalvarPlantao: { padding: "6px 12px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: "600", cursor: "pointer" },
  
  boxTitle: { fontSize: "14px", fontWeight: "700", color: "#0f172a", letterSpacing: "-0.2px" },
  label: { display: "block", fontSize: "12px", fontWeight: "600", marginBottom: "4px", color: "#475569" },
  input: { width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", outline: "none", backgroundColor: "#fff", boxSizing: "border-box" },
  inputMonth: { padding: "5px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12px", outline: "none", backgroundColor: "#fff", cursor: "pointer" },
  btnPrimary: { width: "100%", padding: "9px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "13px" },
  btnSecundario: { padding: "6px 12px", backgroundColor: "#f1f5f9", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", fontWeight: "600", cursor: "pointer" },
  
  slotItemClean: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", border: "1px solid #f1f5f9", borderRadius: "8px", backgroundColor: "#fafafa", gap: "10px" },
  
  btnAcaoCinza: { padding: "5px 10px", backgroundColor: "#ffffff", border: "1px solid #cbd5e1", color: "#334155", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600" },
  btnAcaoExcluir: { padding: "5px 10px", backgroundColor: "#ffffff", border: "1px solid #fecaca", color: "#dc2626", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600" },
  
  agendadoItemClean: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px", border: "1px solid #f1f5f9", borderRadius: "8px", backgroundColor: "#fafafa", gap: "12px", flexWrap: "wrap" },
  btnEntrarSala: { padding: "6px 12px", backgroundColor: "#16a34a", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "600", fontSize: "12px", cursor: "pointer" },
  btnCancelarProf: { padding: "6px 12px", backgroundColor: "transparent", border: "1px solid #fecaca", color: "#dc2626", borderRadius: "6px", fontWeight: "600", fontSize: "12px", cursor: "pointer" },
  
  textarea: { width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", resize: "vertical", boxSizing: "border-box", outline: "none", fontFamily: "inherit" },
  btnCancelarModal: { flex: 1, padding: "8px", backgroundColor: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  btnConfirmarCancelamento: { flex: 1, padding: "8px", backgroundColor: "#dc2626", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  
  paginacaoContainer: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "16px", paddingTop: "10px", borderTop: "1px solid #f1f5f9" },
  btnPagina: { padding: "6px 12px", backgroundColor: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", color: "#334155", fontWeight: "600", fontSize: "12px", cursor: "pointer" },
  btnPaginaDisabled: { padding: "6px 12px", backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "6px", color: "#94a3b8", fontWeight: "600", fontSize: "12px", cursor: "not-allowed" },
  infoPagina: { fontSize: "12px", color: "#64748b" },

  textMuted: { textAlign: "center", color: "#64748b", padding: "20px", fontSize: "13px" },
  erroBox: { color: "#991b1b", backgroundColor: "#fef2f2", border: "1px solid #fecaca", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "12px" },
  sucessoBox: { color: "#15803d", backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "12px" }
};