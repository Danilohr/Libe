import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";

export default function HomeProfissional({ user }) {
  const nome = user?.name ?? "Profissional";
  const [hora, setHora] = useState(
    new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );

  const [stats, setStats] = useState({
    consultasHoje: 0,
    consultasMes: 0,
    avaliacaoMedia: "0.0",
    clientesAtivos: 0,
  });

  const [proximasConsultas, setProximasConsultas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const t = setInterval(() => {
      setHora(
        new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    }, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    async function carregarDadosReais() {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (!authData?.user) return;
        const profId = authData.user.id;

        const hojeStr = new Date().toISOString().split("T")[0];
        const mesAtualStr = hojeStr.slice(0, 7);

        // 1. Busca agendamentos
        const { data: agendamentos, error } = await supabase
          .from("agendamentos")
          .select(
            "id, assunto, status, agendado_para, aluno_id, aluno:profiles!aluno_id(nome_completo, email)",
          )
          .eq("profissional_id", profId)
          .in("status", ["agendado", "pendente_confirmacao", "realizado"]);

        if (error) throw error;
        const lista = agendamentos || [];

        const hojeConsultas = lista.filter(
          (c) =>
            c.agendado_para?.startsWith(hojeStr) && c.status !== "cancelado",
        );
        const mesConsultas = lista.filter(
          (c) =>
            c.agendado_para?.startsWith(mesAtualStr) &&
            c.status !== "cancelado",
        );
        const alunosUnicos = new Set(
          lista.map((c) => c.aluno_id || c.aluno?.email),
        ).size;

        // 2. Busca avaliações reais do profissional
        const { data: avaliacoesData, error: errAval } = await supabase
          .from("avaliacoes")
          .select("nota")
          .eq("profissional_id", profId);

        let mediaCalculada = "5.0";
        if (!errAval && avaliacoesData && avaliacoesData.length > 0) {
          const soma = avaliacoesData.reduce((acc, curr) => acc + curr.nota, 0);
          mediaCalculada = (soma / avaliacoesData.length).toFixed(1);
        } else if (avaliacoesData && avaliacoesData.length === 0) {
          mediaCalculada = "0.0"; // Sem avaliações ainda
        }

        setStats({
          consultasHoje: hojeConsultas.length,
          consultasMes: mesConsultas.length,
          avaliacaoMedia: mediaCalculada,
          clientesAtivos: alunosUnicos,
        });

        const formatadasHoje = hojeConsultas
          .map((c) => {
            const horaMinuto = c.agendado_para
              ? c.agendado_para.split("T")[1]?.slice(0, 5)
              : "--:--";
            return {
              id: c.id,
              aluno: c.aluno?.nome_completo || "Aluno(a)",
              hora: horaMinuto,
              tipo: c.assunto || "Consulta Geral",
              status: c.status === "agendado" ? "confirmada" : "pendente",
            };
          })
          .sort((a, b) => a.hora.localeCompare(b.hora));

        setProximasConsultas(formatadasHoje);
      } catch (err) {
        console.error("Erro ao carregar dados do painel:", err);
      } finally {
        setCarregando(false);
      }
    }

    carregarDadosReais();
  }, []);

  return (
    <div style={s.wrapper}>
      <div style={s.boas}>
        <div>
          <p style={s.boasSub}>Bom dia! ☀️</p>
          <h2 style={s.boasNome}>{nome.split(" ")[0]}</h2>
        </div>
        <div style={s.relogio}>{hora}</div>
      </div>

      <div style={s.kpiGrid}>
        {[
          {
            label: "Consultas hoje",
            valor: stats.consultasHoje,
            cor: "#2563EB",
            icon: "📅",
          },
          {
            label: "Consultas no mês",
            valor: stats.consultasMes,
            cor: "#8b5cf6",
            icon: "📊",
          },
          {
            label: "Avaliação média",
            valor: `${stats.avaliacaoMedia} ⭐`,
            cor: "#f59e0b",
            icon: "⭐",
          },
          {
            label: "Clientes ativos",
            valor: stats.clientesAtivos,
            cor: "#22c55e",
            icon: "👥",
          },
        ].map((k) => (
          <div key={k.label} style={s.kpiCard}>
            <span style={s.kpiIcon}>{k.icon}</span>
            <p style={{ ...s.kpiValor, color: k.cor }}>{k.valor}</p>
            <p style={s.kpiLabel}>{k.label}</p>
          </div>
        ))}
      </div>

      <div style={s.secao}>
        <h3 style={s.secaoTitulo}>Próximas consultas de hoje</h3>
        {carregando ? (
          <p style={s.vazio}>A carregar dados...</p>
        ) : proximasConsultas.length === 0 ? (
          <p style={s.vazio}>Nenhuma consulta agendada para hoje.</p>
        ) : (
          <div style={s.listaConsultas}>
            {proximasConsultas.map((c) => (
              <div key={c.id} style={s.itemConsulta}>
                <div style={s.consultaHora}>{c.hora}</div>
                <div style={s.consultaInfo}>
                  <p style={s.consultaAluno}>{c.aluno}</p>
                  <p style={s.consultaTipo}>{c.tipo}</p>
                </div>
                <span
                  style={{
                    ...s.badge,
                    background:
                      c.status === "confirmada" ? "#dcfce7" : "#fef3c7",
                    color: c.status === "confirmada" ? "#16a34a" : "#d97706",
                  }}
                >
                  {c.status === "confirmada" ? "Confirmada" : "Pendente"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: 24,
    fontFamily: "'Inter', sans-serif",
  },
  boas: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#29abe2",
    borderRadius: 16,
    padding: "24px 28px",
    color: "#fff",
  },
  boasSub: { fontSize: 13, margin: "0 0 4px", opacity: 0.85 },
  boasNome: { fontSize: 26, fontWeight: 800, margin: 0 },
  relogio: { fontSize: 32, fontWeight: 300, opacity: 0.9, letterSpacing: 2 },
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 },
  kpiCard: {
    background: "#fff",
    borderRadius: 12,
    padding: "20px 16px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
    border: "1px solid #eee",
  },
  kpiIcon: { fontSize: 22 },
  kpiValor: { fontSize: 26, fontWeight: 800, margin: 0 },
  kpiLabel: { fontSize: 12, color: "#888", margin: 0, textAlign: "center" },
  secao: {
    background: "#fff",
    borderRadius: "12px",
    padding: "20px 24px",
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
    border: "1px solid #eee",
  },
  secaoTitulo: {
    fontSize: 15,
    fontWeight: 700,
    color: "#1a1a2e",
    margin: "0 0 16px",
  },
  listaConsultas: { display: "flex", flexDirection: "column", gap: 10 },
  itemConsulta: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "12px 14px",
    background: "#f8fafb",
    borderRadius: 10,
    border: "1px solid #eee",
  },
  consultaHora: {
    fontSize: 14,
    fontWeight: 700,
    color: "#29abe2",
    minWidth: 46,
  },
  consultaInfo: { flex: 1 },
  consultaAluno: { fontSize: 13, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  consultaTipo: { fontSize: 12, color: "#888", margin: "2px 0 0" },
  badge: {
    fontSize: 11,
    fontWeight: 700,
    padding: "4px 10px",
    borderRadius: 99,
  },
  vazio: {
    color: "#aaa",
    fontSize: 13,
    textAlign: "center",
    padding: "16px 0",
  },
};
