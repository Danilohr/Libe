import { useEffect, useState } from "react";
import {
  KPIS_VAZIOS,
  fetchKpisProfissional,
  fetchProximasConsultasHoje,
} from "../services/dashboardProfissional";
import { supabase } from "../services/supabase";

async function resolverUserId(userIdProp) {
  if (userIdProp) return userIdProp;
  try {
    const { data } = await supabase.auth.getUser();
    return data?.user?.id ?? null;
  } catch {
    return null;
  }
}

export default function HomeProfissional({
  user,
  userId,
  stats,
  proximasConsultas,
}) {
  const [st, setSt] = useState(stats ?? KPIS_VAZIOS);
  const [kpiCarregando, setKpiCarregando] = useState(!stats);
  const [kpiErro, setKpiErro] = useState("");

  const [consultas, setConsultas] = useState(proximasConsultas ?? []);
  const [listaCarregando, setListaCarregando] = useState(!proximasConsultas);
  const [listaErro, setListaErro] = useState("");

  const nome = user?.name ?? "Profissional";
  const [hora, setHora] = useState(
    new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );

  useEffect(() => {
    const t = setInterval(
      () =>
        setHora(
          new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        ),
      30000,
    );
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (stats) {
      setSt(stats);
      setKpiCarregando(false);
      setKpiErro("");
    }
    if (proximasConsultas) {
      setConsultas(proximasConsultas);
      setListaCarregando(false);
      setListaErro("");
    }
    if (stats && proximasConsultas) return;

    let ativo = true;

    async function carregar() {
      if (!stats) {
        setKpiCarregando(true);
        setKpiErro("");
      }
      if (!proximasConsultas) {
        setListaCarregando(true);
        setListaErro("");
      }

      try {
        const id = await resolverUserId(userId);

        // Sessão/auth é do App/shell — sem userId, zeros/lista vazia (sem mensagem de login).
        if (!id) {
          if (ativo) {
            if (!stats) setSt(KPIS_VAZIOS);
            if (!proximasConsultas) setConsultas([]);
          }
          return;
        }

        const tarefas = [];
        if (!stats) {
          tarefas.push(
            fetchKpisProfissional(id)
              .then((kpis) => {
                if (ativo) setSt(kpis);
              })
              .catch((err) => {
                console.error(err);
                if (ativo) {
                  setSt(KPIS_VAZIOS);
                  setKpiErro("Não foi possível carregar os indicadores.");
                }
              }),
          );
        }
        if (!proximasConsultas) {
          tarefas.push(
            fetchProximasConsultasHoje(id)
              .then((lista) => {
                if (ativo) setConsultas(lista);
              })
              .catch((err) => {
                console.error(err);
                if (ativo) {
                  setConsultas([]);
                  setListaErro(
                    "Não foi possível carregar as consultas de hoje.",
                  );
                }
              }),
          );
        }

        await Promise.all(tarefas);
      } catch (err) {
        console.error(err);
      } finally {
        if (ativo) {
          if (!stats) setKpiCarregando(false);
          if (!proximasConsultas) setListaCarregando(false);
        }
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, [stats, proximasConsultas, userId]);

  const valorAvaliacao =
    st.avaliacaoMedia == null ? "—" : `${st.avaliacaoMedia} ⭐`;

  const kpis = [
    {
      label: "Consultas hoje",
      valor: kpiCarregando ? "…" : st.consultasHoje,
      cor: "#29abe2",
      icon: "📅",
    },
    {
      label: "Consultas no mês",
      valor: kpiCarregando ? "…" : st.consultasMes,
      cor: "#8b5cf6",
      icon: "📊",
    },
    {
      label: "Avaliação média",
      valor: kpiCarregando ? "…" : valorAvaliacao,
      cor: "#f59e0b",
      icon: "⭐",
    },
    {
      label: "Clientes ativos",
      valor: kpiCarregando ? "…" : st.clientesAtivos,
      cor: "#22c55e",
      icon: "👥",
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

      {kpiErro && <p style={s.erro}>{kpiErro}</p>}

      <div style={s.kpiGrid}>
        {kpis.map((k) => (
          <div key={k.label} style={s.kpiCard}>
            <span style={s.kpiIcon}>{k.icon}</span>
            <p style={{ ...s.kpiValor, color: k.cor }}>{k.valor}</p>
            <p style={s.kpiLabel}>{k.label}</p>
          </div>
        ))}
      </div>

      <div style={s.secao}>
        <h3 style={s.secaoTitulo}>Próximas consultas de hoje</h3>
        {listaErro && <p style={s.erro}>{listaErro}</p>}
        {listaCarregando ? (
          <p style={s.vazio}>Carregando consultas...</p>
        ) : consultas.length === 0 ? (
          <p style={s.vazio}>Nenhuma consulta agendada para hoje.</p>
        ) : (
          <div style={s.listaConsultas}>
            {consultas.map((c) => {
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
  relogio: {
    fontSize: 32,
    fontWeight: 300,
    opacity: 0.9,
    letterSpacing: 2,
  },
  erro: {
    fontSize: 13,
    color: "#b91c1c",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 8,
    padding: "10px 14px",
    margin: 0,
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 14,
  },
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
  kpiLabel: {
    fontSize: 12,
    color: "#888",
    margin: 0,
    textAlign: "center",
  },
  secao: {
    background: "#fff",
    borderRadius: 12,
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
  consultaAluno: {
    fontSize: 13,
    fontWeight: 700,
    color: "#1a1a2e",
    margin: 0,
  },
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
