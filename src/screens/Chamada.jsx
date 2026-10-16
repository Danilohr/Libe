import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";

const ASSUNTOS = ["Saúde", "Educação", "Jurídico", "Financeiro", "Atendimento ao Cliente", "Outro"];

export default function Chamada({ user }) {
  const [profissionais, setProfissionais] = useState([]);
  const [profissional, setProfissional] = useState("");
  const [assunto, setAssunto] = useState("");
  const [status, setStatus] = useState("idle"); // idle, aguardando, link_gerado
  const [solicitacaoId, setSolicitacaoId] = useState(null);
  const [meetLink, setMeetLink] = useState("");

  // Busca profissionais aprovados
  useEffect(() => {
    supabase
      .from("profiles")
      .select("id, nome_completo, especialidade")
      .eq("tipo", "profissional")
      .eq("status", "aprovado")
      .then(({ data }) => setProfissionais(data ?? []))
      .catch(console.error);
  }, []);

  // Escuta em Tempo Real (Realtime) se o profissional aceitou a solicitação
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

      // Insere a solicitação na base de dados para o profissional ver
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
        <h3 style={s.cardTitle}>Seja bem-vindo ao IntérpreteJá</h3>
        <ol style={s.steps}>
          <li>Selecione o profissional.</li>
          <li>Selecione o assunto.</li>
          <li>Clique em enviar e aguarde o profissional aceitar a chamada.</li>
        </ol>
      </div>

      {status === "idle" && (
        <div style={s.form}>
          <div style={s.formRow}>
            <div style={s.formGroup}>
              <label style={s.label}>PROFISSIONAL</label>
              <select style={s.select} value={profissional} onChange={(e) => setProfissional(e.target.value)}>
                <option value="">Escolha um profissional...</option>
                {profissionais.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome_completo} — {p.especialidade ?? "Intérprete"}
                  </option>
                ))}
              </select>
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>ASSUNTO</label>
              <select style={s.select} value={assunto} onChange={(e) => setAssunto(e.target.value)}>
                <option value="">Escolha um assunto...</option>
                {ASSUNTOS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button style={s.btnPrimary} onClick={handleEnviar}>ENVIAR SOLICITAÇÃO</button>
        </div>
      )}

      {status === "aguardando" && (
        <div style={s.aguardando}>
          <div style={s.spinner} />
          <p style={s.aguardandoText}>Solicitação enviada! Aguardando o profissional aceitar...</p>
          <button style={s.btnOutline} onClick={resetar}>Cancelar</button>
        </div>
      )}

      {status === "link_gerado" && (
        <div style={s.linkBox}>
          <p style={s.linkTitle}>✅ O intérprete aceitou sua solicitação!</p>
          <p style={s.linkUrl}>{meetLink}</p>
          <div style={{ display: "flex", gap: 12 }}>
            <button style={s.btnPrimary} onClick={() => window.open(meetLink, "_blank")}>ENTRAR NA CHAMADA</button>
            <button style={s.btnOutline} onClick={resetar}>Nova solicitação</button>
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
  steps: { paddingLeft: 20, color: "#29abe2", fontSize: 14, lineHeight: 2, margin: 0 },
  form: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee" },
  formRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 },
  formGroup: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 11, fontWeight: 700, color: "#555", letterSpacing: 0.5 },
  select: { padding: "11px 14px", borderRadius: 8, border: "1.5px solid #dde3ea", fontSize: 14, color: "#333", fontFamily: "'Inter', sans-serif", outline: "none", cursor: "pointer", background: "#fff" },
  btnPrimary: { padding: "12px 28px", background: "#29abe2", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, fontSize: 14, fontFamily: "'Inter', sans-serif", cursor: "pointer" },
  btnOutline: { padding: "12px 28px", background: "transparent", border: "1.5px solid #29abe2", color: "#29abe2", borderRadius: 8, fontWeight: 600, fontSize: 14, fontFamily: "'Inter', sans-serif", cursor: "pointer" },
  aguardando: { display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "48px 0" },
  spinner: { width: 40, height: 40, border: "3px solid #e0f4fc", borderTop: "3px solid #29abe2", borderRadius: "50%", animation: "spin 0.85s linear infinite" },
  aguardandoText: { color: "#666", fontSize: 15 },
  linkBox: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee", display: "flex", flexDirection: "column", gap: 14 },
  linkTitle: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  linkUrl: { fontSize: 13, color: "#29abe2", wordBreak: "break-all", margin: 0 },
};