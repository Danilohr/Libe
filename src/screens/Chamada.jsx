import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import { ordenarPorNome, rotulo } from "../utils/especialidades";

const ASSUNTOS = ["Saúde", "Educação", "Outro"];

export default function Chamada({ user, aoAgendarConsulta }) {
  const [profissionais, setProfissionais] = useState([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [erroLista, setErroLista] = useState(null);
  const [profissional, setProfissional] = useState("");
  const [assunto, setAssunto] = useState("");
  const [status, setStatus] = useState("idle");
  const [solicitacaoId, setSolicitacaoId] = useState(null);
  const [meetLink, setMeetLink] = useState("");

  // Busca apenas profissionais aprovados E que estão aceitando chamadas imediatas agora
  useEffect(() => {
    let ativo = true;
    (async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nome_completo, especialidade, aceita_chamada_imediata, horario_inicio_plantao, horario_fim_plantao")
        .eq("tipo", "profissional")
        .eq("status", "aprovado")
        .eq("aceita_chamada_imediata", true); // Filtra só quem ligou o plantão

      if (!ativo) return;
      if (error) {
        console.error(error);
        setErroLista("Não foi possível carregar os profissionais disponíveis.");
      } else {
        // Validação adicional por horário atual (opcional, mas recomendada)
        const horaAtual = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", hour12: false });
        
        const disponiveisNoHorario = (data ?? []).filter(p => {
          // Se o profissional não definiu horário, assume que está livre no plantão
          if (!p.horario_inicio_plantao || !p.horario_fim_plantao) return true;
          return horaAtual >= p.horario_inicio_plantao && horaAtual <= p.horario_fim_plantao;
        });

        setProfissionais(ordenarPorNome(disponiveisNoHorario));
      }
      setCarregandoLista(false);
    })();
    return () => {
      ativo = false;
    };
  }, []);

  // Escuta em Tempo Real se o profissional aceitou a solicitação
  useEffect(() => {
    if (!solicitacaoId) return;

    const channel = supabase
      .channel(`solicitacao_${solicitacaoId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "solicitacoes_chamada",
          filter: `id=eq.${solicitacaoId}`,
        },
        (payload) => {
          if (payload.new.status === "aceito") {
            setMeetLink(payload.new.meet_link);
            setStatus("link_gerado");
          } else if (payload.new.status === "recusado") {
            alert("O profissional recusou ou não pôde atender no momento.");
            resetar();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [solicitacaoId]);

  async function handleEnviar() {
    if (!profissional || !assunto) {
      alert("Selecione o profissional e o assunto.");
      return;
    }

    setStatus("aguardando");
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) throw new Error("Utilizador não autenticado.");

      const linkUnico = `https://meet.jit.si/libe-${Date.now()}`;

      const { data, error } = await supabase
        .from("solicitacoes_chamada")
        .insert({
          aluno_id: authData.user.id,
          aluno_nome: user?.name || "Aluno",
          profissional_id: profissional,
          assunto: assunto,
          status: "pendente",
          meet_link: linkUnico,
        })
        .select()
        .single();

      if (error) throw error;
      setSolicitacaoId(data.id);
    } catch (err) {
      alert("Erro ao enviar solicitação: " + err.message);
      setStatus("idle");
    }
  }

  async function cancelar() {
    if (solicitacaoId) {
      await supabase
        .from("solicitacoes_chamada")
        .update({ status: "cancelado" })
        .eq("id", solicitacaoId)
        .eq("status", "pendente");
    }
    resetar();
  }

  function resetar() {
    setProfissional("");
    setAssunto("");
    setMeetLink("");
    setSolicitacaoId(null);
    setStatus("idle");
  }

  return (
    <div style={s.wrapper}>
      <div style={s.card}>
        <h3 style={s.cardTitle}>IntérpreteJá — Atendimento Imediato</h3>
        <ol style={s.steps}>
          <li>Escolha um profissional disponível no momento.</li>
          <li>Selecione o assunto da chamada.</li>
          <li>Aguarde o profissional aceitar o atendimento em tempo real.</li>
        </ol>
      </div>

      {status === "idle" && (
        <div style={s.form}>
          {erroLista && <p style={s.erro}>{erroLista}</p>}
          
          {profissionais.length === 0 && !carregandoLista ? (
            <div style={s.avisoVazio}>
              <p style={{ margin: 0, fontWeight: "600", color: "#b45309" }}>Nenhum intérprete disponível no momento.</p>
              <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#78350f" }}>Tente agendar uma consulta formal ou volte mais tarde.</p>
              {aoAgendarConsulta && (
                <button onClick={aoAgendarConsulta} style={{ ...s.btnPrimary, marginTop: "12px" }}>
                  Agendar consulta 📅
                </button>
              )}
            </div>
          ) : (
            <>
              <div style={s.formRow}>
                <div style={s.formGroup}>
                  <label htmlFor="sel-profissional" style={s.label}>PROFISSIONAL DISPONÍVEL</label>
                  <select
                    id="sel-profissional"
                    style={s.select}
                    value={profissional}
                    onChange={(e) => setProfissional(e.target.value)}
                    disabled={carregandoLista}
                  >
                    <option value="">
                      {carregandoLista ? "A procurar profissionais..." : "Selecione um profissional online..."}
                    </option>
                    {profissionais.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome_completo} — {rotulo(p.especialidade)}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={s.formGroup}>
                  <label htmlFor="sel-assunto" style={s.label}>ASSUNTO</label>
                  <select
                    id="sel-assunto"
                    style={s.select}
                    value={assunto}
                    onChange={(e) => setAssunto(e.target.value)}
                  >
                    <option value="">Escolha o assunto...</option>
                    {ASSUNTOS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button style={s.btnPrimary} onClick={handleEnviar}>CHAMAR INTÉRPRETE</button>
            </>
          )}
        </div>
      )}

      {status === "aguardando" && (
        <div style={s.aguardando} role="status">
          <div style={s.spinner} />
          <p style={s.aguardandoText}>A chamar o intérprete... A aguardar resposta...</p>
          <button style={s.btnOutline} onClick={cancelar}>Cancelar Chamada</button>
        </div>
      )}

      {status === "link_gerado" && (
        <div style={s.linkBox}>
          <p style={s.linkTitle}>✅ O intérprete aceitou a chamada!</p>
          <p style={s.linkUrl}>{meetLink}</p>
          <div style={{ display: "flex", gap: 12 }}>
            <button style={s.btnPrimary} onClick={() => window.open(meetLink, "_blank")}>ENTRAR NA SALA</button>
            <button style={s.btnOutline} onClick={resetar}>Nova Chamada</button>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  wrapper: { display: "flex", flexDirection: "column", gap: 20, maxWidth: 800 },
  card: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee" },
  cardTitle: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: "0 0 12px" },
  steps: { paddingLeft: 20, color: "#1a1a2e", fontSize: 14, lineHeight: 2, margin: 0 },
  form: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee" },
  formRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 },
  formGroup: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 11, fontWeight: 700, color: "#555", letterSpacing: 0.5 },
  select: { padding: "11px 14px", borderRadius: 8, border: "1.5px solid #dde3ea", fontSize: 14, color: "#333", fontFamily: "'Inter', sans-serif", outline: "none", cursor: "pointer", background: "#fff" },
  avisoVazio: { background: "#fef3c7", border: "1px solid #fde68a", padding: "16px", borderRadius: "8px", textAlign: "center" },
  btnPrimary: { padding: "12px 28px", background: "#2563EB", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: "pointer" },
  btnOutline: { padding: "12px 28px", background: "transparent", border: "1.5px solid #29abe2", color: "#2563EB", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer" },
  aguardando: { display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "48px 0" },
  spinner: { width: 40, height: 40, border: "3px solid #e0f4fc", borderTop: "3px solid #29abe2", borderRadius: "50%", animation: "spin 0.85s linear infinite" },
  aguardandoText: { color: "#666", fontSize: 15 },
  linkBox: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee", display: "flex", flexDirection: "column", gap: 14 },
  linkTitle: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  linkUrl: { fontSize: 13, color: "#2563EB", wordBreak: "break-all", margin: 0 },
};