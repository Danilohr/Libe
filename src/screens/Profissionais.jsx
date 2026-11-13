import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { rotulo } from "../utils/especialidades";

export default function AgendarConsulta({ user }) {
  const [profissionais, setProfissionais] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroNome, setFiltroNome] = useState("");
  const [filtroEspecialidade, setFiltroEspecialidade] = useState("");

  const [profissionalSelecionado, setProfissionalSelecionado] = useState(null);
  const [slotsDisponiveis, setSlotsDisponiveis] = useState([]);
  const [carregandoSlots, setCarregandoSlots] = useState(false);
  const [assunto, setAssunto] = useState("");

  const hojeDataString = new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"
  const agoraHoraMinuto = new Date().toTimeString().slice(0, 5); // "HH:MM"

  useEffect(() => {
    async function carregarProfissionais() {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, nome_completo, especialidade, avatar_url, foto_url")
          .eq("tipo", "profissional")
          .eq("status", "aprovado");

        if (error) throw error;
        setProfissionais(data || []);
      } catch (err) {
        console.error("Erro ao carregar profissionais:", err);
      } finally {
        setCarregando(false);
      }
    }
    carregarProfissionais();
  }, []);

  const selecionarProfissional = async (prof) => {
    setProfissionalSelecionado(prof);
    setCarregandoSlots(true);

    try {
      // 1. Busca slots a partir de hoje
      const { data: slotsData, error: errSlots } = await supabase
        .from("agendas")
        .select("*")
        .eq("profissional_id", prof.id)
        .gte("data", hojeDataString)
        .order("data", { ascending: true })
        .order("horario_inicio", { ascending: true });

      if (errSlots) throw errSlots;

      // 2. Busca agendamentos (incluindo cancelados pelo profissional para bloqueio)
      const { data: agendamentosData, error: errAgend } = await supabase
        .from("agendamentos")
        .select("agendado_para, status, cancelado_por")
        .eq("profissional_id", prof.id);

      if (errAgend) throw errAgend;

      const ocupadosOuCanceladosProfSet = new Set();
      (agendamentosData || []).forEach((ag) => {
        if (ag.agendado_para) {
          // Se estiver agendado, pendente, ou cancelado pelo profissional, bloqueia o horário
          if (["agendado", "pendente_confirmacao"].includes(ag.status) || ag.cancelado_por === "profissional") {
            ocupadosOuCanceladosProfSet.add(ag.agendado_para.slice(0, 16));
          }
        }
      });

      // 3. Filtro rigoroso para o aluno
      const apenasLivres = (slotsData || []).filter((slot) => {
        // O status no banco DEVE ser estritamente 'disponivel' (exclui 'fechado' ou 'ocupado')
        const statusBancoOk = slot.status && slot.status.toLowerCase().trim() === "disponivel";
        
        const chaveSlot = `${slot.data}T${slot.horario_inicio}`.slice(0, 16);
        const bloqueado = ocupadosOuCanceladosProfSet.has(chaveSlot);

        // Bloqueia se for hoje e o horário já passou
        if (slot.data === hojeDataString) {
          const horaSlotInicio = slot.horario_inicio ? slot.horario_inicio.slice(0, 5) : "";
          if (horaSlotInicio <= agoraHoraMinuto) {
            return false;
          }
        }

        return statusBancoOk && !bloqueado;
      });

      setSlotsDisponiveis(apenasLivres);
    } catch (err) {
      console.error("Erro ao carregar horários:", err.message);
    } finally {
      setCarregandoSlots(false);
    }
  };

  const handleAgendar = async (slot) => {
    if (!assunto.trim()) {
      alert("Por favor, informe o assunto ou motivo da consulta antes de agendar.");
      return;
    }

    if (!window.confirm(`Confirmar agendamento para o dia ${slot.data.split("-").reverse().join("/")} das ${slot.horario_inicio.slice(0, 5)} às ${slot.horario_fim.slice(0, 5)}?`)) {
      return;
    }

    try {
      const linkUnico = `https://meet.jit.si/libe-consulta-${Date.now()}`;
      const timestampAgendamento = `${slot.data}T${slot.horario_inicio}`;

      const { error: erroAgendamento } = await supabase
        .from("agendamentos")
        .insert({
          aluno_id: user?.id,
          profissional_id: profissionalSelecionado.id,
          assunto: assunto,
          status: "agendado",
          room_url: linkUnico,
          agendado_para: timestampAgendamento,
        });

      if (erroAgendamento) throw erroAgendamento;

      await supabase
        .from("agendas")
        .update({ status: "ocupado" })
        .eq("id", slot.id);

      alert("Consulta agendada com sucesso!");
      setSlotsDisponiveis((prev) => prev.filter((s) => s.id !== slot.id));
      setAssunto("");
      setProfissionalSelecionado(null);
    } catch (err) {
      alert("Erro ao realizar agendamento: " + err.message);
    }
  };

  const profissionaisFiltrados = profissionais.filter((p) => {
    const nomeMatch = p.nome_completo?.toLowerCase().includes(filtroNome.toLowerCase());
    const espMatch = filtroEspecialidade ? p.especialidade === filtroEspecialidade : true;
    return nomeMatch && espMatch;
  });

  return (
    <div style={s.wrapper}>
      {!profissionalSelecionado ? (
        <div>
          <div style={{ marginBottom: "20px" }}>
            <h2 style={s.title}>Agendar Consulta com Especialista</h2>
            <p style={s.sub}>Escolha um profissional abaixo para ver os horários disponíveis e agendar atendimento.</p>
          </div>

          <div style={s.filterBar}>
            <input
              type="text"
              placeholder="Pesquisar por nome..."
              value={filtroNome}
              onChange={(e) => setFiltroNome(e.target.value)}
              style={s.input}
            />
            <select
              value={filtroEspecialidade}
              onChange={(e) => setFiltroEspecialidade(e.target.value)}
              style={s.select}
            >
              <option value="">Todas as Especialidades</option>
              <option value="saude">Fonoaudiólogo(a)</option>
              <option value="educacao">Professor(a) intérprete</option>
              <option value="juridico">Psicólogo(a)</option>
            </select>
          </div>

          {carregando ? (
            <p style={s.centerText}>A carregar profissionais...</p>
          ) : profissionaisFiltrados.length === 0 ? (
            <p style={s.centerText}>Nenhum profissional encontrado com esses filtros.</p>
          ) : (
            <div style={s.grid}>
              {profissionaisFiltrados.map((p) => (
                <div key={p.id} style={s.cardProfissional} onClick={() => selecionarProfissional(p)}>
                  <img
                    src={p.avatar_url || p.foto_url || "https://via.placeholder.com/80"}
                    alt={p.nome_completo}
                    style={s.avatar}
                  />
                  <div style={{ flex: 1 }}>
                    <h3 style={s.profNome}>{p.nome_completo}</h3>
                    <span style={s.badgeEsp}>{rotulo(p.especialidade) || p.especialidade || "Geral"}</span>
                  </div>
                  <button style={s.btnVerHorarios}>Ver Horários</button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          <button onClick={() => setProfissionalSelecionado(null)} style={s.btnVoltar}>
            Voltar para lista de profissionais
          </button>

          <div style={s.headerProfSelecionado}>
            <img
              src={profissionalSelecionado.avatar_url || profissionalSelecionado.foto_url || "https://via.placeholder.com/80"}
              alt={profissionalSelecionado.nome_completo}
              style={s.avatarGrande}
            />
            <div>
              <h2 style={{ margin: "0 0 4px 0", color: "#0f172a" }}>{profissionalSelecionado.nome_completo}</h2>
              <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
                {rotulo(profissionalSelecionado.especialidade) || profissionalSelecionado.especialidade}
              </p>
            </div>
          </div>

          <div style={s.formBox}>
            <label style={s.label}>Qual o assunto da consulta?</label>
            <input
              type="text"
              placeholder="Ex: Dúvida sobre termos médicos, aula de reforço, etc."
              value={assunto}
              onChange={(e) => setAssunto(e.target.value)}
              style={s.inputFull}
            />
          </div>

          <h3 style={{ fontSize: "16px", color: "#1e3a8a", marginBottom: "16px" }}>Horários Disponíveis</h3>

          {carregandoSlots ? (
            <p style={s.centerText}>A carregar horários livres...</p>
          ) : slotsDisponiveis.length === 0 ? (
            <div style={s.avisoVazio}>
              <p style={{ margin: 0, fontWeight: "600", color: "#b45309" }}>Este profissional não tem horários disponíveis no momento.</p>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#78350f" }}>Tente selecionar outro profissional.</p>
            </div>
          ) : (
            <div style={s.gridSlots}>
              {slotsDisponiveis.map((slot) => (
                <div key={slot.id} style={s.slotCard}>
                  <div style={{ marginBottom: "10px" }}>
                    <span style={{ fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>
                      📅 {slot.data ? slot.data.split("-").reverse().join("/") : ""}
                    </span>
                    <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#475569" }}>
                      ⏰ {slot.horario_inicio ? slot.horario_inicio.slice(0, 5) : ""} às {slot.horario_fim ? slot.horario_fim.slice(0, 5) : ""}
                    </p>
                  </div>
                  <button onClick={() => handleAgendar(slot)} style={s.btnAgendar}>
                    Agendar Horário
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  wrapper: { maxWidth: "900px", margin: "0 auto" },
  title: { fontSize: "22px", fontWeight: "700", color: "#0f172a", margin: "0 0 4px 0" },
  sub: { fontSize: "14px", color: "#64748b", margin: 0 },
  filterBar: { display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" },
  input: { flex: 1, minWidth: "220px", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none", backgroundColor: "#fff" },
  inputFull: { width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none", backgroundColor: "#fff", boxSizing: "border-box", marginTop: "6px" },
  select: { padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none", backgroundColor: "#fff", cursor: "pointer" },
  grid: { display: "flex", flexDirection: "column", gap: "12px" },
  cardProfissional: { display: "flex", alignItems: "center", gap: "16px", backgroundColor: "#fff", padding: "16px 20px", borderRadius: "12px", border: "1px solid #e2e8f0", cursor: "pointer", transition: "all 0.2s" },
  avatar: { width: "50px", height: "50px", borderRadius: "50%", objectFit: "cover" },
  profNome: { fontSize: "16px", fontWeight: "700", color: "#0f172a", margin: "0 0 4px 0" },
  badgeEsp: { backgroundColor: "#e0f2fe", color: "#0369a1", padding: "2px 8px", borderRadius: "10px", fontSize: "12px", fontWeight: "600" },
  btnVerHorarios: { padding: "8px 16px", backgroundColor: "#f1f5f9", color: "#2563eb", border: "none", borderRadius: "6px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  btnVoltar: { display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 16px", backgroundColor: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#334155", fontWeight: "600", cursor: "pointer", marginBottom: "20px", fontSize: "13px", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" },
  headerProfSelecionado: { display: "flex", alignItems: "center", gap: "16px", backgroundColor: "#fff", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "20px" },
  avatarGrande: { width: "64px", height: "64px", borderRadius: "50%", objectFit: "cover" },
  formBox: { backgroundColor: "#fff", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "24px" },
  label: { display: "block", fontSize: "13px", fontWeight: "600", color: "#334155" },
  gridSlots: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" },
  slotCard: { backgroundColor: "#fff", padding: "16px", borderRadius: "10px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", justifyContent: "space-between" },
  btnAgendar: { width: "100%", padding: "8px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  avisoVazio: { backgroundColor: "#fef3c7", border: "1px solid #fde68a", padding: "16px", borderRadius: "8px", textAlign: "center" },
  centerText: { textAlign: "center", color: "#64748b", padding: "32px" }
};