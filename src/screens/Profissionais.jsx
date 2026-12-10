import { useEffect, useState } from "react";
import logoLibe from "../assets/LIBELOGO.png";
import { supabase } from "../services/supabase";
import { rotulo } from "../utils/especialidades";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 
  import.meta.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY
);

export default function AgendarConsulta({ user }) {
  const [profissionais, setProfissionais] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroNome, setFiltroNome] = useState("");
  const [filtroEspecialidade, setFiltroEspecialidade] = useState("");

  const [profissionalSelecionado, setProfissionalSelecionado] = useState(null);
  const [slotsDisponiveis, setSlotsDisponiveis] = useState([]);
  const [carregandoSlots, setCarregandoSlots] = useState(false);
  const [assunto, setAssunto] = useState("");
  const [processandoPagamento, setProcessandoPagamento] = useState(false);

  const hojeDataString = new Date().toISOString().split("T")[0];
  const agoraHoraMinuto = new Date().toTimeString().slice(0, 5);

  useEffect(() => {
    async function carregarProfissionais() {
      try {
        // Busca direta na tabela profiles já incluindo a bio
        const { data, error } = await supabase
          .from("profiles")
          .select("id, nome_completo, especialidade, avatar_url, foto_url, tipo, bio")
          .eq("tipo", "profissional");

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
      const { data: slotsData, error: errSlots } = await supabase
        .from("agendas")
        .select("*")
        .eq("profissional_id", prof.id)
        .gte("data", hojeDataString)
        .order("data", { ascending: true })
        .order("horario_inicio", { ascending: true });

      if (errSlots) throw errSlots;

      const { data: agendamentosData, error: errAgend } = await supabase
        .from("agendamentos")
        .select("agendado_para, status, cancelado_por")
        .eq("profissional_id", prof.id);

      if (errAgend) throw errAgend;

      const ocupadosOuCanceladosProfSet = new Set();
      (agendamentosData || []).forEach((ag) => {
        if (ag.agendado_para) {
          if (["agendado", "pendente_confirmacao"].includes(ag.status) || ag.cancelado_por === "profissional") {
            ocupadosOuCanceladosProfSet.add(ag.agendado_para.slice(0, 16));
          }
        }
      });

      const apenasLivres = (slotsData || []).filter((slot) => {
        const statusBancoOk = slot.status && slot.status.toLowerCase().trim() === "disponivel";
        const chaveSlot = `${slot.data}T${slot.horario_inicio}`.slice(0, 16);
        const bloqueado = ocupadosOuCanceladosProfSet.has(chaveSlot);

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

    const ehPago = slot.tipo === "pago" && Number(slot.valor) > 0;
    const mensagemConfirmacao = ehPago
      ? `Este atendimento é PARTICULAR no valor de R$ ${Number(slot.valor).toFixed(2)}. Deseja prosseguir para o pagamento com Stripe?`
      : `Confirmar agendamento SOCIAL (Gratuito) para o dia ${slot.data.split("-").reverse().join("/")} das ${slot.horario_inicio.slice(0, 5)} às ${slot.horario_fim.slice(0, 5)}?`;

    if (!window.confirm(mensagemConfirmacao)) {
      return;
    }

    try {
      setProcessandoPagamento(true);

      if (ehPago) {
        const stripe = await stripePromise;
        if (!stripe) throw new Error("O Stripe não pôde ser inicializado.");
        alert(`[Sandbox Stripe]\nPagamento de R$ ${Number(slot.valor).toFixed(2)} aprovado com sucesso! Concluindo agendamento...`);
      }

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
          tipo: slot.tipo || "social",
          valor: slot.valor || 0,
        });

      if (erroAgendamento) throw erroAgendamento;

      await supabase
        .from("agendas")
        .update({ status: "ocupado" })
        .eq("id", slot.id);

      alert(ehPago ? "Pagamento aprovado e consulta agendada!" : "Consulta social agendada com sucesso!");
      setSlotsDisponiveis((prev) => prev.filter((s) => s.id !== slot.id));
      setAssunto("");
      setProfissionalSelecionado(null);
    } catch (err) {
      alert("Erro ao realizar agendamento: " + err.message);
    } finally {
      setProcessandoPagamento(false);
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
          {/* Cabeçalho com a LIBELOGO (fundo azul, pois a logo é branca) */}
          <div style={s.banner}>
            <img src={logoLibe} alt="Libe" style={s.bannerLogo} />
            <div>
              <h2 style={s.bannerTitle}>Agendar Consulta</h2>
              <p style={s.bannerSub}>Escolha um especialista para verificar os horários disponíveis e agendar.</p>
            </div>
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
            <p style={s.centerText}>Carregando profissionais...</p>
          ) : profissionaisFiltrados.length === 0 ? (
            <p style={s.centerText}>Nenhum profissional encontrado.</p>
          ) : (
            <div style={s.grid}>
              {profissionaisFiltrados.map((p) => (
                <div key={p.id} style={s.cardProfissional} onClick={() => selecionarProfissional(p)}>
                  <img
                    src={p.avatar_url || p.foto_url || "https://via.placeholder.com/70"}
                    alt={p.nome_completo}
                    style={s.avatar}
                  />
                  <div style={{ flex: 1 }}>
                    <h3 style={s.profNome}>{p.nome_completo}</h3>
                    <span style={s.badgeEsp}>{rotulo(p.especialidade) || p.especialidade || "Geral"}</span>
                    {p.bio && (
                      <p style={s.bioTextoLista}>
                        {p.bio.length > 110 ? `${p.bio.substring(0, 110)}...` : p.bio}
                      </p>
                    )}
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
            Voltar para lista
          </button>

          <div style={s.headerProfSelecionado}>
            <img
              src={profissionalSelecionado.avatar_url || profissionalSelecionado.foto_url || "https://via.placeholder.com/80"}
              alt={profissionalSelecionado.nome_completo}
              style={s.avatarGrande}
            />
            <div style={{ flex: 1 }}>
              <h2 style={{ margin: "0 0 2px 0", color: "#0f172a", fontSize: "18px" }}>{profissionalSelecionado.nome_completo}</h2>
              <p style={{ margin: "0 0 8px 0", color: "#2563eb", fontSize: "13px", fontWeight: "600" }}>
                {rotulo(profissionalSelecionado.especialidade) || profissionalSelecionado.especialidade}
              </p>
              {profissionalSelecionado.bio && (
                <p style={{ margin: 0, color: "#475569", fontSize: "13px", lineHeight: "1.4" }}>
                  {profissionalSelecionado.bio}
                </p>
              )}
            </div>
          </div>

          <div style={s.formBox}>
            <label style={s.label}>Assunto ou motivo da consulta</label>
            <input
              type="text"
              placeholder="Ex: Dúvida sobre termos técnicos, atendimento de suporte, etc."
              value={assunto}
              onChange={(e) => setAssunto(e.target.value)}
              style={s.inputFull}
            />
          </div>

          <h3 style={{ fontSize: "15px", color: "#0f172a", marginBottom: "14px", fontWeight: "700" }}>Horários Disponíveis</h3>

          {carregandoSlots ? (
            <p style={s.centerText}>Carregando horários...</p>
          ) : slotsDisponiveis.length === 0 ? (
            <div style={s.avisoVazio}>
              <p style={{ margin: 0, fontWeight: "600", color: "#b45309" }}>Este profissional não possui horários livres no momento.</p>
            </div>
          ) : (
            <div style={s.gridSlots}>
              {slotsDisponiveis.map((slot) => {
                const ehPago = slot.tipo === "pago" && Number(slot.valor) > 0;
                return (
                  <div key={slot.id} style={s.slotCard}>
                    <div style={{ marginBottom: "12px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "700", color: "#0f172a" }}>
                        {slot.data ? slot.data.split("-").reverse().join("/") : ""}
                      </span>
                      <p style={{ margin: "3px 0 6px 0", fontSize: "12px", color: "#475569" }}>
                        {slot.horario_inicio ? slot.horario_inicio.slice(0, 5) : ""} às {slot.horario_fim ? slot.horario_fim.slice(0, 5) : ""}
                      </p>
                      <span style={{
                        fontSize: "11px",
                        fontWeight: "600",
                        color: ehPago ? "#1d4ed8" : "#047857"
                      }}>
                        {ehPago ? `Particular (R$ ${Number(slot.valor).toFixed(2)})` : "Social (Gratuito)"}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleAgendar(slot)} 
                      disabled={processandoPagamento}
                      style={s.btnAgendar}
                    >
                      {processandoPagamento ? "Processando..." : ehPago ? "Pagar e Agendar" : "Agendar Horário"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  wrapper: { maxWidth: "900px", margin: "0 auto" },
  banner: { display: "flex", alignItems: "center", gap: "18px", backgroundColor: "#1e3a8a", padding: "16px 22px", borderRadius: "10px", marginBottom: "20px" },
  bannerLogo: { height: "44px", width: "auto", objectFit: "contain", flexShrink: 0 },
  bannerTitle: { fontSize: "20px", fontWeight: "700", color: "#ffffff", margin: "0 0 2px 0" },
  bannerSub: { fontSize: "13px", color: "#bfdbfe", margin: 0 },
  filterBar: { display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" },
  input: { flex: 1, minWidth: "200px", padding: "8px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", outline: "none", backgroundColor: "#fff" },
  inputFull: { width: "100%", padding: "8px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", outline: "none", backgroundColor: "#fff", boxSizing: "border-box", marginTop: "4px" },
  select: { padding: "8px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", outline: "none", backgroundColor: "#fff", cursor: "pointer" },
  grid: { display: "flex", flexDirection: "column", gap: "10px" },
  cardProfissional: { display: "flex", alignItems: "flex-start", gap: "14px", backgroundColor: "#fff", padding: "14px 18px", borderRadius: "10px", border: "1px solid #e2e8f0", cursor: "pointer" },
  avatar: { width: "50px", height: "50px", borderRadius: "50%", objectFit: "cover", flexShrink: 0 },
  profNome: { fontSize: "15px", fontWeight: "700", color: "#0f172a", margin: "0 0 2px 0" },
  badgeEsp: { backgroundColor: "#f1f5f9", color: "#334155", padding: "2px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: "600", display: "inline-block", marginBottom: "6px" },
  bioTextoLista: { fontSize: "12px", color: "#64748b", margin: 0, lineHeight: "1.3" },
  btnVerHorarios: { padding: "6px 12px", backgroundColor: "#f8fafc", color: "#2563eb", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: "600", fontSize: "12px", cursor: "pointer" },
  btnVoltar: { display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 12px", backgroundColor: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", color: "#334155", fontWeight: "600", cursor: "pointer", marginBottom: "16px", fontSize: "12px" },
  headerProfSelecionado: { display: "flex", alignItems: "flex-start", gap: "16px", backgroundColor: "#fff", padding: "18px", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "20px" },
  avatarGrande: { width: "60px", height: "60px", borderRadius: "50%", objectFit: "cover", flexShrink: 0 },
  formBox: { backgroundColor: "#fff", padding: "16px 18px", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "20px" },
  label: { display: "block", fontSize: "12px", fontWeight: "600", color: "#475569" },
  gridSlots: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px" },
  slotCard: { backgroundColor: "#fff", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", justifyContent: "space-between" },
  btnAgendar: { width: "100%", padding: "7px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "600", fontSize: "12px", cursor: "pointer" },
  avisoVazio: { backgroundColor: "#fffbeb", border: "1px solid #fde68a", padding: "14px", borderRadius: "8px", textAlign: "center" },
  centerText: { textAlign: "center", color: "#64748b", padding: "24px", fontSize: "13px" }
};