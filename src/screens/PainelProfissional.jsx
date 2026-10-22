import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";

export default function PainelProfissional({ user }) {
  const [solicitacoesPendentes, setSolicitacoesPendentes] = useState([]);
  const [chamadaAtiva, setChamadaAtiva] = useState(null);

  useEffect(() => {
    async function carregarPendentes() {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) return;

      // Busca solicitações pendentes para este profissional
      const { data } = await supabase
        .from("solicitacoes_chamada")
        .select("*")
        .eq("profissional_id", authData.user.id)
        .eq("status", "pendente");

      if (data) setSolicitacoesPendentes(data);
    }

    carregarPendentes();

    // Subscreve ao Realtime para receber novas solicitações instantaneamente
    const channel = supabase
      .channel("profissional_solicitacoes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "solicitacoes_chamada",
        },
        (payload) => {
          // Se a nova solicitação for para este profissional logado
          supabase.auth.getUser().then(({ data: authData }) => {
            if (authData?.user && payload.new.profissional_id === authData.user.id) {
              setSolicitacoesPendentes((prev) => [...prev, payload.new]);
            }
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Função para o profissional aceitar a chamada
  async function aceitarSolicitacao(solicitacao) {
    try {
      const { error } = await supabase
        .from("solicitacoes_chamada")
        .update({ status: "aceito" })
        .eq("id", solicitacao.id);

      if (error) throw error;

      setChamadaAtiva(solicitacao.meet_link);
      setSolicitacoesPendentes((prev) => prev.filter((s) => s.id !== solicitacao.id));
    } catch (err) {
      alert("Erro ao aceitar solicitação: " + err.message);
    }
  }

  return (
    <div style={s.wrapper}>
      <div style={s.card}>
        <h3 style={s.cardTitle}>Painel do Intérprete — Solicitações Pendentes</h3>
        <p style={s.subText}>Fique atento. Quando um aluno solicitar atendimento, o pedido aparecerá aqui em tempo real.</p>
      </div>

      {chamadaAtiva ? (
        <div style={s.linkBox}>
          <p style={s.linkTitle}>✅ Chamada em andamento!</p>
          <p style={s.linkUrl}>{chamadaAtiva}</p>
          <button style={s.btnPrimary} onClick={() => window.open(chamadaAtiva, "_blank")}>
            ENTRAR NA SALA DE VÍDEO
          </button>
          <button style={s.btnOutline} onClick={() => setChamadaAtiva(null)}>
            Encerrar / Voltar ao painel
          </button>
        </div>
      ) : solicitacoesPendentes.length === 0 ? (
        <div style={s.emptyBox}>
          <p style={s.emptyText}>Nenhuma solicitação pendente no momento. Aguardando alunos...</p>
        </div>
      ) : (
        <div style={s.lista}>
          {solicitacoesPendentes.map((sol) => (
            <div key={sol.id} style={s.solicitacaoCard}>
              <div>
                <p style={s.alunoNome}>👤 Aluno: <strong>{sol.aluno_nome || "Aluno"}</strong></p>
                <p style={s.assuntoText}>📚 Assunto: <strong>{sol.assunto}</strong></p>
              </div>
              <button style={s.btnAceitar} onClick={() => aceitarSolicitacao(sol)}>
                ACEITAR CHAMADA
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  wrapper: { display: "flex", flexDirection: "column", gap: 20, maxWidth: 800 },
  card: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee" },
  cardTitle: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: "0 0 6px" },
  subText: { fontSize: 13, color: "#666", margin: 0 },
  emptyBox: { background: "#fff", borderRadius: 12, padding: "40px", textAlign: "center", border: "1px solid #eee" },
  emptyText: { color: "#888", fontSize: 14, margin: 0 },
  lista: { display: "flex", flexDirection: "column", gap: 12 },
  solicitacaoCard: { background: "#fff", borderRadius: 12, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1.5px solid #29abe2", display: "flex", justifyContent: "space-between", alignItems: "center" },
  alunoNome: { fontSize: 15, color: "#1a1a2e", margin: "0 0 4px" },
  assuntoText: { fontSize: 14, color: "#555", margin: 0 },
  btnAceitar: { padding: "10px 20px", background: "#10b981", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer" },
  linkBox: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee", display: "flex", flexDirection: "column", gap: 14 },
  linkTitle: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  linkUrl: { fontSize: 13, color: "#2563EB", wordBreak: "break-all", margin: 0 },
  btnPrimary: { padding: "12px 28px", background: "#2563EB", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: "pointer" },
  btnOutline: { padding: "12px 28px", background: "transparent", border: "1.5px solid #29abe2", color: "#29abe2", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer" },
};