import { useEffect, useState } from "react";
import DashboardProfissional from "../components/DashboardProfissional";
import GraficoAtendimentosSemanas from "../components/GraficoAtendimentosSemanas";
import GraficoOcupacaoAgenda from "../components/GraficoOcupacaoAgenda";
import {
  KPIS_VAZIOS,
  fetchAtendimentosPorSemana,
  fetchKpisProfissional,
  fetchOcupacaoAgendaSemana,
  fetchProximasConsultasHoje,
} from "../services/dashboardProfissional";
import { supabase } from "../services/supabase";

export default function HomeProfissional({ user }) {
  const nome = user?.name ?? "Profissional";
  const [hora, setHora] = useState(
    new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );

  const [stats, setStats] = useState(KPIS_VAZIOS);
  const [kpiErro, setKpiErro] = useState("");
  const [proximasConsultas, setProximasConsultas] = useState([]);
  const [listaErro, setListaErro] = useState("");
  const [semanas, setSemanas] = useState([]);
  const [graficoErro, setGraficoErro] = useState("");
  const [ocupacao, setOcupacao] = useState({ dias: [], taxaOcupacao: null });
  const [ocupacaoErro, setOcupacaoErro] = useState("");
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
    let ativo = true;

    async function carregar() {
      try {
        const { data: authData } = await supabase.auth.getUser();
        const profId = authData?.user?.id;
        if (!profId) return;

        await Promise.all([
          fetchKpisProfissional(profId)
            .then((kpis) => ativo && setStats(kpis))
            .catch((err) => {
              console.error(err);
              if (ativo) setKpiErro("Não foi possível carregar os indicadores.");
            }),
          fetchProximasConsultasHoje(profId)
            .then((lista) => ativo && setProximasConsultas(lista))
            .catch((err) => {
              console.error(err);
              if (ativo) {
                setListaErro("Não foi possível carregar as consultas de hoje.");
              }
            }),
          fetchAtendimentosPorSemana(profId)
            .then((dados) => ativo && setSemanas(dados))
            .catch((err) => {
              console.error(err);
              if (ativo) setGraficoErro("Não foi possível carregar o gráfico.");
            }),
          fetchOcupacaoAgendaSemana(profId)
            .then((dados) => ativo && setOcupacao(dados))
            .catch((err) => {
              console.error(err);
              if (ativo) {
                setOcupacaoErro("Não foi possível carregar a ocupação da agenda.");
              }
            }),
        ]);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, []);

  const valorAvaliacao =
    stats.avaliacaoMedia == null ? "—" : `${stats.avaliacaoMedia} ⭐`;
  const valorTaxa =
    stats.taxaRealizacaoMes == null ? "—" : `${stats.taxaRealizacaoMes}%`;

  const kpis = [
    {
      label: "Consultas hoje",
      valor: carregando ? "…" : stats.consultasHoje,
      cor: "#2563EB",
      icon: "📅",
    },
    {
      label: "Pendentes de confirmação",
      valor: carregando ? "…" : stats.pendentes,
      cor: "#d97706",
      icon: "⏳",
    },
    {
      label: "Taxa de realização no mês",
      valor: carregando ? "…" : valorTaxa,
      cor: "#22c55e",
      icon: "✅",
      detalhe: carregando ? "" : "realizadas / (realizadas + canceladas)",
    },
    {
      label: "Avaliação média",
      valor: carregando ? "…" : valorAvaliacao,
      cor: "#f59e0b",
      icon: "⭐",
      detalhe: carregando
        ? ""
        : `${stats.totalAvaliacoes} ${stats.totalAvaliacoes === 1 ? "avaliação" : "avaliações"}`,
    },
  ];

  function badgeStyle(status) {
    if (status === "confirmada") {
      return { background: "#dcfce7", color: "#16a34a", label: "Confirmada" };
    }
    if (status === "realizada") {
      return { background: "#e0e7ff", color: "#4338ca", label: "Realizada" };
    }
    return { background: "#fef3c7", color: "#d97706", label: "Pendente" };
  }

  return (
    <div style={s.wrapper}>
      <div style={s.boas}>
        <div>
          <p style={s.boasSub}>Bom dia! ☀️</p>
          <h2 style={s.boasNome}>{nome.split(" ")[0]}</h2>
        </div>
        <div style={s.relogio}>{hora}</div>
      </div>

      <DashboardProfissional
        kpis={kpis}
        erro={kpiErro}
        expandidoConteudo={
          <div style={s.graficos}>
            <GraficoAtendimentosSemanas
              dados={semanas}
              carregando={carregando}
              erro={graficoErro}
            />
            <GraficoOcupacaoAgenda
              dias={ocupacao.dias}
              taxaOcupacao={ocupacao.taxaOcupacao}
              carregando={carregando}
              erro={ocupacaoErro}
            />
          </div>
        }
      />

      <div style={s.secao}>
        <h3 style={s.secaoTitulo}>Próximas consultas de hoje</h3>
        {listaErro && <p style={s.erro}>{listaErro}</p>}
        {carregando ? (
          <p style={s.vazio}>A carregar dados...</p>
        ) : proximasConsultas.length === 0 ? (
          <p style={s.vazio}>Nenhuma consulta agendada para hoje.</p>
        ) : (
          <div style={s.listaConsultas}>
            {proximasConsultas.map((c) => {
              const badge = badgeStyle(c.status);
              return (
                <div key={c.id} style={s.itemConsulta}>
                  <div style={s.consultaHora}>{c.hora}</div>
                  <div style={s.consultaInfo}>
                    <p style={s.consultaAluno}>{c.aluno}</p>
                    <p style={s.consultaTipo}>{c.tipo}</p>
                  </div>
                  <span
                    style={{
                      ...s.badge,
                      background: badge.background,
                      color: badge.color,
                    }}
                  >
                    {badge.label}
                  </span>
                </div>
              );
            })}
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
  graficos: { display: "flex", flexDirection: "column", gap: 24 },
  erro: {
    fontSize: 13,
    color: "#b91c1c",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 8,
    padding: "10px 14px",
    margin: "0 0 12px",
  },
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
